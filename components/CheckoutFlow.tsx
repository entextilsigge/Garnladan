"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProductLineThumb from "@/components/ProductLineThumb";
import StripePaymentStep from "@/components/checkout/StripePaymentStep";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useSettings } from "@/lib/settings";
import { readStoredAttribution } from "@/lib/attribution";
import {
  createCheckoutSession,
  confirmPayment,
  calculateShippingCost,
  SHIPPING_OPTIONS,
  type PaymentMethod,
  type ShippingDetails,
} from "@/lib/checkout";

// Så länge NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY saknas körs det befintliga
// mockade betalflödet automatiskt (se app/api/checkout/confirm/route.ts).
// Så fort nyckeln finns i miljön används StripePaymentStep istället, utan
// att någon kod behöver ändras.
const stripeEnabled = Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

type Step = "leverans" | "betalning";

const EMPTY_SHIPPING: ShippingDetails = {
  firstName: "",
  lastName: "",
  email: "",
  address: "",
  postalCode: "",
  city: "",
  shippingMethod: "ombud",
};

const inputClass = "falt";

// Obligatorisk innan en order kan slutföras — se checket i handlePayment
// (mockat flöde) respektive termsAccepted-proppen till Stripe-flödet.
function TermsCheckbox({
  checked,
  onChange,
  error,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  error?: string | null;
}) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-2 text-bas">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-tegel"
        />
        <span>
          Jag har läst och godkänner{" "}
          <Link href="/villkor" target="_blank" className="lank">
            villkoren
          </Link>{" "}
          samt{" "}
          <Link href="/integritetspolicy" target="_blank" className="lank">
            integritetspolicyn
          </Link>
          .
        </span>
      </label>
      {error && <p className="mt-2 text-liten font-semibold text-tegel">{error}</p>}
    </div>
  );
}

