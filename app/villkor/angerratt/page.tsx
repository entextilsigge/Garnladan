import type { Metadata } from "next";
import Link from "next/link";
import AngerFormular from "@/components/AngerFormular";
import { COMPANY_INFO, formatReturAddress } from "@/lib/company-info";

export const metadata: Metadata = {
  title: "Ångerrätt",
  description:
    "Så fungerar din 14 dagars ångerrätt hos Garnladan — och en ifyllbar ångerblankett.",
  alternates: { canonical: "/villkor/angerratt" },
};

export default function AngerrattPage() {
  return (
    <div className="yta py-8 lg:py-16 [&>*]:max-w-[720px]">
      <h1 className="rubrik">
        Ångerrätt
      </h1>
      <p className="mt-4 text-bas">
        Du kan ångra köpet utan att ange skäl inom 14 dagar från den dag du fick varan (vid flera
        leveranser: den sista).
      </p>
      <p data-print-hide className="mt-4">
        <Link href="/angra" className="knapp">
          Ångra ditt köp
        </Link>
      </p>

      <div
        data-print-hide
        className="mt-8 border-2 border-kol p-4 text-bas"
      >
        <strong className="font-semibold">Observera:</strong> det här är ett
        utkast till villkorstext och är inte juridisk rådgivning. Innehållet
        behöver granskas av en jurist eller revisor innan sidan publiceras
        i skarp drift.
      </div>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Så ångrar du</h2>
        <p className="text-bas">
          Använd knappen ”Ångra ditt köp”, mejla{" "}
          <a href={`mailto:${COMPANY_INFO.email}`} className="lank">
            {COMPANY_INFO.email}
          </a> eller skicka blanketten nedan. Du får en bekräftelse.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Retur</h2>
        <p className="text-bas">
          Skicka tillbaka varan inom 14 dagar efter att du meddelat oss, till {formatReturAddress()}. Du betalar returfrakten och ansvarar för paketet på vägen. Spårbar frakt rekommenderas.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Återbetalning</h2>
        <p className="text-bas">
          Vi betalar tillbaka inom 14 dagar efter ditt meddelande, inklusive vår billigaste leveransfrakt. Vi får vänta tills vi fått varan eller ett bevis på att den skickats. Pengarna går tillbaka samma väg som du betalade.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Skick</h2>
        <p className="text-bas">
          Du får känna på och undersöka garnet. Har det använts, nystats om, tvättats eller skadats får vi dra av värdeminskningen.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-bas font-bold">
          Ångerblankett
        </h2>
        <p className="mt-2 text-bas">
          Du behöver inte använda den här blanketten, men den gör det
          enklare för oss att hantera din ånger snabbt.
        </p>
        <AngerFormular />
      </section>

      <p data-print-hide className="mt-8 text-bas">
        Läs även våra{" "}
        <Link href="/villkor" className="lank">
          allmänna villkor
        </Link>{" "}
        och vår{" "}
        <Link href="/integritetspolicy" className="lank">
          integritetspolicy
        </Link>
        .
      </p>
    </div>
  );
}
