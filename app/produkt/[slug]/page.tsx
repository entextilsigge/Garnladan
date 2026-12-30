import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductGrid from "@/components/ProductGrid";
import ProductDetail from "@/components/ProductDetail";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/productStore";
import { CATEGORY_LABELS } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function generateMetadata(
  props: {
    params: Promise<{ slug: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Produkten hittades inte" };
  const mainCategory = product.categories[0];
  const title = mainCategory ? `${product.name} — ${CATEGORY_LABELS[mainCategory]}` : product.name;
  const description = `${product.tagline}. ${product.composition}, ${product.meterage} m / ${product.grams} g, rek. sticka ${product.needleSize}. Köp hos Garnladan — fri frakt över 599 kr.`;
  return {
    title,
    description,
    // Egen canonical (inte bara ärvd) eftersom produktsidan även nås med
    // UTM-querysträngar (?utm_source=…) för marknadsföringsattribution —
    // canonical pekar alltid på den rena URL:en utan dem.
    alternates: { canonical: `/produkt/${product.slug}` },
    // Måste sättas explicit — annars ärvs root layoutens openGraph/twitter
    // rakt av (inklusive dess title/description), eftersom Next slår ihop
    // metadata-objekt nyckel för nyckel mellan segment. Bilden kommer
    // automatiskt från opengraph-image.tsx i samma route-segment.
    openGraph: { title, description },
    twitter: { title, description },
  };
}

export default async function ProductPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const related = await getRelatedProducts(params.slug);

  return (
    <>
      <div className="yta pb-8 pt-4 lg:pb-16 lg:pt-8">
        <nav aria-label="Brödsmulor" className="text-liten text-mull">
          <ol className="flex flex-wrap gap-x-2">
            <li>
              <Link href="/produkter" className="underline-offset-4 hover:underline">
                Allt garn
              </Link>
            </li>
            {product.categories[0] && (
              <li className="flex gap-x-2">
                <span aria-hidden>/</span>
                <Link
                  href={`/produkter?kategori=${product.categories[0]}`}
                  className="underline-offset-4 hover:underline"
                >
                  {CATEGORY_LABELS[product.categories[0]]}
                </Link>
              </li>
            )}
            <li aria-current="page" className="flex gap-x-2 text-kol">
              <span aria-hidden>/</span>
              {product.name}
            </li>
          </ol>
        </nav>
        <ProductDetail product={product} />
      </div>

      {related.length > 0 && (
        <section className="yta border-t border-sand py-8 lg:py-16">
          <h2 className="rubrik mb-4 lg:mb-8">Liknande garn</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
