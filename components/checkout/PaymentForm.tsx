"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { formatPrice } from "@/lib/format";

export default function PaymentForm({
  orderId,
  total,
  termsAccepted,
  onRequireTerms,
  onBack,
}: {
  orderId: string;
  total: number;
  termsAccepted: boolean;
  onRequireTerms: () => void;
  onBack: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Kortfälten hämtas från Stripe efter att steget visats.
  const [ready, setReady] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    if (!termsAccepted) {
      onRequireTerms();
      return;
    }

    setSubmitting(true);
    setError(null);

    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/kassa/bekraftelse?order=${orderId}`,
      },
      // "if_required": undvik redirect för metoder som inte behöver det
      // (t.ex. kort utan 3D Secure) — Klarna m.fl. redirectar ändå.
      redirect: "if_required",
    });

    if (confirmError) {
      setError(confirmError.message ?? "Betalningen kunde inte genomföras. Försök igen.");
      setSubmitting(false);
      return;
    }

    // Ingen redirect behövdes — navigera manuellt till bekräftelsesidan,
    // som i sin tur avvaktar webhookens bekräftelse innan den visar "betald".
    router.push(`/kassa/bekraftelse?order=${orderId}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="border-t-2 border-kol pt-4">
        <h2 className="text-bas font-bold">Betalning</h2>
        <p className="mt-1 text-liten text-mull">
          Betalningen sköts av Stripe. Vi ser aldrig dina kortuppgifter.
        </p>
        <div className="mt-4">
          {!ready && !error && <p className="text-bas" role="status">Hämtar betalsätt…</p>}
          <PaymentElement
            onReady={() => setReady(true)}
            onLoadError={({ error: loadError }) => {
              console.error("[stripe-load-error]", loadError);
              setError("Betalsätten kunde inte hämtas. Ladda om sidan och försök igen.");
            }}
          />
        </div>
      </div>

      {error && (
        <p className="border-2 border-tegel p-4 text-bas">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse items-center gap-4 lg:flex-row lg:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="lank py-2 text-bas"
        >
          Tillbaka till leverans
        </button>
        <button
          type="submit"
          disabled={!stripe || !elements || !ready || submitting}
          className="knapp w-full lg:w-auto"
        >
          {submitting ? "Behandlar betalningen…" : `Betala ${formatPrice(total)}`}
        </button>
      </div>
    </form>
  );
}
