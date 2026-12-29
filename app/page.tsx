import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FotoSaknas from "@/components/FotoSaknas";
import Newsletter from "@/components/Newsletter";
import ProductGrid from "@/components/ProductGrid";
import { getAllProducts } from "@/lib/data/productStore";
import { getShippingSettings } from "@/lib/data/settingsStore";
import { formatPrice } from "@/lib/format";
import { ACTIVE_CATEGORIES, CATEGORY_LABELS, type Category, type Product } from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const BUTIKER = [
  ["Vänersborg", "Tygbutik"],
  ["Skövde", "Tygbutik"],
  ["Huskvarna", "Tygbutik"],
  ["Linköping", "Tygbutik"],
  ["Vargön", "Varuhus"],
  ["Morjärv", "Varuhus"],
];

// Garnet som får visa kategorin. Finns det inte kvar tas ett annat ur samma kategori.
const CATEGORY_PHOTO: Record<Category, string> = {
  randigt: "papatya-joyful",
  bomull: "papatya-supreme-cotton",
  ullblandning: "papatya-tweed-chunky",
  akryl: "papatya-love",
  baby: "cicibebe-dk",
};

const photoOf = (p: Product) => p.images?.[0]?.url;
/** En annan färg än den i listan, räknat bakifrån, så att samma foto inte upprepas på sidan. */
const otherPhotoOf = (p: Product, fromEnd: number) => p.images?.at(-fromEnd)?.url ?? photoOf(p);

function SectionHeading({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 lg:mb-8">
      <h2 className="rubrik">{title}</h2>
      <Link href={href} className="lank -my-2 shrink-0 py-2 text-bas font-semibold text-tegel">
        {link}
      </Link>
    </div>
  );
}

