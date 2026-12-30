import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY_INFO } from "@/lib/company-info";
import { DEFAULT_SHIPPING_SETTINGS } from "@/lib/checkout";
import { getShippingSettings } from "@/lib/data/settingsStore";
import { formatPrice } from "@/lib/format";

// Fraktpriset ska alltid vara samma som i kassan, så det läses från admin-inställningarna.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Allmänna villkor",
  description: "Köpvillkor för Garnladan: leverans, betalning, reklamationsrätt och tvistlösning.",
  alternates: { canonical: "/villkor" },
};

export default async function VillkorPage() {
  const settings = await getShippingSettings().catch(() => DEFAULT_SHIPPING_SETTINGS);
  return (
    <div className="yta py-8 lg:py-16 [&>*]:max-w-[720px]">
      <h1 className="rubrik">
        Allmänna villkor
      </h1>
      <p className="mt-4 text-bas">
        Villkoren gäller när du handlar på garnladan.se som privatperson. Butiken drivs av{" "}
        {COMPANY_INFO.legalName}, org.nr {COMPANY_INFO.orgNumber}, Lövvägen 2, 468 30 Vargön,{" "}
        <a href={`mailto:${COMPANY_INFO.email}`} className="lank">
            {COMPANY_INFO.email}
          </a>, {COMPANY_INFO.phone}.
      </p>

      <div className="mt-8 border-2 border-kol p-4 text-bas">
        <strong className="font-semibold">Observera:</strong> det här är ett
        utkast till villkor och är inte juridisk rådgivning. Innehållet
        behöver granskas av en jurist eller revisor innan sidan publiceras
        i skarp drift.
      </div>

      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Beställning och priser</h2>
        <p className="text-bas">
          Avtalet gäller när vi har bekräftat din order via e-post. Du måste ha fyllt 18 år, eller ha målsmans tillstånd. Alla priser är i svenska kronor och inkluderar 25 % moms. Fraktkostnaden visas innan du betalar. Har ett pris eller en uppgift blivit uppenbart fel kontaktar vi dig, och vi får då häva köpet och betala tillbaka.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Betalning</h2>
        <p className="text-bas">
          Du betalar i kassan via vår betalleverantör Stripe. De betalsätt som går att välja visas i kassan.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Leverans</h2>
        <ul className="ml-6 list-disc space-y-1 text-bas marker:text-tegel">
          <li>DHL-ombud: {formatPrice(settings.ombudPrice)}</li>
          {settings.freeShippingEnabled && <li>Fri frakt vid köp över {formatPrice(settings.freeShippingThreshold)}</li>}
          <li>Hämta i Vargön: 0 kr. Vänta på besked om att ordern är packad.</li>
        </ul>
        <p className="text-bas">
          Vi skickar normalt inom några vardagar, och varan levereras senast 30 dagar efter köpet om inget annat har avtalats. Blir det försenat hör vi av oss. Vid försening har du rätt enligt konsumentköplagen att kräva leverans eller häva köpet. Vi ansvarar för varan tills du har tagit emot den.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Ångerrätt</h2>
        <p className="text-bas">
          Du har 14 dagars ångerrätt. Se sidan{" "}
          <Link href="/villkor/angerratt" className="lank">
            Ångerrätt och retur
          </Link>
          .
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Reklamation</h2>
        <p className="text-bas">
          Du har rätt att reklamera fel i varan i tre år. Hör av dig så snart som möjligt efter att du upptäckt felet. En reklamation inom två månader räknas alltid som i tid. Skicka ordernummer, beskrivning och gärna en bild till{" "}
          <a href={`mailto:${COMPANY_INFO.email}`} className="lank">
            {COMPANY_INFO.email}
          </a>. Är reklamationen godkänd får du felet avhjälpt, ny vara, prisavdrag eller pengarna tillbaka enligt konsumentköplagen, och vi står för returfrakten.
        </p>
        <p className="text-bas">
          Färgen kan se något annorlunda ut på skärmen än i verkligheten. Olika färgbad kan skilja sig lite, så köp gärna allt garn till ett projekt på en gång.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Personuppgifter</h2>
        <p className="text-bas">
          Se vår{" "}
          <Link href="/integritetspolicy" className="lank">
            integritetspolicy
          </Link>
          .
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Om vi inte kommer överens</h2>
        <p className="text-bas">
          Kontakta oss först. Går det inte att lösa kan du vända dig till Allmänna reklamationsnämnden (ARN), Box 174, 101 23 Stockholm,{" "}
          <a href="https://www.arn.se" target="_blank" rel="noopener noreferrer" className="lank">
            arn.se
          </a>
          . Vi följer ARN:s rekommendationer. Svensk lag gäller.
        </p>
      </section>
      <section className="mt-8 space-y-2">
        <h2 className="text-bas font-bold">Ändringar</h2>
        <p className="text-bas">
          Det är villkoren som gällde när du beställde som gäller för ditt köp.
        </p>
      </section>
    </div>
  );
}
