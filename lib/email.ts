import type { Order } from "@/lib/data/orderStore";
import type { Withdrawal } from "@/lib/data/withdrawalStore";
import { calculateVatAmount, formatOrderDate, formatPrice } from "@/lib/format";
import { SITE_URL } from "@/lib/seo";
import { escapeHtml } from "@/lib/sanitize";
import { COMPANY_INFO } from "@/lib/company-info";

// ---------------------------------------------------------------------------
// Bekräftelsemejl via Resend (https://resend.com).
//
// Anropar Resends REST-API direkt med fetch — inget extra npm-paket behövs.
// Så länge RESEND_API_KEY saknas i miljön är sendOrderConfirmationEmail en
// no-op som bara loggar till konsolen, så bygget och checkout-flödet
// fungerar felfritt utan nyckel. Lägg till RESEND_API_KEY (och valfritt
// RESEND_FROM_EMAIL) i .env.local / Vercels miljövariabler för att faktiskt
// skicka mejl — se .env.example.
// ---------------------------------------------------------------------------

const RESEND_API_URL = "https://api.resend.com/emails";

// Länkformatet är kontrollerat mot DHL:s spårningssida (numret fylls i),
// men inte med ett riktigt spårningsnummer — verifiera med testordern.
function buildTrackingUrl(trackingNumber: string): string {
  return `https://www.dhl.com/se-sv/home/tracking.html?tracking-id=${encodeURIComponent(trackingNumber)}&submit=1`;
}

async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log(
      `[e-post] RESEND_API_KEY saknas — hoppar över mejl "${subject}" till ${to}. Lägg till RESEND_API_KEY i miljövariablerna för att aktivera riktiga mejl.`
    );
    return false;
  }

  const from = process.env.RESEND_FROM_EMAIL || "Garnladan <bestallning@garnladan.se>";

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html }),
    });
    if (!res.ok) {
      console.error(`[e-post] Resend svarade ${res.status} för mejl "${subject}" till ${to}`);
    }
    return res.ok;
  } catch (err) {
    console.error(`[e-post] Kunde inte skicka mejl "${subject}"`, err);
    return false;
  }
}

function buildOrderEmailHtml(order: Order): string {
  // Pris per rad (inte bara en totalt delsumma) — krävs för att kvittot ska
  // hålla även för flerradsordrar med olika produkter.
  const rows = order.items
    .map(
      (item) =>
        `<tr><td style="padding:4px 12px 4px 0">${escapeHtml(item.name)} · ${escapeHtml(item.colorName)}</td><td style="padding:4px 12px 4px 0;text-align:right">${item.quantity} st</td><td style="padding:4px 0;text-align:right">${formatPrice(item.unitPrice * item.quantity)}</td></tr>`
    )
    .join("");

  // Priserna inkluderar redan moms — momsbeloppet visas som en egen rad
  // (inte bara som text) för att bekräftelsen ska duga som kvitto.
  const vatAmount = calculateVatAmount(order.total);

  return `
    <div style="font-family:sans-serif;color:#232120">
      <h1 style="font-size:20px">Tack ${escapeHtml(order.customer.firstName)}, din beställning är mottagen!</h1>
      <p>Ordernummer <strong>${order.id}</strong> · Orderdatum ${formatOrderDate(order.createdAt)}.</p>
      <table style="border-collapse:collapse;margin-top:16px">${rows}</table>
      <table style="border-collapse:collapse;margin-top:16px;width:100%;max-width:320px">
        <tr><td style="padding:2px 12px 2px 0;color:#5B5856">Delsumma</td><td style="padding:2px 0;text-align:right">${formatPrice(order.subtotal)}</td></tr>
        <tr><td style="padding:2px 12px 2px 0;color:#5B5856">Frakt (${order.shippingLabel})</td><td style="padding:2px 0;text-align:right">${formatPrice(order.shippingCost)}</td></tr>
        <tr><td style="padding:2px 12px 2px 0;color:#5B5856">Varav moms (25%)</td><td style="padding:2px 0;text-align:right">${formatPrice(vatAmount)}</td></tr>
        <tr><td style="padding:8px 12px 0 0;font-weight:bold">Totalt (inkl. moms)</td><td style="padding:8px 0 0;text-align:right;font-weight:bold">${formatPrice(order.total)}</td></tr>
      </table>
      <p style="margin-top:20px;font-size:13px">
        Ångrat dig? Du har 14 dagars ångerrätt —
        <a href="${SITE_URL}/angra" style="color:#7C2A22">ångra ditt köp här</a>.
      </p>
      <div style="margin-top:24px;border-top:1px solid rgba(36,28,20,0.12);padding-top:14px;font-size:12px;color:#5B5856">
        <p style="margin:0">${escapeHtml(COMPANY_INFO.legalName)} · Org.nr ${COMPANY_INFO.orgNumber}</p>
        <p style="margin:4px 0 0">${escapeHtml(COMPANY_INFO.returAddress.street)}, ${COMPANY_INFO.returAddress.postalCode} ${escapeHtml(COMPANY_INFO.returAddress.city)}</p>
        <p style="margin:4px 0 0">${COMPANY_INFO.email} · ${COMPANY_INFO.phone}</p>
      </div>
      <p style="margin-top:16px;color:#5B5856;font-size:13px">Detta är ett automatiskt mejl från Garnladan.</p>
    </div>
  `;
}

export async function sendOrderConfirmationEmail(order: Order): Promise<void> {
  await sendEmail(
    order.customer.email,
    `Din beställning ${order.id} är mottagen`,
    buildOrderEmailHtml(order)
  );
}

