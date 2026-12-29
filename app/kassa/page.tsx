import type { Metadata } from "next";
import CheckoutErrorBoundary from "@/components/CheckoutErrorBoundary";
import CheckoutFlow from "@/components/CheckoutFlow";

export const metadata: Metadata = {
  title: "Kassa",
  description: "Slutför ditt köp hos Garnladan — leverans, betalning och bekräftelse.",
  alternates: { canonical: "/kassa" },
  // Checkout-sidan har inget eget innehåll värt att indexera och innehåller
  // en kunds pågående köp — ska inte visas i sökresultat.
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="yta py-8 lg:py-16">
      <h1 className="rubrik">Kassa</h1>
      <div className="mt-4 lg:mt-8">
        <CheckoutErrorBoundary>
          <CheckoutFlow />
        </CheckoutErrorBoundary>
      </div>
    </div>
  );
}
