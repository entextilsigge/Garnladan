"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadStripe, type Appearance } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { useCart } from "@/lib/cart";
import { readStoredAttribution } from "@/lib/attribution";
import { createCheckoutSession, type CheckoutSession, type ShippingDetails } from "@/lib/checkout";
import PaymentForm from "@/components/checkout/PaymentForm";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

// Butikens utseende i Stripes egna fält. De ligger i en iframe och kan inte
// läsa vår CSS, så värdena från tailwind.config.ts upprepas här.
const appearance: Appearance = {
  theme: "stripe",
  variables: {
    colorPrimary: "#7C2A22",
    colorBackground: "#ffffff",
    colorText: "#232120",
    colorDanger: "#7C2A22",
    fontFamily: '"Source Sans 3", system-ui, sans-serif',
    fontSizeBase: "16px",
    borderRadius: "0px",
    spacingUnit: "4px",
  },
  rules: {
    ".Label": { fontWeight: "600", color: "#232120" },
    ".Input": { border: "2px solid #232120", boxShadow: "none" },
    ".Input:focus": { border: "2px solid #232120", outline: "2px solid #232120", boxShadow: "none" },
    ".Input--invalid": { border: "2px solid #7C2A22", boxShadow: "none" },
    ".Tab": { border: "2px solid #D9D9D9", boxShadow: "none" },
    ".Tab:focus": { boxShadow: "none", outline: "2px solid #232120" },
    ".Tab--selected": { border: "2px solid #232120", boxShadow: "none" },
    ".AccordionItem": { border: "2px solid #D9D9D9", boxShadow: "none" },
  },
};

export default function StripePaymentStep({
  shipping,
  shippingLabel,
  total,
  termsAccepted,
  onRequireTerms,
  onBack,
}: {
  shipping: ShippingDetails;
  shippingLabel: string;
  total: number;
  termsAccepted: boolean;
  onRequireTerms: () => void;
  onBack: () => void;
}) {
  const { lines } = useCart();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  // Sessionen sparas i en ref (inte i state) så att ett retry-försök
  // återanvänder EXAKT samma session — och därmed kundens redan ifyllda
  // leveransadress, fraktval och varukorg — istället för att skapa en ny.
  // Sessionen konsumeras server-side bara om PaymentIntenten faktiskt
  // skapas (se app/api/checkout/payment-intent/route.ts), så den finns
  // kvar och kan återanvändas om just det anropet misslyckas.
  const sessionRef = useRef<CheckoutSession | null>(null);
  const mountedRef = useRef(true);

  const attemptPayment = useCallback(async () => {
    setError(null);
    try {
      let session = sessionRef.current;
      if (!session) {
        session = await createCheckoutSession({
          lines: lines.map((l) => ({
            slug: l.product.slug,
            colorName: l.colorway.name,
            quantity: l.quantity,
          })),
          shipping,
          paymentMethod: "stripe",
          attribution: readStoredAttribution(),
        });
        sessionRef.current = session;
      }

      const res = await fetch("/api/checkout/payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.sessionId }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? "Något gick fel, försök igen.");
      }
      if (!mountedRef.current) return;

      // Sparas för bekräftelsesidan att visa medan den väntar på
      // webhookens bekräftelse — inte källan till om ordern är betald.
      sessionStorage.setItem(
        "garnladan-last-order",
        JSON.stringify({
          orderId: data.orderId,
          total: session.amount,
          email: shipping.email,
          firstName: shipping.firstName,
          shippingLabel,
          createdAt: new Date().toISOString(),
          items: lines.map((l) => ({
            name: l.product.name,
            color: l.colorway.name,
            quantity: l.quantity,
            price: l.lineTotal,
          })),
        })
      );

      setClientSecret(data.clientSecret);
      setOrderId(data.orderId);
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : "Något gick fel, försök igen.");
      }
    } finally {
      if (mountedRef.current) setRetrying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shipping, shippingLabel]);

  useEffect(() => {
    mountedRef.current = true;
    // Kontrollera att Stripes skript går att ladda innan lagret reserveras,
    // annars får kunden ett betalsteg utan kortfält.
    if (stripePromise) {
      stripePromise.then(attemptPayment, () => {
        if (mountedRef.current) setLoadFailed(true);
      });
    } else {
      attemptPayment();
    }
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleRetry() {
    setRetrying(true);
    attemptPayment();
  }

  if (loadFailed) {
    return (
      <div className="space-y-6">
        <p className="border-2 border-tegel p-4 text-bas" role="alert">
          Vi får inte kontakt med Stripe, som sköter betalningen. Ladda om sidan och försök igen.
        </p>
        <button type="button" onClick={() => window.location.reload()} className="knapp w-full lg:w-auto">
          Ladda om sidan
        </button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <p className="border-2 border-tegel p-4 text-bas">
          Betalningen kunde inte startas. {error}
        </p>
        <div className="flex flex-col items-center gap-4 lg:flex-row">
          <button
            type="button"
            onClick={handleRetry}
            disabled={retrying}
            className="knapp w-full lg:w-auto"
          >
            {retrying ? "Försöker igen…" : "Försök igen"}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="lank py-2 text-bas"
          >
            Tillbaka till leverans
          </button>
        </div>
      </div>
    );
  }

  if (!clientSecret || !orderId || !stripePromise) {
    return (
      <div className="border-t-2 border-kol pt-4">
        <p className="text-bas" role="status">Förbereder betalningen…</p>
      </div>
    );
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance,
        locale: "sv",
      }}
    >
      <PaymentForm
        orderId={orderId}
        total={total}
        termsAccepted={termsAccepted}
        onRequireTerms={onRequireTerms}
        onBack={onBack}
      />
    </Elements>
  );
}
