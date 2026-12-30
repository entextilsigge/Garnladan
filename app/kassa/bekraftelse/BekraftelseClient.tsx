"use client";

// Steg 3 i kassaflödet: bekräftelsen.
//
// Ordersammanfattningen (produkter, belopp, e-post) kommer från
// sessionStorage — sparad av CheckoutFlow/StripePaymentStep i samma
// webbläsarflik precis innan betalningen påbörjades. Det överlever en
// Stripe-redirect (t.ex. Klarna) eftersom sessionStorage inte rensas av
// navigering inom samma flik, bara när fliken stängs.
//
// Den FAKTISKA betalstatusen ("betald"/"väntar"/"misslyckad") hämtas alltid
// live från servern (/api/checkout/order-status) — vi litar aldrig på att
// klienten kom hit via en lyckad redirect. I mockat läge sätts statusen
// till "paid" direkt av servern, så den här sidan beter sig identiskt som
// innan Stripe kopplades in.

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatPrice, calculateVatAmount, formatOrderDate } from "@/lib/format";
import { COMPANY_INFO } from "@/lib/company-info";

interface StoredOrder {
  orderId: string;
  total: number;
  email: string;
  firstName: string;
  shippingLabel: string;
  createdAt: string;
  items: { name: string; color: string; quantity: number; price: number }[];
}

type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";

const stripeEnabled = Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

