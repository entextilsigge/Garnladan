import type { Metadata } from "next";
import Link from "next/link";
import ProductListing from "@/components/ProductListing";
import { getAllProducts } from "@/lib/data/productStore";
import { ACTIVE_CATEGORIES, CATEGORY_LABELS, type Category, type Product } from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Allt garn — sortiment",
  description:
    "Utforska hela Garnladans sortiment: randigt, bomull och bambu, ullblandningar, akryl och babygarn. Filtrera på material, tjocklek och färg.",
  // Sidan kan nås med filter-/sorterings-querysträngar (?kategori=…&sort=…)
  // — canonical pekar alltid på bas-URL:en så de inte räknas som separat
  // innehåll.
  alternates: { canonical: "/produkter" },
};

const VALID_CATEGORIES = ACTIVE_CATEGORIES;
const VALID_SORTS = ["popularitet", "nyheter", "pris-stigande", "pris-fallande"] as const;

/** Alla ord måste finnas i namn, material, kategori eller någon färg. */
function matchesQuery(product: Product, query: string): boolean {
  const text = [
    product.name,
    product.tagline,
    product.composition,
    ...product.categories.map((c) => CATEGORY_LABELS[c]),
    ...product.colorways.filter((c) => c.stock > 0).map((c) => c.name),
  ]
    .join(" ")
    .toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

export default async function ProductsPage(
  props: {
    searchParams: Promise<{ kategori?: string; sortering?: string; q?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const category = VALID_CATEGORIES.includes(searchParams.kategori as Category)
    ? (searchParams.kategori as Category)
    : undefined;
  const sort = VALID_SORTS.includes(searchParams.sortering as (typeof VALID_SORTS)[number])
    ? (searchParams.sortering as (typeof VALID_SORTS)[number])
    : undefined;
  const query = typeof searchParams.q === "string" ? searchParams.q.trim().slice(0, 80) : "";
  const allProducts = await getAllProducts();
  const products = query ? allProducts.filter((p) => matchesQuery(p, query)) : allProducts;

  return (
    <>
      <div className="yta pt-10 lg:pt-16">
        <h1 className="rubrik">
          {query ? `Sökning: ${query}` : category ? CATEGORY_LABELS[category] : "Allt garn"}
        </h1>
        {query && products.length === 0 && (
          <p className="mt-2 text-bas">
            Vi hittade inget garn. Prova ett annat ord eller{" "}
            <Link href="/produkter" className="lank">
              se allt garn
            </Link>
            .
          </p>
        )}
      </div>
      {products.length > 0 && (
        <ProductListing
          key={`${category ?? "alla"}-${sort ?? "std"}-${query}`}
          products={products}
          initialCategory={category}
          initialSort={sort}
        />
      )}
    </>
  );
}
