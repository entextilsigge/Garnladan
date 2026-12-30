import Link from "next/link";
import Logo from "@/components/Logo";
import CookieSettingsButton from "@/components/CookieSettingsButton";
import { COMPANY_INFO } from "@/lib/company-info";
import { ACTIVE_CATEGORIES, CATEGORY_LABELS } from "@/lib/products";

const KUNDSERVICE = [
  { href: "/villkor", label: "Köpvillkor och frakt" },
  { href: "/villkor/angerratt", label: "Ångerrätt och retur" },
  { href: "/integritetspolicy", label: "Integritetspolicy" },
  { href: "/#om-oss", label: "Om oss" },
];

export default function Footer() {
  return (
    <footer className="lada border-t-2 border-white">
      <div className="yta grid grid-cols-2 gap-x-4 gap-y-8 py-8 text-liten lg:grid-cols-4 lg:gap-x-8 lg:py-16">
        <div className="col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-2">Från familjen bakom Tygladan, sedan 2000</p>
        </div>
        <div>
          <h2 className="text-bas font-semibold">Garn</h2>
          <ul className="mt-2">
            {ACTIVE_CATEGORIES.map((c) => (
              <li key={c}>
                <Link href={`/produkter?kategori=${c}`} className="inline-block py-1 underline-offset-4 hover:underline">
                  {CATEGORY_LABELS[c]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-bas font-semibold">Kundservice</h2>
          <ul className="mt-2">
            {KUNDSERVICE.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1 underline-offset-4 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <CookieSettingsButton />
            </li>
          </ul>
          <Link href="/angra" className="knapp mt-4">
            Ångra ditt köp
          </Link>
        </div>
        <address className="col-span-2 not-italic lg:col-span-1">
          <h2 className="text-bas font-semibold">Kontakt</h2>
          <p className="mt-2">
            <a href={`mailto:${COMPANY_INFO.email}`} className="inline-block py-1 underline-offset-4 hover:underline">
              {COMPANY_INFO.email}
            </a>
            <br />
            <a
              href={`tel:${COMPANY_INFO.phone.replace(/[^0-9]/g, "")}`}
              className="inline-block py-1 underline-offset-4 hover:underline"
            >
              {COMPANY_INFO.phone}
            </a>
          </p>
        </address>
      </div>
      <div className="border-t border-white/30">
        <p className="yta py-4 text-liten">
          © {new Date().getFullYear()} {COMPANY_INFO.legalName}, org.nr {COMPANY_INFO.orgNumber}. Alla priser
          är inklusive moms.
        </p>
      </div>
    </footer>
  );
}