export default function BekraftelseClient() {
  const { clearCart } = useCart();
  const [orderId, setOrderId] = useState<string | null | undefined>(undefined);
  const [stored, setStored] = useState<StoredOrder | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [statusError, setStatusError] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("order");
    setOrderId(id ?? null);

    try {
      const raw = sessionStorage.getItem("garnladan-last-order");
      if (raw) {
        const parsed = JSON.parse(raw) as StoredOrder;
        if (!id || parsed.orderId === id) setStored(parsed);
      }
    } catch {
      // Trasig/otillgänglig sessionStorage — visa bara statusen utan detaljer.
    }
  }, []);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Webhooken (sanningskällan för betalstatus) kan dröja någon sekund, eller
    // längre om Stripe har tillfälliga leveransproblem — en enstaka hämtning
    // räcker inte, annars fastnar kunden på "väntar på bekräftelse" även när
    // betalningen redan gått igenom. Pollar var 2:a sekund i upp till en
    // minut, och stannar direkt så fort statusen blir "paid"/"failed" (eller
    // sidan stängs).
    const MAX_ATTEMPTS = 30;
    const POLL_INTERVAL_MS = 2000;

    function poll() {
      fetch(`/api/checkout/order-status?orderId=${encodeURIComponent(orderId!)}`)
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data) => {
          if (cancelled) return;
          setPaymentStatus(data.paymentStatus);
          setStatusError(false);
          attempt += 1;
          if (data.paymentStatus === "pending" && attempt < MAX_ATTEMPTS) {
            timer = setTimeout(poll, POLL_INTERVAL_MS);
          }
        })
        .catch(() => {
          if (cancelled) return;
          setStatusError(true);
          attempt += 1;
          if (attempt < MAX_ATTEMPTS) {
            timer = setTimeout(poll, POLL_INTERVAL_MS);
          }
        });
    }

    poll();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [orderId]);

  // Köpet till Google Analytics. window.gtag finns bara om kunden godkänt cookies.
  useEffect(() => {
    if (paymentStatus !== "paid" || !stored) return;
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    const key = `garnladan-ga-${stored.orderId}`;
    if (!gtag || sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    gtag("event", "purchase", {
      transaction_id: stored.orderId,
      value: stored.total,
      currency: "SEK",
      items: stored.items.map((i) => ({
        item_name: i.name,
        item_variant: i.color,
        quantity: i.quantity,
        price: i.price,
      })),
    });
  }, [paymentStatus, stored]);

  // Rensa varukorgen så fort vi vet att beställningen gick igenom (eller
  // väntar på bekräftelse) — men INTE vid ett misslyckat betalförsök, så
  // kunden kan försöka igen med varorna kvar.
  useEffect(() => {
    if (paymentStatus === "paid" || paymentStatus === "pending") {
      clearCart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentStatus]);

  if (orderId === undefined) {
    return <div className="min-h-screen" aria-hidden />;
  }

  if (orderId === null) {
    return (
      <div className="yta py-8 lg:py-16">
        <h1 className="rubrik">Ingen beställning att visa</h1>
        <p className="mt-2 text-bas">Har du handlat hittar du ordern i mejlet vi skickade.</p>
        <Link href="/produkter" className="knapp mt-6">
          Se allt garn
        </Link>
      </div>
    );
  }

  const isFailed = paymentStatus === "failed" || paymentStatus === "cancelled";
  const isPending = paymentStatus === "pending" || (paymentStatus === null && !statusError);

  if (isFailed) {
    return (
      <div className="yta py-8 lg:py-16">
        <h1 className="rubrik">Betalningen gick inte igenom</h1>
        <p className="mt-2 text-bas">
          Order {orderId} är inte betald och inga pengar har dragits. Varorna ligger kvar i varukorgen.
        </p>
        <Link href="/kassa" className="knapp mt-6">
          Försök igen
        </Link>
      </div>
    );
  }

  return (
    <div className="yta py-8 lg:py-16">
      <div className="max-w-[720px]">
        <h1 className="rubrik">Tack{stored?.firstName ? ` ${stored.firstName}` : ""}, vi har fått din beställning</h1>
        <p className="mt-2 text-bas" role="status">
          Ordernummer <strong>{orderId}</strong>
          {stored?.createdAt && `, ${formatOrderDate(stored.createdAt)}`}.{" "}
          {isPending
            ? "Vi väntar på svar från betalningen. Det tar oftast några sekunder."
            : stored?.email
              ? `Vi mejlar en bekräftelse till ${stored.email}.`
              : "Vi mejlar en bekräftelse."}{" "}
          Vi skickar normalt inom några vardagar.
        </p>

        {stored && (
          <section className="mt-8 border-t-2 border-kol pt-4">
            <h2 className="text-bas font-bold">Din beställning</h2>
            <ul className="mt-2">
              {stored.items.map((item, i) => (
                <li key={i} className="flex justify-between gap-4 border-b border-sand py-2">
                  <div>
                    <p className="text-bas font-semibold">{item.name}</p>
                    <p className="text-liten text-mull">
                      {item.color}, {item.quantity} st
                    </p>
                  </div>
                  <p className="shrink-0 text-bas tabular-nums">{formatPrice(item.price)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 text-bas">
              <div className="flex justify-between">
                <dt>Leverans</dt>
                <dd>{stored.shippingLabel}</dd>
              </div>
              <div className="flex justify-between font-bold">
                <dt>Totalt inkl. moms och frakt</dt>
                <dd className="tabular-nums">{formatPrice(stored.total)}</dd>
              </div>
              <div className="flex justify-between text-liten text-mull">
                <dt>Varav moms (25 %)</dt>
                <dd className="tabular-nums">{formatPrice(calculateVatAmount(stored.total))}</dd>
              </div>
            </dl>
            <p className="mt-4 text-liten text-mull">
              {COMPANY_INFO.legalName}, org.nr {COMPANY_INFO.orgNumber}
              <br />
              {COMPANY_INFO.returAddress.street}, {COMPANY_INFO.returAddress.postalCode}{" "}
              {COMPANY_INFO.returAddress.city}
              <br />
              {COMPANY_INFO.email}, {COMPANY_INFO.phone}
            </p>
          </section>
        )}

        <p className="mt-8 text-bas">
          Du har 14 dagars ångerrätt.{" "}
          <Link href="/villkor/angerratt" className="lank">
            Så gör du om du ångrar dig
          </Link>
        </p>
        <Link href="/" className="knapp mt-6">
          Till startsidan
        </Link>
        {!stripeEnabled && (
          <p className="mt-4 text-liten text-mull">Demo: ingen riktig betalning har genomförts.</p>
        )}
      </div>
    </div>
  );
}
