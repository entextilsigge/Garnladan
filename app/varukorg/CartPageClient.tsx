"use client";

import Link from "next/link";
import ProductLineThumb from "@/components/ProductLineThumb";
import QuantityStepper from "@/components/QuantityStepper";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useSettings } from "@/lib/settings";

export default function CartPageClient() {
  const { lines, subtotal, isReady, setQuantity, removeItem } = useCart();
  const settings = useSettings();
  const remaining = settings.freeShippingEnabled ? settings.freeShippingThreshold - subtotal : 0;
  const freeShipping = settings.freeShippingEnabled && remaining <= 0;

  return (
    <div className="yta py-8 lg:py-16">
      <h1 className="rubrik">Varukorg</h1>

      {!isReady ? null : lines.length === 0 ? (
        <>
          <p className="mt-2 text-bas">Varukorgen är tom.</p>
          <Link href="/produkter" className="knapp mt-6">
            Se allt garn
          </Link>
        </>
      ) : (
        <div className="mt-4 lg:mt-8 lg:grid lg:grid-cols-[1fr_400px] lg:gap-16">
          <ul className="border-t border-sand">
            {lines.map((line) => (
              <li
                key={`${line.product.slug}-${line.colorway.name}`}
                className="flex gap-4 border-b border-sand py-4"
              >
                <Link href={`/produkt/${line.product.slug}`} className="shrink-0" tabIndex={-1} aria-hidden>
                  <ProductLineThumb
                    product={line.product}
                    colorway={line.colorway}
                    className="h-24 w-24 border border-sand lg:h-32 lg:w-32"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-4">
                    <Link
                      href={`/produkt/${line.product.slug}`}
                      className="text-bas font-semibold underline-offset-4 hover:underline"
                    >
                      {line.product.name}
                    </Link>
                    <p className="shrink-0 text-bas font-bold tabular-nums">{formatPrice(line.lineTotal)}</p>
                  </div>
                  <p className="text-liten text-mull">
                    {line.colorway.name}, {formatPrice(line.product.price)} per nystan
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <QuantityStepper
                      value={line.quantity}
                      max={line.colorway.stock}
                      onChange={(n) => setQuantity(line.product.slug, line.colorway.name, n)}
                    />
                    <button
                      type="button"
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

          <aside className="mt-8 h-fit border-t-2 border-kol pt-4 lg:sticky lg:top-28 lg:mt-0">
            <dl className="text-bas">
              <div className="flex justify-between font-bold">
                <dt>Summa inkl. moms</dt>
                <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Frakt till DHL-ombud</dt>
                <dd className="tabular-nums">{formatPrice(freeShipping ? 0 : settings.ombudPrice)}</dd>
              </div>
            </dl>
            <p className="text-liten text-mull">
              {remaining > 0 && `Handla för ${formatPrice(remaining)} till så är frakten fri. `}
              Hämta i Vargön kostar inget.
            </p>
            <Link href="/kassa" className="knapp mt-4 w-full">
              Till kassan
            </Link>
            <Link href="/produkter" className="lank mt-2 block py-1 text-center text-liten">
              Fortsätt handla
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
