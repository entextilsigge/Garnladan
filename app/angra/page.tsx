import type { Metadata } from "next";
import Link from "next/link";
import AngraKop from "@/components/AngraKop";

export const metadata: Metadata = {
  title: "Ångra ditt köp",
  description: "Ångra ett köp hos Garnladan inom 14 dagar.",
  alternates: { canonical: "/angra" },
};

export default function AngraPage() {
  return (
    <div className="yta py-8 lg:py-16 [&>*]:max-w-[720px]">
      <h1 className="rubrik">Ångra ditt köp</h1>
      <p className="mt-4 text-bas">
        Du har 14 dagars ångerrätt från den dag du fick varan.{" "}
        <Link href="/villkor/angerratt" className="lank">
          Så går retur och återbetalning till
        </Link>
        .
      </p>
      <AngraKop />
    </div>
  );
}
