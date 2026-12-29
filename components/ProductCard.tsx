import Image from "next/image";
import Link from "next/link";
import FotoSaknas from "@/components/FotoSaknas";
import { formatPrice } from "@/lib/format";
import type { Colorway, Product } from "@/lib/products";

/** Fem prover jämnt fördelade över garnets alla färger. */
function pickSwatches(colorways: Colorway[], count = 5): Colorway[] {
  if (colorways.length <= count) return colorways;
  return Array.from(
    { length: count },
    (_, i) => colorways[Math.round((i * (colorways.length - 1)) / (count - 1))]
  );
}

export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const inStock = product.colorways.filter((c) => c.stock > 0);
  const uploadedImageUrl = product.images?.[0]?.url;

  return (
    <Link href={`/produkt/${product.slug}`} className="group row-span-5 grid grid-rows-subgrid content-start">
      <div className="relative aspect-square overflow-hidden border border-sand bg-white transition-colors duration-150 group-hover:border-kol">
        {uploadedImageUrl ? (
          <Image
            src={uploadedImageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 292px, 50vw"
            priority={priority}
            className="object-contain"
          />
        ) : product.imageUrl ? (
          // Äldre fritext-URL kan peka på vilken host som helst, därför <img>.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageUrl} alt="" className="h-full w-full object-contain" />
        ) : (
          <FotoSaknas />
        )}
      </div>
      <h3 className="mt-2 text-bas font-semibold decoration-1 underline-offset-4 group-hover:underline">
        {product.name}
      </h3>
      <p className="text-bas font-bold tabular-nums text-tegel">{formatPrice(product.price)}</p>
      <p className="mt-2 text-liten text-mull">
        {product.grams} g, {product.meterage} m
        <br />
        Stickor {product.needleSize}
        <br />
        {product.composition.replace(/ %/g, "\u00a0%")}
      </p>
      <div className="flex flex-wrap items-center gap-x-2 pt-2 text-liten text-mull">
        {inStock.length === 0 ? (
          <span className="font-semibold text-kol">Slut i lager</span>
        ) : (
          <>
            {/* Flerfärgat garn går inte att visa som en enda färg, där räcker fotot. */}
            {!product.categories.includes("randigt") && (
              <span className="flex" aria-hidden>
                {pickSwatches(inStock).map((c) => (
                  <span key={c.name} className="h-4 w-4" style={{ backgroundColor: c.hex }} />
                ))}
              </span>
            )}
            <span className="whitespace-nowrap">
              {inStock.length} {inStock.length === 1 ? "färg" : "färger"}
            </span>
          </>
        )}
      </div>
    </Link>
  );
}