export default function CheckoutFlow() {
  const router = useRouter();
  const { lines, subtotal, isReady, clearCart } = useCart();
  const settings = useSettings();
  const [step, setStep] = useState<Step>("leverans");
  const [shipping, setShipping] = useState<ShippingDetails>(EMPTY_SHIPPING);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("kort");
  const [isProcessing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState<string | null>(null);

  const shippingOption = SHIPPING_OPTIONS.find((o) => o.id === shipping.shippingMethod)!;
  const shippingCost = calculateShippingCost(subtotal, shipping.shippingMethod, settings);
  const total = subtotal + shippingCost;

  useEffect(() => {
    if (!stripeEnabled) {
      console.warn("Stripe-nycklar saknas, kör mockat betalflöde");
    }
  }, []);

  if (!isReady) return <div className="min-h-screen" aria-hidden />;

  if (lines.length === 0 && !isProcessing) {
    return (
      <div>
        <p className="text-bas">Varukorgen är tom.</p>
        <Link href="/produkter" className="knapp mt-6">
          Se allt garn
        </Link>
      </div>
    );
  }

  function updateField<K extends keyof ShippingDetails>(key: K, value: ShippingDetails[K]) {
    setShipping((prev) => ({ ...prev, [key]: value }));
  }

  function handleShippingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStep("betalning");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault();
    if (!termsAccepted) {
      setTermsError("Du måste godkänna villkoren för att slutföra köpet.");
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      // 1. Skapa session hos "betalleverantören" (mockad idag)
      const session = await createCheckoutSession({
        lines: lines.map((l) => ({
          slug: l.product.slug,
          colorName: l.colorway.name,
          quantity: l.quantity,
        })),
        shipping,
        paymentMethod,
        attribution: readStoredAttribution(),
      });
      // 2. Bekräfta betalningen (här sker redirect till Stripe/Klarna i verkligheten)
      const confirmation = await confirmPayment(session.sessionId);
      // 3. Spara ordersammanfattning för bekräftelsesidan
      sessionStorage.setItem(
        "garnladan-last-order",
        JSON.stringify({
          orderId: confirmation.orderId,
          total: session.amount,
          email: shipping.email,
          firstName: shipping.firstName,
          shippingLabel: shippingOption.label,
          createdAt: new Date().toISOString(),
          items: lines.map((l) => ({
            name: l.product.name,
            color: l.colorway.name,
            quantity: l.quantity,
            price: l.lineTotal,
          })),
        })
      );
      clearCart();
      router.push(`/kassa/bekraftelse?order=${confirmation.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Något gick fel. Försök igen.");
      setProcessing(false);
    }
  }

  const steps: { id: Step | "bekraftelse"; label: string }[] = [
    { id: "leverans", label: "1. Leverans" },
    { id: "betalning", label: "2. Betalning" },
    { id: "bekraftelse", label: "3. Klart" },
  ];
  const activeStep = steps.findIndex((s) => s.id === step);

  return (
    <div className="lg:grid lg:grid-cols-[1fr_400px] lg:gap-16">
      <div>
        <ol className="grid grid-cols-3 gap-2">
          {steps.map((s, i) => (
            <li
              key={s.id}
              aria-current={i === activeStep ? "step" : undefined}
              className={`border-t-4 pt-2 text-liten ${
                i <= activeStep ? "border-tegel font-semibold" : "border-sand text-mull"
              }`}
            >
              {s.label}
            </li>
          ))}
        </ol>

        {/* ------------------------------------------------- Steg 1: Leverans */}
        {step === "leverans" && (
          <form onSubmit={handleShippingSubmit} className="mt-8 space-y-8">
            <div className="border-t-2 border-kol pt-4">
              <h2 className="text-bas font-bold">
                Dina uppgifter
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="mb-1 block text-liten font-semibold">
                    Förnamn
                  </label>
                  <input
                    id="firstName"
                    required
                    autoComplete="given-name"
                    value={shipping.firstName}
                    onChange={(e) => updateField("firstName", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="mb-1 block text-liten font-semibold">
                    Efternamn
                  </label>
                  <input
                    id="lastName"
                    required
                    autoComplete="family-name"
                    value={shipping.lastName}
                    onChange={(e) => updateField("lastName", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="col-span-2">
                  <label htmlFor="email" className="mb-1 block text-liten font-semibold">
                    E-postadress
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="Hit skickar vi orderbekräftelsen"
                    value={shipping.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="col-span-2">
                  <label htmlFor="address" className="mb-1 block text-liten font-semibold">
                    Gatuadress
                  </label>
                  <input
                    id="address"
                    required
                    autoComplete="street-address"
                    value={shipping.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="postalCode" className="mb-1 block text-liten font-semibold">
                    Postnummer
                  </label>
                  <input
                    id="postalCode"
                    required
                    inputMode="numeric"
                    pattern="[0-9]{3}\s?[0-9]{2}"
                    title="Fem siffror, till exempel 468 30"
                    autoComplete="postal-code"
                    value={shipping.postalCode}
                    onChange={(e) => updateField("postalCode", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="city" className="mb-1 block text-liten font-semibold">
                    Ort
                  </label>
                  <input
                    id="city"
                    required
                    autoComplete="address-level2"
                    value={shipping.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="border-t-2 border-kol pt-4">
              <h2 className="text-bas font-bold">Leveranssätt</h2>
              <div className="mt-4 space-y-2">
                {SHIPPING_OPTIONS.map((option) => {
                  const optionCost = calculateShippingCost(subtotal, option.id, settings);
                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-center justify-between gap-4 border-2 p-4 transition-colors duration-150 ${
                        shipping.shippingMethod === option.id
                          ? "border-kol"
                          : "border-sand hover:border-mull"
                      }`}
                    >
                      <span className="flex items-center gap-4">
                        <input
                          type="radio"
                          name="shippingMethod"
                          checked={shipping.shippingMethod === option.id}
                          onChange={() => updateField("shippingMethod", option.id)}
                          className="h-4 w-4 shrink-0 accent-tegel"
                        />
                        <span>
                          <span className="block text-bas font-semibold">
                            {option.label}
                          </span>
                          <span className="block text-liten text-mull">{option.description}</span>
                        </span>
                      </span>
                      <span className="shrink-0 text-bas font-semibold tabular-nums">
                        {formatPrice(optionCost)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="knapp w-full lg:w-auto"
            >
              Fortsätt till betalning
            </button>
          </form>
        )}

        {/* ------------------------------------------------ Steg 2: Betalning */}
        {step === "betalning" && stripeEnabled && (
          <div className="mt-8 space-y-8">
            <TermsCheckbox
              checked={termsAccepted}
              onChange={(value) => {
                setTermsAccepted(value);
                if (value) setTermsError(null);
              }}
              error={termsError}
            />
            <StripePaymentStep
              shipping={shipping}
              shippingLabel={shippingOption.label}
              total={total}
              termsAccepted={termsAccepted}
              onRequireTerms={() => setTermsError("Du måste godkänna villkoren för att slutföra köpet.")}
              onBack={() => setStep("leverans")}
            />
          </div>
        )}

        {step === "betalning" && !stripeEnabled && (
          <form onSubmit={handlePayment} className="mt-8 space-y-8">
            <div className="border-t-2 border-kol pt-4">
              <h2 className="text-bas font-bold">
                Välj betalsätt
              </h2>
              <p className="mt-1 text-liten text-mull">
                Demoläge: ingen riktig betalning genomförs.
              </p>
              <div className="mt-4 space-y-2">
                <label
                  className={`flex cursor-pointer items-center gap-4 border-2 p-4 transition-colors duration-150 ${
                    paymentMethod === "kort"
                      ? "border-kol"
                      : "border-sand hover:border-mull"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "kort"}
                    onChange={() => setPaymentMethod("kort")}
                    className="h-4 w-4 shrink-0 accent-tegel"
                  />
                  <span>
                    <span className="block text-bas font-semibold">Kortbetalning</span>
                    <span className="block text-liten text-mull">
                      Visa, Mastercard — via Stripe (kopplas in senare)
                    </span>
                  </span>
                </label>
                <label
                  className={`flex cursor-pointer items-center gap-4 border-2 p-4 transition-colors duration-150 ${
                    paymentMethod === "klarna"
                      ? "border-kol"
                      : "border-sand hover:border-mull"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "klarna"}
                    onChange={() => setPaymentMethod("klarna")}
                    className="h-4 w-4 shrink-0 accent-tegel"
                  />
                  <span>
                    <span className="block text-bas font-semibold">Klarna</span>
                    <span className="block text-liten text-mull">
                      Betala direkt, senare eller delbetala (kopplas in senare)
                    </span>
                  </span>
                </label>
              </div>

              {paymentMethod === "kort" && (
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label htmlFor="cardNumber" className="mb-1 block text-liten font-semibold">
                      Kortnummer
                    </label>
                    <input
                      id="cardNumber"
                      inputMode="numeric"
                      placeholder="1234 5678 9012 3456 (demo)"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="cardExpiry" className="mb-1 block text-liten font-semibold">
                      Giltigt t.o.m.
                    </label>
                    <input id="cardExpiry" placeholder="MM/ÅÅ" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="cardCvc" className="mb-1 block text-liten font-semibold">
                      CVC
                    </label>
                    <input id="cardCvc" inputMode="numeric" placeholder="123" className={inputClass} />
                  </div>
                </div>
              )}
            </div>

            <TermsCheckbox
              checked={termsAccepted}
              onChange={(value) => {
                setTermsAccepted(value);
                if (value) setTermsError(null);
              }}
              error={termsError}
            />

            {error && (
              <p className="border-2 border-tegel p-4 text-bas">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse items-center gap-4 lg:flex-row lg:justify-between">
              <button
                type="button"
                onClick={() => setStep("leverans")}
                className="lank py-2 text-bas"
              >
                Tillbaka till leverans
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="knapp w-full lg:w-auto"
              >
                {isProcessing ? "Behandlar betalningen…" : `Betala ${formatPrice(total)}`}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* -------------------------------------------------- Ordersammandrag */}
      <aside className="mt-8 h-fit border-t-2 border-kol pt-4 lg:sticky lg:top-28 lg:mt-0">
        <h2 className="text-bas font-bold">Din beställning</h2>
        <ul className="mt-2">
          {lines.map((line) => (
            <li
              key={`${line.product.slug}-${line.colorway.name}`}
              className="flex gap-4 border-b border-sand py-2"
            >
              <ProductLineThumb
                product={line.product}
                colorway={line.colorway}
                className="h-16 w-16 shrink-0 border border-sand"
              />
              <div className="min-w-0 flex-1 self-center">
                <p className="text-bas font-semibold">{line.product.name}</p>
                <p className="text-liten text-mull">
                  {line.colorway.name}, {line.quantity} st
                </p>
              </div>
              <p className="self-center text-bas tabular-nums">{formatPrice(line.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 text-bas">
          <div className="flex justify-between">
            <dt>Garn</dt>
            <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Frakt, {shippingOption.label}</dt>
            <dd className="tabular-nums">{formatPrice(shippingCost)}</dd>
          </div>
          <div className="mt-2 flex justify-between border-t border-sand pt-2 font-bold">
            <dt>Att betala inkl. moms</dt>
            <dd className="tabular-nums">{formatPrice(total)}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
