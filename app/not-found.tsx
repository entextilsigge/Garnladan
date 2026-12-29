import Link from "next/link";

export default function NotFound() {
  return (
    <div className="yta py-8 lg:py-16">
      <h1 className="rubrik">Sidan finns inte</h1>
      <p className="mt-2 text-bas">Garnet kan ha utgått, eller så är adressen fel.</p>
      <Link href="/produkter" className="knapp mt-6">
        Se allt garn
      </Link>
    </div>
  );
}
