"use client";

import { useState } from "react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setErrorMessage("Kontrollera e-postadressen.");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setStatus("error");
        setErrorMessage(data?.error ?? "Något gick fel. Försök igen.");
        return;
      }
      setStatus("done");
    } catch {
      setStatus("error");
      setErrorMessage("Kunde inte nå servern. Försök igen.");
    }
  }

  return (
    <section className="border-t border-sand">
      <div className="yta grid gap-4 py-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-16">
        <div>
          <h2 className="rubrik">Nyhetsbrev</h2>
          <p className="mt-2 text-bas">Vi mejlar när det kommer nytt garn.</p>
        </div>
        <div>
          {status === "done" ? (
            <p className="text-bas font-semibold" role="status">
              Tack, du är anmäld.
            </p>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex">
              <label htmlFor="newsletter-email" className="sr-only">
                E-postadress
              </label>
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setStatus("idle");
                }}
                placeholder="Din e-postadress"
                className="falt min-w-0 border-r-0"
              />
              <button type="submit" disabled={status === "sending"} className="knapp shrink-0">
                {status === "sending" ? "Skickar" : "Anmäl dig"}
              </button>
            </form>
          )}
          {status === "error" && (
            <p className="mt-2 text-liten font-semibold text-tegel" role="alert">
              {errorMessage}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
