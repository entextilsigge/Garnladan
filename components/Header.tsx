"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Logo from "@/components/Logo";
import Vimplar from "@/components/Vimplar";
import { useCart } from "@/lib/cart";
import { ACTIVE_CATEGORIES, CATEGORY_LABELS } from "@/lib/products";

const NAV_LINKS = [
  { href: "/produkter", label: "Allt garn" },
  ...ACTIVE_CATEGORIES.map((c) => ({ href: `/produkter?kategori=${c}`, label: CATEGORY_LABELS[c] })),
];

const FAMILJ = "Från familjen bakom Tygladan, sedan 2000";

function SearchForm({ id, autoFocus }: { id: string; autoFocus?: boolean }) {
  return (
    <form action="/produkter" role="search" className="flex">
      <label htmlFor={id} className="sr-only">
        Sök garn, material eller färg
      </label>
      <input
        id={id}
        name="q"
        type="search"
        required
        autoFocus={autoFocus}
        placeholder="Sök garn, material eller färg"
        className="falt border-white"
      />
      <button type="submit" className="knapp border-l-0">
        Sök
      </button>
    </form>
  );
}

function NavItems({ current }: { current?: string }) {
  return NAV_LINKS.map((link, i) => (
    <li
      key={link.href}
      className={`border-white/30 ${i % 3 > 0 ? "border-l lg:border-l-0" : ""} ${i > 2 ? "border-t lg:border-t-0" : ""}`}
    >
      <Link
        href={link.href}
        aria-current={current === link.href ? "page" : undefined}
        className="flex h-12 items-center justify-center whitespace-nowrap text-liten font-semibold decoration-2 underline-offset-8 hover:underline focus-visible:outline-offset-[-4px] aria-[current=page]:underline"
      >
        {link.label}
      </Link>
    </li>
  ));
}

/** Stryker under den valda kategorin på Allt garn. */
function ActiveNavItems() {
  const pathname = usePathname();
  const params = useSearchParams();
  const category = params.get("kategori");
  const current =
    pathname === "/produkter" && !params.get("q")
      ? `/produkter${category ? `?kategori=${category}` : ""}`
      : undefined;
  return <NavItems current={current} />;
}

export default function Header() {
  const pathname = usePathname();
  const { itemCount, openDrawer } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);

  // /admin är ett internt verktyg, inte en kundvänd sida.
  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      <header className="lada sticky top-0 z-40">
        <div className="yta flex h-16 items-center justify-between gap-2 lg:h-20 lg:gap-8">
          <Logo />
          <div className="hidden w-full max-w-[480px] lg:block">
            <SearchForm id="sok-dator" />
          </div>
          <div className="flex items-center min-[360px]:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-expanded={searchOpen}
              aria-label={searchOpen ? "Stäng sök" : "Sök"}
              className="flex h-12 w-12 items-center justify-center lg:hidden"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                {searchOpen ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M15.5 15.5 21 21M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />}
              </svg>
            </button>
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Öppna varukorgen, ${itemCount} varor`}
              className="knapp gap-2 px-2 min-[360px]:px-4"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M4 8h16l-1.5 12h-13L4 8ZM8 8V7a4 4 0 0 1 8 0v1" />
              </svg>
              <span className="hidden lg:inline">Varukorg</span>
              <span className="tabular-nums">{itemCount}</span>
            </button>
          </div>
        </div>
        {searchOpen && (
          <div className="yta pb-2 lg:hidden">
            <SearchForm id="sok-mobil" autoFocus />
          </div>
        )}
      </header>

      <div className={`lada ${pathname === "/" ? "" : "border-b-2 border-white"}`}>
        <p className="yta pb-2 text-liten lg:hidden">{FAMILJ}</p>
        <nav aria-label="Garn" className="border-y border-white/30 lg:border-b-white">
          <ul className="mx-auto grid max-w-[1280px] grid-cols-[26fr_40fr_34fr] lg:flex lg:gap-8 lg:px-8">
            <Suspense fallback={<NavItems />}>
              <ActiveNavItems />
            </Suspense>
            <li className="ml-auto hidden items-center text-liten lg:flex">{FAMILJ}</li>
          </ul>
        </nav>
        <Vimplar />
      </div>
    </>
  );
}
