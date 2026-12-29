"use client";

// Anpassad 500-felsida (Next.js error-boundary för hela route-trädet under
// root layout — header/footer/varumärke behålls, till skillnad från
// Next.js standardfelsida). Fångar oväntade fel som kastas under
// rendering av en sida på servern eller klienten. Loggas till konsolen
// (och skulle i produktion även synas i Vercels function logs) — se
// lib/data/errorLogStore.ts för den interna felloggen som fångar API-fel
// separat.
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[error-boundary]", error);
  }, [error]);

  return (
    <div className="yta py-8 lg:py-16">
      <h1 className="rubrik">Något gick fel</h1>
      <p className="mt-2 text-bas">Felet ligger hos oss. Försök igen om en stund.</p>
      <div className="mt-6 flex flex-wrap items-center gap-6">
        <button type="button" onClick={reset} className="knapp">
          Försök igen
        </button>
        {/* Vanlig länk: hela sidan laddas om efter ett fel. */}
        <a href="/" className="lank py-2 text-bas">
          Till startsidan
        </a>
      </div>
    </div>
  );
}