export default async function HomePage() {
  const [products, settings] = await Promise.all([getAllProducts(), getShippingSettings()]);
  const photographed = products.filter(photoOf);
  const lowestPrice = Math.min(...products.map((p) => p.price));
  const colorCount = products.reduce((n, p) => n + p.colorways.filter((c) => c.stock > 0).length, 0);

  // Fyra garner i toppsektionen, blandat enfärgat och flerfärgat.
  const striped = photographed.filter((p) => !p.isNew && p.categories.includes("randigt"));
  const plain = photographed.filter((p) => !p.isNew && !p.categories.includes("randigt"));
  const heroProducts = [striped[0], plain[0], striped[2], plain[1]].filter(Boolean);
  const gridProducts = photographed.filter((p) => !p.isNew).slice(0, 8);
  const newProducts = photographed.filter((p) => p.isNew).slice(0, 4);

  // Tomma kategorier visas inte.
  const categories = ACTIVE_CATEGORIES.flatMap((cat) => {
    const inCategory = products.filter((p) => p.categories.includes(cat));
    if (inCategory.length === 0) return [];
    const product =
      inCategory.find((p) => p.slug === CATEGORY_PHOTO[cat] && photoOf(p)) ?? inCategory.find(photoOf);
    return [{ cat, photo: product && otherPhotoOf(product, 1), count: inCategory.length }];
  });

  return (
    <>
      {/* ------------------------------------------------- Toppsektion -- */}
      <section className="lada">
        <div className="yta grid items-center gap-8 pb-4 pt-4 lg:grid-cols-2 lg:pb-0 lg:pt-8">
          <div>
            <h1 className="rubrik">Garn från {formatPrice(lowestPrice)} nystanet</h1>
            <p className="mt-2 max-w-[480px] text-bas">
              {products.length} sorter i {colorCount} färger.{" "}
              {settings.freeShippingEnabled &&
                `Fri frakt över ${formatPrice(settings.freeShippingThreshold)}, annars `}
              {settings.freeShippingEnabled ? "" : "Frakt "}
              {formatPrice(settings.ombudPrice)} till DHL‑ombud.
            </p>
            <Link href="/produkter" className="knapp mt-6 hidden lg:inline-flex">
              Se allt garn
            </Link>
          </div>
          <ul className="hidden grid-cols-4 gap-4 lg:grid">
            {heroProducts.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/produkt/${p.slug}`}
                  aria-label={p.name}
                  className="block border-2 border-white p-1 transition-colors duration-150 hover:bg-white"
                >
                  <span className="relative block aspect-square bg-white">
                    <Image src={otherPhotoOf(p, 2)!} alt="" fill sizes="136px" priority className="object-contain" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {/* Sadeltaket, lutning 1:8 som i loggan: vit vindskiva, rött mellanrum, vit yta. */}
        <div className="overflow-hidden">
          <svg viewBox="0 0 1280 80" className="block w-full overflow-visible pt-1" aria-hidden>
            <path d="M0 80 640 0l640 80" fill="none" stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
          <svg viewBox="0 0 1280 80" className="mt-[calc(-6.25vw+8px)] block w-full" aria-hidden>
            <path d="M0 81V80L640 0l640 80v1Z" fill="#fff" />
          </svg>
        </div>
      </section>

      {/* -------------------------------------------------------- Garn -- */}
      <section className="yta pb-8 pt-4 lg:pb-16 lg:pt-8">
        <SectionHeading title="Garn" href="/produkter" link={`Visa alla ${products.length} sorter`} />
        <ProductGrid products={gridProducts} priority={4} />
      </section>

      {/* -------------------------------------------- Nytt i butiken -- */}
      {newProducts.length > 0 && (
        <section className="yta border-t border-sand py-8 lg:py-16">
          <SectionHeading title="Nytt i butiken" href="/produkter?sortering=nyheter" link="Visa alla" />
          <ProductGrid products={newProducts} />
        </section>
      )}

      {/* -------------------------------------------------- Kategorier -- */}
      <section className="yta border-t border-sand py-8 lg:py-16">
        <h2 className="rubrik mb-4 lg:mb-8">Kategorier</h2>
        <ul className="border-t border-sand lg:grid lg:grid-cols-5 lg:gap-8 lg:border-t-0">
          {categories.map(({ cat, photo, count }) => (
            <li key={cat} className="border-b border-sand lg:border-b-0">
              <Link href={`/produkter?kategori=${cat}`} className="group flex items-center gap-4 py-2 lg:block lg:py-0">
                <span className="relative block h-16 w-16 shrink-0 border border-sand bg-white transition-colors duration-150 group-hover:border-kol lg:aspect-square lg:h-auto lg:w-full">
                  {photo ? (
                    <Image src={photo} alt="" fill sizes="(min-width: 1024px) 220px, 64px" className="object-contain" />
                  ) : (
                    <FotoSaknas />
                  )}
                </span>
                <span className="flex flex-1 items-baseline justify-between lg:mt-2 lg:block">
                  <span className="text-bas font-semibold decoration-1 underline-offset-4 group-hover:underline lg:block">
                    {CATEGORY_LABELS[cat]}
                  </span>
                  <span className="text-liten text-mull">{count} sorter</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------ Om oss -- */}
      <section id="om-oss" className="bg-linne">
        <div className="yta grid gap-8 py-8 lg:grid-cols-2 lg:gap-16 lg:py-16">
          <div>
            <h2 className="rubrik">Om oss</h2>
            <div className="mt-4 space-y-4 text-bas">
              <p>
                Erik Norling öppnade Tygladan i Vänersborg år 2000. I dag har familjeföretaget fyra
                tygbutiker och två varuhus. Garnladan är vår garnbutik på nätet.
              </p>
              <p>
                Garnet är turkiskt och kommer från märkena Papatya och Cicibebe. Vill du slippa frakten
                kan du hämta din beställning i Vargön, där vi har vårt huvudkontor.
              </p>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-x-4 border-t border-sand lg:gap-x-8">
              {BUTIKER.map(([ort, typ]) => (
                <li key={ort} className="flex items-baseline justify-between border-b border-sand py-2">
                  <span className="text-bas font-semibold">{ort}</span>
                  <span className="text-liten text-mull">{typ}</span>
                </li>
              ))}
            </ul>
            <a href="https://www.tygladan.se" className="lank mt-4 inline-block py-2 text-bas font-semibold text-tegel">
              Öppettider och adresser på tygladan.se
            </a>
          </div>
          <div className="aspect-[4/3] border border-sand bg-white lg:aspect-auto">
            <FotoSaknas text="Foto saknas: Tygladan i Vänersborg, utifrån" className="bg-white" />
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
