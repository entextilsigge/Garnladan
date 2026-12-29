"use client";

import Link from "next/link";
import { useEffect } from "react";
import ProductLineThumb from "@/components/ProductLineThumb";
import QuantityStepper from "@/components/QuantityStepper";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useSettings } from "@/lib/settings";

export default function CartDrawer() {
  const { lines, subtotal, isReady, isDrawerOpen, closeDrawer, setQuantity, removeItem } =
    useCart();
  const settings = useSettings();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const remaining = settings.freeShippingEnabled
    ? settings.freeShippingThreshold - subtotal
    : -1;

  const freeShipping = settings.freeShippingEnabled && remaining <= 0;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Varukorg">
      <button className="absolute inset-0 bg-kol/60" onClick={closeDrawer} aria-label="Stäng varukorgen" />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-[448px] animate-slide-in flex-col bg-white">
        <div className="lada flex h-16 shrink-0 items-center justify-between px-4 lg:h-20 lg:px-8">
          <h2 className="rubrik">Varukorg</h2>
          <button onClick={closeDrawer} className="flex h-12 w-12 items-center justify-center" aria-label="Stäng">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        {!isReady ? null : lines.length === 0 ? (
          <div className="p-4 lg:p-8">
            <p className="text-bas">Varukorgen är tom.</p>
            <Link href="/produkter" onClick={closeDrawer} className="knapp mt-4">
              Se allt garn
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-4 lg:px-8">
              {lines.map((line) => (
                <li
                  key={`${line.product.slug}-${line.colorway.name}`}
                  className="flex gap-4 border-b border-sand py-4"
                >
                  <ProductLineThumb
                    product={line.product}
                    colorway={line.colorway}
                    className="h-24 w-24 shrink-0 border border-sand"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-4">
                      <p className="text-bas font-semibold">{line.product.name}</p>
                      <p className="shrink-0 text-bas font-bold tabular-nums">{formatPrice(line.lineTotal)}</p>
                    </div>
                    <p className="text-liten text-mull">{line.colorway.name}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <QuantityStepper
                        value={line.quantity}
                        max={line.colorway.stock}
                        onChange={(n) => setQuantity(line.product.slug, line.colorway.name, n)}
                      />
                      <button
                        onClick={() => removeItem(line.product.slug, line.colorway.name)}
                        className="lank py-1 text-liten text-mull"
                      >
                        Ta bort
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="shrink-0 border-t-2 border-kol p-4 lg:px-8 lg:py-6">
              <dl className="text-bas">
                <div className="flex justify-between font-bold">
                  <dt>Summa inkl. moms</dt>
                  <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Frakt till DHL-ombud</dt>
                  <dd className="tabular-nums">{freeShipping ? "0 kr" : formatPrice(settings.ombudPrice)}</dd>
                </div>
              </dl>
              <p className="text-liten text-mull">
                {settings.freeShippingEnabled && remaining > 0
                  ? `Handla för ${formatPrice(remaining)} till så är frakten fri. `
                  : ""}
                Hämta i Vargön kostar inget.
              </p>
              <Link href="/kassa" onClick={closeDrawer} className="knapp mt-4 w-full">
                Till kassan
              </Link>
              <Link href="/varukorg" onClick={closeDrawer} className="lank mt-2 block py-1 text-center text-liten">
                Visa varukorgen
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