function buildShippingEmailHtml(order: Order, trackingNumber: string): string {
  const trackingUrl = buildTrackingUrl(trackingNumber);

  return `
    <div style="font-family:sans-serif;color:#232120">
      <h1 style="font-size:20px">Din beställning ${order.id} är på väg!</h1>
      <p>Hej ${escapeHtml(order.customer.firstName)}, din beställning har lämnat ladan och är skickad med DHL.</p>
      <p style="margin-top:16px">
        Spårningsnummer: <strong>${escapeHtml(trackingNumber)}</strong><br />
        <a href="${trackingUrl}" style="color:#7C2A22">Följ paketet hos DHL</a>
      </p>
      <p style="margin-top:20px;font-size:13px">
        Ångrat dig? Du har 14 dagars ångerrätt —
        <a href="${SITE_URL}/angra" style="color:#7C2A22">ångra ditt köp här</a>.
      </p>
      <p style="margin-top:24px;color:#5B5856;font-size:13px">Detta är ett automatiskt mejl från Garnladan.</p>
    </div>
  `;
}

/**
 * Skickas automatiskt när admin sätter en order till "skickad" med ett
 * spårningsnummer (se app/api/admin/orders/[id]/route.ts). Samma
 * no-op-utan-nyckel-beteende som orderbekräftelsen ovan.
 */
export async function sendShippingNotificationEmail(
  order: Order,
  trackingNumber: string
): Promise<void> {
  await sendEmail(
    order.customer.email,
    `Din beställning ${order.id} är skickad`,
    buildShippingEmailHtml(order, trackingNumber)
  );
}

function buildRefundEmailHtml(order: Order, amount: number): string {
  const isFullRefund = order.paymentStatus === "refunded";
  return `
    <div style="font-family:sans-serif;color:#232120">
      <h1 style="font-size:20px">Din återbetalning är genomförd</h1>
      <p>Hej ${escapeHtml(order.customer.firstName)}, vi har återbetalat ${formatPrice(amount)} för beställning <strong>${order.id}</strong>.</p>
      <p style="margin-top:12px">
        ${isFullRefund
          ? "Hela ordersumman är nu återbetald."
          : "Detta är en delåterbetalning av ordern."}
        Pengarna sätts in via samma betalmetod som användes vid köpet, vanligtvis inom några bankdagar.
      </p>
      <p style="margin-top:24px;color:#5B5856;font-size:13px">Detta är ett automatiskt mejl från Garnladan.</p>
    </div>
  `;
}

/**
 * Skickas automatiskt när en riktig Stripe-återbetalning lyckats (se
 * app/api/admin/orders/[id]/refund/route.ts) — ALDRIG i förväg, bara efter
 * att stripe.refunds.create() faktiskt gått igenom.
 */
export async function sendRefundConfirmationEmail(order: Order, amount: number): Promise<void> {
  await sendEmail(
    order.customer.email,
    `Din återbetalning för ${order.id} är genomförd`,
    buildRefundEmailHtml(order, amount)
  );
}

function buildWithdrawalHtml(w: Withdrawal, intro: string): string {
  const when = new Date(w.createdAt).toLocaleString("sv-SE", { timeZone: "Europe/Stockholm" });
  return `
    <div style="font-family:sans-serif;color:#232120">
      <p>${intro}</p>
      <p>
        Mottagen: <strong>${when}</strong> (svensk tid)<br />
        Ordernummer: ${escapeHtml(w.orderId)}<br />
        Namn: ${escapeHtml(w.name)}<br />
        E-post: ${escapeHtml(w.email)}<br />
        Gäller: ${w.items ? escapeHtml(w.items) : "Hela beställningen"}
      </p>
      <p style="font-size:13px"><a href="${SITE_URL}/villkor/angerratt" style="color:#7C2A22">Så returnerar du och får pengarna tillbaka</a></p>
      <p style="font-size:12px;color:#5B5856">${escapeHtml(COMPANY_INFO.legalName)} · ${COMPANY_INFO.email}</p>
    </div>
  `;
}

/** Kundens kvitto på ångern, med datum och tid. true = Resend tog emot det. */
export function sendWithdrawalReceiptEmail(w: Withdrawal): Promise<boolean> {
  return sendEmail(
    w.email,
    `Vi har tagit emot din ånger, order ${w.orderId}`,
    buildWithdrawalHtml(w, "Vi har tagit emot att du ångrar köpet nedan. Spara mejlet som kvitto.")
  );
}

export function sendWithdrawalNoticeEmail(w: Withdrawal): Promise<boolean> {
  return sendEmail(
    COMPANY_INFO.email,
    `Ångrat köp: order ${w.orderId}`,
    buildWithdrawalHtml(w, "En kund har ångrat ett köp. Ärendet finns även i admin under Ångrade köp.")
  );
}

/** Skickas när en hämtorder markeras som packad i admin. */
export function sendPickupReadyEmail(order: Order): Promise<boolean> {
  return sendEmail(
    order.customer.email,
    `Din beställning ${order.id} är klar att hämta`,
    `
    <div style="font-family:sans-serif;color:#232120">
      <p>Hej ${escapeHtml(order.customer.firstName)}!</p>
      <p>Din order <strong>${order.id}</strong> är packad och klar att hämta på
      ${escapeHtml(COMPANY_INFO.returAddress.street)} i ${escapeHtml(COMPANY_INFO.returAddress.city)}.</p>
      <p>Ring ${COMPANY_INFO.phone} innan du kommer.</p>
      <p>Vänliga hälsningar<br />Garnladan</p>
    </div>
  `
  );
}
