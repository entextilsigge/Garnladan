"use client";

import { useMemo, useState } from "react";
import ProductGrid from "@/components/ProductGrid";
import {
  COLOR_GROUP_SWATCHES,
  FIBER_LABELS,
  WEIGHT_LABELS,
  type Category,
  type ColorGroup,
  type Fiber,
  type Product,
  type WeightClass,
} from "@/lib/products";

type SortKey = "popularitet" | "nyheter" | "pris-stigande" | "pris-fallande";

const SORT_LABELS: Record<SortKey, string> = {
  popularitet: "Standard",
  nyheter: "Nyheter först",
  "pris-stigande": "Pris: lägst först",
  "pris-fallande": "Pris: högst först",
};

// Materialfiltret grupperar närliggande fibrer till kundvänliga val
const MATERIAL_FILTERS: { label: string; fibers: Fiber[] }[] = [
  { label: "Ull & merino", fibers: ["ull", "merino"] },
  { label: "Bomull", fibers: ["bomull"] },
  { label: "Lin", fibers: ["lin"] },
  { label: "Syntet & blandmaterial", fibers: ["akryl", "polyester", "polyamid", "viskos"] },
  { label: "Alpacka", fibers: ["alpacka"] },
  { label: "Mohair & silke", fibers: ["mohair", "silke"] },
  { label: "Kashmir", fibers: ["kashmir"] },
];

const WEIGHTS: WeightClass[] = ["lace", "fingering", "sport", "dk", "aran", "chunky"];
const COLOR_GROUPS = Object.keys(COLOR_GROUP_SWATCHES) as ColorGroup[];

function sortProducts(products: Product[], sort: SortKey): Product[] {
  const list = [...products];
  switch (sort) {
    case "popularitet":
      return list.sort((a, b) => b.popularity - a.popularity);
    case "nyheter":
      return list.sort(
        (a, b) => Number(b.isNew ?? false) - Number(a.isNew ?? false) || b.popularity - a.popularity
      );
    case "pris-stigande":
      return list.sort((a, b) => a.price - b.price);
    case "pris-fallande":
      return list.sort((a, b) => b.price - a.price);
  }
}

export default function ProductListing({
  products: allProducts,
  initialCategory,
  initialSort,
}: {
  products: Product[];
  initialCategory?: Category;
  initialSort?: SortKey;
}) {
  const products = useMemo(
    () => (initialCategory ? allProducts.filter((p) => p.categories.includes(initialCategory)) : allProducts),
    [allProducts, initialCategory]
  );
  const [materials, setMaterials] = useState<string[]>([]);
  const [weights, setWeights] = useState<WeightClass[]>([]);
  const [colors, setColors] = useState<ColorGroup[]>([]);
  const [sort, setSort] = useState<SortKey>(initialSort ?? "popularitet");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Visa bara filterval som faktiskt ger träff i sortimentet.
  const materialFilters = MATERIAL_FILTERS.filter((m) =>
    products.some((p) => p.fibers.some((f) => m.fibers.includes(f)))
  );
  const weightFilters = WEIGHTS.filter((w) => products.some((p) => p.weightClass === w));
  const colorFilters = COLOR_GROUPS.filter((c) =>
    products.some((p) => p.colorways.some((cw) => cw.group === c && cw.stock > 0))
  );

  const toggle = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const filtered = useMemo(() => {
    let result = products;
    if (materials.length > 0) {
      const activeFibers = new Set(
        MATERIAL_FILTERS.filter((m) => materials.includes(m.label)).flatMap((m) => m.fibers)
      );
      result = result.filter((p) => p.fibers.some((f) => activeFibers.has(f)));
    }
    if (weights.length > 0) {
      result = result.filter((p) => weights.includes(p.weightClass));
    }
    if (colors.length > 0) {
      result = result.filter((p) => p.colorways.some((c) => c.stock > 0 && colors.includes(c.group)));
    }
    return sortProducts(result, sort);
  }, [products, materials, weights, colors, sort]);

  const activeFilterCount = materials.length + weights.length + colors.length;

  function clearFilters() {
    setMaterials([]);
    setWeights([]);
    setColors([]);
  }

  const checkboxes = <T extends string>(
    title: string,
    options: { value: T; label: string; hex?: string }[],
    selected: T[],
    onToggle: (value: T) => void
  ) => (
    <fieldset>
      <legend className="text-bas font-semibold">{title}</legend>
      <div className="mt-1 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
        {options.map((o) => (
          <label key={o.value} className="flex cursor-pointer items-center gap-2 py-1 text-liten hover:underline">
            <input
              type="checkbox"
              checked={selected.includes(o.value)}
              onChange={() => onToggle(o.value)}
              className="h-4 w-4 shrink-0 accent-tegel"
            />
            {o.hex && (
              <span className="h-4 w-4 shrink-0 border border-kol/20" style={{ backgroundColor: o.hex }} aria-hidden />
            )}
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );

  const countLabel = `${filtered.length} ${filtered.length === 1 ? "sort" : "sorter"}`;

  return (
    <div className="yta pb-8 pt-4 lg:grid lg:grid-cols-[220px_1fr] lg:gap-x-8 lg:pb-16 lg:pt-8">
      <div className="flex items-center justify-between gap-4 lg:col-start-2">
        <button
          type="button"
          onClick={() => setFiltersOpen((v) => !v)}
          className="knapp lg:hidden"
          aria-expanded={filtersOpen}
          aria-controls="filter"
        >
          Filter{activeFilterCount > 0 && ` (${activeFilterCount})`}
        </button>
        <p className="hidden text-bas lg:block" role="status">
          {countLabel}
        </p>
        <label className="flex items-center gap-2 text-bas">
          <span className="sr-only lg:not-sr-only">Sortera</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="falt w-auto px-2">
            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {SORT_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <aside
        id="filter"
        className={`${filtersOpen ? "block" : "hidden"} mt-4 space-y-4 border-y border-sand py-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:block lg:space-y-6 lg:border-y-0 lg:py-0`}
      >
        {checkboxes(
          "Material",
          materialFilters.map((m) => ({ value: m.label, label: m.label })),
          materials,
          (v) => setMaterials((prev) => toggle(prev, v))
        )}
        {checkboxes(
          "Garntjocklek",
          weightFilters.map((w) => ({ value: w, label: WEIGHT_LABELS[w] })),
          weights,
          (v) => setWeights((prev) => toggle(prev, v))
        )}
        {checkboxes(
          "Färg",
          colorFilters.map((c) => ({
            value: c,
            label: c[0].toUpperCase() + c.slice(1),
            hex: COLOR_GROUP_SWATCHES[c],
          })),
          colors,
          (v) => setColors((prev) => toggle(prev, v))
        )}
        {activeFilterCount > 0 && (
          <button type="button" onClick={clearFilters} className="lank py-1 text-liten">
            Rensa filter
          </button>
        )}
        <button type="button" onClick={() => setFiltersOpen(false)} className="knapp w-full lg:hidden">
          Visa {countLabel}
        </button>
      </aside>

      <div className="mt-4 lg:col-start-2 lg:mt-8">
        {filtered.length === 0 ? (
          <p className="text-bas">
            Inget garn passar alla filter.{" "}
            <button type="button" onClick={clearFilters} className="lank">
              Rensa filter
            </button>
          </p>
        ) : (
          <ProductGrid products={filtered} columns="lg:grid-cols-3" priority={4} />
        )}
      </div>
    </div>
  );
}
