import { after } from "next/server";
import Stripe from "stripe";
import { claimOrderForCancellation, getExpiredUnpaidOrders, type Order } from "@/lib/data/orderStore";
import { adjustColorwayStock } from "@/lib/data/productStore";
import { logError } from "@/lib/data/errorLogStore";
import { applyPaymentIntentOutcome } from "@/lib/orders";
import { getStripeClient, isStripeConfigured } from "@/lib/stripe";

// ---------------------------------------------------------------------------
// Obetalda köp avbryts efter två timmar och garnet läggs tillbaka i lager.
//
// Lagret reserveras när kunden kommer till betalsteget. Stänger kunden sidan
// där skulle garnet annars vara borta ur lagret för alltid.
//
// Ordningen är viktig: betalningen avbryts FÖRST hos Stripe. Lyckas det kan
// kunden inte längre betala, och då är det säkert att släppa garnet. Säger
// Stripe att köpet är betalt eller håller på att betalas rörs lagret inte.
//
// Körs i bakgrunden när någon besöker sajten (se app/layout.tsx), så inget
// schemalagt jobb behövs. Utan besökare finns heller ingen som ser saldot.
// ---------------------------------------------------------------------------

const EXPIRE_AFTER_MS = 2 * 60 * 60 * 1000;
const CHECK_INTERVAL_MS = 5 * 60 * 1000;

// Äldre obetalda ordrar lämnas i fred: lagret har räknats om sedan dess, så
// deras garn är redan tillbaka.
const FIRST_ORDER_DATE = "2026-12-29T00:00:00Z";

let lastCheck = 0;

/** Anropas vid sidvisning. Gör något högst var femte minut, och först efter att svaret skickats. */
export function scheduleUnpaidOrderCleanup(): void {
  // Bara den riktiga sajten. En lokal kopia kan ha en annan Stripe-nyckel men samma databas.
  if (process.env.VERCEL_ENV !== "production" || !isStripeConfigured()) return;
  if (Date.now() - lastCheck < CHECK_INTERVAL_MS) return;
  lastCheck = Date.now();
  after(cancelExpiredUnpaidOrders);
}

async function cancelExpiredUnpaidOrders(): Promise<void> {
  try {
    const before = new Date(Date.now() - EXPIRE_AFTER_MS).toISOString();
    for (const order of await getExpiredUnpaidOrders(FIRST_ORDER_DATE, before)) {
      try {
        await cancelUnpaidOrder(order);
      } catch (err) {
        await logError(`Obetald order ${order.id}: ${err instanceof Error ? err.message : "okänt fel"}`, "expire-orders");
      }
    }
  } catch (err) {
    await logError(err instanceof Error ? err.message : "Okänt fel", "expire-orders");
  }
}

async function cancelUnpaidOrder(order: Order): Promise<void> {
  if (!order.paymentIntentId) return;
  const status = await cancelPayment(order.paymentIntentId);

  // Betald, men webhooken kom aldrig fram.
  if (status === "succeeded") {
    await applyPaymentIntentOutcome(order.id, "paid", order.paymentIntentId);
    return;
  }
  if (status !== "canceled") return;

  // Bara den som lyckas ta ordern lägger tillbaka garnet, så det sker aldrig två gånger.
  if (!(await claimOrderForCancellation(order))) return;
  for (const item of order.items) {
    const restored = await adjustColorwayStock(item.slug, item.colorName, item.quantity);
    if (!restored) {
      await logError(
        `Order ${order.id} avbröts men ${item.quantity} st ${item.name} ${item.colorName} kunde inte läggas tillbaka i lager.`,
        "expire-orders"
      );
    }
  }
}

/** Avbryter betalningen och returnerar vad Stripe säger att den har för status efteråt. */
async function cancelPayment(paymentIntentId: string): Promise<string> {
  const stripe = getStripeClient();
  try {
    return (await stripe.paymentIntents.cancel(paymentIntentId, { cancellation_reason: "abandoned" })).status;
  } catch {
    // Går inte att avbryta: redan avbruten, betald eller på väg att betalas.
    try {
      return (await stripe.paymentIntents.retrieve(paymentIntentId)).status;
    } catch (err) {
      // Betalningen finns inte för den här nyckeln, t.ex. ett testköp efter bytet till
      // skarpa nycklar. Vi vet inte om den är betald, så ordern får ligga kvar.
      if (err instanceof Stripe.errors.StripeError && err.code === "resource_missing") return "unknown";
      throw err;
    }
  }
}
