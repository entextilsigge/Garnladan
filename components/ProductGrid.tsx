import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/products";

/**
 * Butikens produktrutnät: två kolumner på mobil, fyra på dator. Korten delar
 * rader (subgrid) så att namn, priser och fakta alltid ligger i linje, även
 * när ett namn tar två rader.
 */
export default function ProductGrid({
  products,
  priority = 0,
  columns = "lg:grid-cols-4",
}: {
  products: Product[];
  /** Antal bilder som laddas direkt. */
  priority?: number;
  columns?: string;
}) {
  return (
    <ul className={`-mb-8 grid grid-cols-2 gap-x-4 lg:gap-x-8 ${columns}`}>
      {products.map((p, i) => (
        <li
          key={p.slug}
          className="row-span-5 grid grid-rows-subgrid pb-8"
        >
          <ProductCard product={p} priority={i < priority} />
        </li>
      ))}
    </ul>
  );
}
