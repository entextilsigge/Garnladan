import Image from "next/image";
import Link from "next/link";
import FotoSaknas from "@/components/FotoSaknas";
import { formatPrice } from "@/lib/format";
import { colorOfPhoto } from "@/lib/photo-colors";
import { PHOTO_PALETTE } from "@/lib/photo-palettes";
import type { Product } from "@/lib/products";

const MAX_SWATCHES = 5;

/**
 * Färgproverna på kortet, bara färger i lager. Enfärgat garn: fem prover jämnt
 * fördelade över alla färger. Flerfärgat garn: tre ränder per prov, uppmätta ur
 * fotona, eftersom en enda färg inte visar hur garnet ser ut.
 */
function swatchesOf(product: Product): (readonly string[])[] {
  const inStock = product.colorways.filter((c) => c.stock > 0);
  if (product.categories.includes("randigt")) {
    const palettes = (product.images ?? []).flatMap((image) => {
      const palette = PHOTO_PALETTE[image.id];
      const color = colorOfPhoto(product, image);
      return palette && inStock.some((c) => c.name === color) ? [palette] : [];
    });
    if (palettes.length > 0) return palettes.slice(0, MAX_SWATCHES);
  }
  if (inStock.length <= MAX_SWATCHES) return inStock.map((c) => [c.hex]);
  return Array.from({ length: MAX_SWATCHES }, (_, i) => [
    inStock[Math.round((i * (inStock.length - 1)) / (MAX_SWATCHES - 1))].hex,
  ]);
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
            <span className="flex gap-1" aria-hidden>
              {swatchesOf(product).map((colors, i) => (
                <span key={i} className="flex h-4 w-4">
                  {colors.map((hex, j) => (
                    <span key={j} className="flex-1" style={{ backgroundColor: hex }} />
                  ))}
                </span>
              ))}
            </span>
            <span className="whitespace-nowrap">
              {inStock.length} {inStock.length === 1 ? "färg" : "färger"}
            </span>
          </>
        )}
      </div>
    </Link>
  );
}
