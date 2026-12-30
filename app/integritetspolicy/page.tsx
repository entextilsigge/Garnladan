import type { Metadata } from "next";
import { COMPANY_INFO } from "@/lib/company-info";

export const metadata: Metadata = {
  title: "Integritetspolicy",
  description: "Hur Garnladan samlar in, använder och skyddar dina personuppgifter.",
  alternates: { canonical: "/integritetspolicy" },
};

export default function IntegritetspolicyPage() {
  return (
    <div className="yta py-8 lg:py-16 [&>*]:max-w-[720px]">
      <h1 className="rubrik">
        Integritetspolicy
      </h1>
      <p className="mt-4 text-bas">
        {COMPANY_INFO.legalName} ({COMPANY_INFO.orgNumber}), Lövvägen 2, 468 30 Vargön, är
        personuppgiftsansvarig för uppgifterna du lämnar på garnladan.se. Frågor:{" "}
        <a href={`mailto:${COMPANY_INFO.email}`} className="lank">
            {COMPANY_INFO.email}
          </a>.
      </p>

      <div className="mt-8 border-2 border-kol p-4 text-bas">
        <strong className="font-semibold">Observera:</strong> det här är ett
        förslag/utkast till integritetspolicy och är inte juridisk
        rådgivning. Innehållet behöver granskas av en jurist eller revisor
        innan det publiceras i skarp drift.
      </div>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Vad vi sparar, varför och med vilket stöd</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-liten">
            <thead>
            <tr>
              <th className="border border-sand p-2">Uppgifter</th>
              <th className="border border-sand p-2">Varför</th>
              <th className="border border-sand p-2">Rättslig grund</th>
              <th className="border border-sand p-2">Hur länge</th>
            </tr>
            </thead>
            <tbody>
            <tr>
              <td className="border border-sand p-2 align-top">Namn, adress, e-post, order</td>
              <td className="border border-sand p-2 align-top">Leverera, ta betalt, svara på frågor</td>
              <td className="border border-sand p-2 align-top">Avtal</td>
              <td className="border border-sand p-2 align-top">Så länge ärendet pågår och reklamationstiden (3 år)</td>
            </tr>
            <tr>
              <td className="border border-sand p-2 align-top">Bokföringsunderlag</td>
              <td className="border border-sand p-2 align-top">Lagkrav</td>
              <td className="border border-sand p-2 align-top">Rättslig förpliktelse</td>
              <td className="border border-sand p-2 align-top">7 år efter det kalenderår då räkenskapsåret slutade</td>
            </tr>
            <tr>
              <td className="border border-sand p-2 align-top">Reklamation, ånger, kundmejl</td>
              <td className="border border-sand p-2 align-top">Hantera ärendet</td>
              <td className="border border-sand p-2 align-top">Rättslig förpliktelse och berättigat intresse</td>
              <td className="border border-sand p-2 align-top">Upp till 3 år efter avslutat ärende</td>
            </tr>
            <tr>
              <td className="border border-sand p-2 align-top">E-post för nyhetsbrev</td>
              <td className="border border-sand p-2 align-top">Skicka nyhetsbrev</td>
              <td className="border border-sand p-2 align-top">Samtycke</td>
              <td className="border border-sand p-2 align-top">Tills du avregistrerar dig</td>
            </tr>
            <tr>
              <td className="border border-sand p-2 align-top">Statistik (Google Analytics) och kampanjkälla</td>
              <td className="border border-sand p-2 align-top">Förbättra butiken och marknadsföringen</td>
              <td className="border border-sand p-2 align-top">Samtycke</td>
              <td className="border border-sand p-2 align-top">Kampanjcookien 30 dagar, Analytics upp till 14 månader</td>
            </tr>
            <tr>
              <td className="border border-sand p-2 align-top">IP-adress och tekniska loggar</td>
              <td className="border border-sand p-2 align-top">Drift och säkerhet</td>
              <td className="border border-sand p-2 align-top">Berättigat intresse</td>
              <td className="border border-sand p-2 align-top">Så länge de behövs för felsökning och säkerhet</td>
            </tr>
            </tbody>
          </table>
        </div>
        <p className="text-bas">
          Kortuppgifter hanteras av Stripe. Vi ser eller sparar dem aldrig.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Vilka som får del av uppgifterna</h2>
        <p className="text-bas">
          Bara de vi behöver: Stripe (betalning), Fraktjakt och DHL (frakt), Resend (e-post), Vercel (drift), Supabase (databas), Google (statistik, bara med samtycke) och vår redovisning. Vissa behandlar uppgifter utanför EU/EES, främst i USA. Det sker med EU:s skydd för överföringar (EU-US Data Privacy Framework eller standardavtalsklausuler). Vi säljer aldrig uppgifter.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Cookies</h2>
        <p className="text-bas">
          Nödvändiga cookies håller ordning på varukorg och kassa. Statistik- och kampanjcookies sätts bara om du säger ja. Du kan när som helst ändra dig under ”Cookieinställningar” längst ner på sidan.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Dina rättigheter</h2>
        <p className="text-bas">
          Du kan få ett utdrag, rätta eller radera uppgifter, begränsa eller invända mot behandling, få med dig dina uppgifter och ta tillbaka ett samtycke. Mejla{" "}
          <a href={`mailto:${COMPANY_INFO.email}`} className="lank">
            {COMPANY_INFO.email}
          </a>. Är du missnöjd kan du klaga hos Integritetsskyddsmyndigheten (imy.se).
        </p>
      </section>
    </div>
  );
}
