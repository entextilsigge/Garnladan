import type { Metadata } from "next";
import Link from "next/link";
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
        Den här sidan förklarar vilka personuppgifter {COMPANY_INFO.name},
        som drivs av {COMPANY_INFO.legalName} (org.nr {COMPANY_INFO.orgNumber},
        Vargön), samlar in när du handlar eller besöker vår sajt, varför, hur
        länge, och vilka rättigheter du har.
      </p>

      <div className="mt-8 border-2 border-kol p-4 text-bas">
        <strong className="font-semibold">Observera:</strong> det här är ett
        förslag/utkast till integritetspolicy och är inte juridisk
        rådgivning. Innehållet behöver granskas av en jurist eller revisor
        innan det publiceras i skarp drift.
      </div>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Vilka uppgifter samlar vi in?
        </h2>
        <ul className="ml-6 list-disc space-y-1 text-bas marker:text-tegel">
          <li>Namn (förnamn, efternamn)</li>
          <li>E-postadress</li>
          <li>Leveransadress, postnummer och ort</li>
          <li>
            Betalningsuppgifter — hanteras direkt av vår betalleverantör
            Stripe. Vi lagrar inte fullständiga kort- eller
            kontouppgifter själva, bara ordern och dess betalstatus.
          </li>
          <li>
            UTM/attribution-cookie — vilken kampanj, källa och kanal du
            eventuellt kom till oss ifrån (t.ex. ett Instagram-inlägg eller
            nyhetsbrev). Detta är en icke-nödvändig cookie och sätts bara
            om du samtyckt till det, se avsnittet om cookies nedan.
          </li>
          <li>
            Besöksstatistik via Google Analytics 4 — vilka sidor du
            besöker, ungefärlig plats, enhet och webbläsare. Laddas och
            sätter cookies (_ga) bara om du samtyckt till det.
          </li>
        </ul>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Varför samlar vi in det?
        </h2>
        <ul className="ml-6 list-disc space-y-1 text-bas marker:text-tegel">
          <li>Namn, e-post och adress: för att kunna leverera din beställning och skicka orderbekräftelse.</li>
          <li>Betalningsuppgifter (via Stripe): för att kunna ta betalt för din beställning.</li>
          <li>UTM/attribution-cookie: för att förstå vilka marknadsföringskanaler som fungerar. Detta påverkar inte hur din beställning hanteras.</li>
          <li>Google Analytics: för att förstå hur sajten används och förbättra den. Uppgifterna behandlas av Google och kan innebära överföring till tredjeland.</li>
        </ul>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Hur länge sparar vi uppgifterna?
        </h2>
        <p className="text-bas">
          Orderuppgifter (namn, adress, e-post, köphistorik) sparas så
          länge det krävs enligt bokföringslagen — normalt sju år efter
          räkenskapsårets utgång. UTM/attribution-cookien sparas i högst
          30 dagar.
        </p>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Delar vi uppgifter med tredje part?
        </h2>
        <p className="text-bas">
          Ja, med de leverantörer vi behöver för att driva butiken:
        </p>
        <ul className="ml-6 list-disc space-y-1 text-bas marker:text-tegel">
          <li>
            <strong className="font-semibold">Stripe</strong> —
            hanterar kort- och Klarna-betalningar. Stripe tar emot de
            uppgifter som krävs för att genomföra betalningen.
          </li>
          <li>
            <strong className="font-semibold">Resend</strong> (e-posttjänst) —
            skickar orderbekräftelser å våra vägnar och tar därför emot din
            e-postadress och orderinnehåll.
          </li>
        </ul>
        <p className="text-bas">
          Vi säljer aldrig dina personuppgifter till tredje part.
        </p>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Cookies
        </h2>
        <p className="text-bas">
          Vi delar in cookies i två grupper:
        </p>
        <ul className="ml-6 list-disc space-y-1 text-bas marker:text-tegel">
          <li>
            <strong className="font-semibold">Nödvändiga cookies</strong> —
            håller reda på innehållet i din varukorg och din session i
            kassan. Utan dessa fungerar inte grundläggande funktioner som
            att lägga varor i varukorgen eller genomföra ett köp. De
            klassas som strikt nödvändiga enligt lag och kräver därför
            inte samtycke.
          </li>
          <li>
            <strong className="font-semibold">
              Icke-nödvändiga cookies (statistik/marknadsföring/attribution)
            </strong>{" "}
            — Google Analytics (_ga-cookies för anonym besöksstatistik) samt
            en UTM-cookie som kommer ihåg vilken kampanj eller källa du
            kom från. Den är inte nödvändig för att sajten eller ditt köp
            ska fungera, och sätts därför bara om du aktivt godkänt det i
            cookie-bannern. Tackar du nej laddas inte Google Analytics och ingen sådan cookie sätts, och
            eventuella tillfälligt mellanlagrade uppgifter raderas.
          </li>
        </ul>
        <p className="text-bas">
          Du kan när som helst ändra ditt val genom att rensa
          webbläsarens lokala data för sajten, vilket visar
          cookie-bannern igen vid nästa besök.
        </p>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Dina rättigheter
        </h2>
        <p className="text-bas">
          Enligt GDPR har du rätt att:
        </p>
        <ul className="ml-6 list-disc space-y-1 text-bas marker:text-tegel">
          <li>Få ett utdrag av vilka uppgifter vi har om dig (registerutdrag)</li>
          <li>Få felaktiga uppgifter rättade</li>
          <li>Begära radering av dina uppgifter, i den mån vi inte är skyldiga att spara dem (t.ex. enligt bokföringslagen)</li>
          <li>Invända mot behandling som bygger på ditt samtycke, t.ex. attribution-cookien</li>
        </ul>
        <p className="text-bas">
          Kontakta oss på{" "}
          <a href={`mailto:${COMPANY_INFO.email}`} className="lank">
            {COMPANY_INFO.email}
          </a>{" "}
          för att utöva någon av dessa rättigheter. Du har även rätt att
          klaga till Integritetsskyddsmyndigheten (IMY) om du anser att vi
          behandlar dina uppgifter felaktigt.
        </p>
      </section>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">
          Personuppgiftsansvarig
        </h2>
        <p className="text-bas">
          {COMPANY_INFO.name} drivs av {COMPANY_INFO.legalName}, Vargön ·{" "}
          {COMPANY_INFO.email} · {COMPANY_INFO.phone} · Org.nr{" "}
          {COMPANY_INFO.orgNumber} är personuppgiftsansvarig för
          behandlingen som beskrivs här.
        </p>
      </section>

      <p className="mt-8 text-bas">
        Läs även våra{" "}
        <Link href="/villkor" className="lank">
          allmänna villkor
        </Link>{" "}
        och information om{" "}
        <Link href="/villkor/angerratt" className="lank">
          ångerrätt
        </Link>
        .
      </p>
    </div>
  );
}
