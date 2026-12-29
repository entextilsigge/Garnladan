import type { Metadata } from "next";
import Link from "next/link";
import AngerFormular from "@/components/AngerFormular";
import { COMPANY_INFO } from "@/lib/company-info";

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
        Handlar du som privatperson (konsument) har du enligt
        distansavtalslagen rätt att ångra ditt köp — utan att behöva ange
        något skäl.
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
        <h2 className="text-bas font-bold">
          Ångerfrist: 14 dagar
        </h2>
        <p className="text-bas">
          Ångerfristen är 14 dagar och räknas från den dag du (eller ett
          ombud du utsett) tog emot varan. Består beställningen av flera
          varor som levereras separat räknas fristen från den dag du tog
          emot den sista varan.
        </p>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Hur anmäler du ånger?
        </h2>
        <p className="text-bas">
          Meddela oss innan ångerfristen har löpt ut genom att skicka den
          ifyllda blanketten längre ner på den här sidan till{" "}
          <a href={`mailto:${COMPANY_INFO.email}`} className="lank">
            {COMPANY_INFO.email}
          </a>
          , eller skriv till oss på egen hand med ordernummer och att du
          ångrar köpet. Skicka därefter tillbaka varan så snart som möjligt,
          och senast inom 14 dagar från det att du meddelat oss.
        </p>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Vem betalar returfrakten?
        </h2>
        <p className="text-bas">
          Du står själv för returfrakten och ansvarar för varans skick
          under returtransporten. Vi rekommenderar spårbar frakt. Skicka
          returen till:
        </p>
        <p className="text-bas">
          {COMPANY_INFO.name}
          <br />
          {COMPANY_INFO.returAddress.street}
          <br />
          {COMPANY_INFO.returAddress.postalCode} {COMPANY_INFO.returAddress.city}
        </p>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Återbetalning
        </h2>
        <p className="text-bas">
          När vi har tagit emot varan (eller ett bevis på att den skickats
          tillbaka) betalar vi tillbaka vad du betalat för varan, inklusive
          ursprunglig standardfraktkostnad, inom 14 dagar. Återbetalningen
          sker till samma betalningsmetod du använde vid köpet, t.ex.
          tillbaka till ditt kort eller via Klarna.
        </p>
        <p className="text-bas">
          Har du valt ett dyrare leveranssätt än vårt standardalternativ
          återbetalas bara motsvarande kostnaden för standardleverans.
        </p>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Varans skick
        </h2>
        <p className="text-bas">
          Du får undersöka varan för att avgöra dess art och egenskaper,
          ungefär som du hade kunnat göra i en fysisk butik. Är varan
          använd eller skadad utöver vad som krävs för att prova den kan
          vi göra avdrag på återbetalningen som motsvarar värdeminskningen.
        </p>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Undantag från ångerrätten
        </h2>
        <p className="text-bas">
          Garn som klippts till specialmått eller på annat sätt anpassats
          särskilt för dig omfattas normalt inte av ångerrätten, eftersom
          varan då är tillverkad enligt dina specifikationer.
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
