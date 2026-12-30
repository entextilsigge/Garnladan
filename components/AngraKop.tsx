"use client";

import { useState } from "react";

// Ångerfunktionen i två steg (krav sedan 19 juni 2026): fyll i uppgifterna,
// kontrollera och tryck "Bekräfta ånger". Kvittot mejlas med datum och tid.

export default function AngraKop() {
  const [step, setStep] = useState<"fyll" | "bekrafta" | "klar">("fyll");
  const [fields, setFields] = useState({ name: "", orderId: "", email: "" });
  const [partial, setPartial] = useState(false);
  const [items, setItems] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ createdAt: string; receiptSent: boolean } | null>(null);

  const chosen = partial ? items.trim() : "";

  async function confirm() {
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/angra", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, items: chosen }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Något gick fel. Försök igen.");
      setReceipt(data);
      setStep("klar");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Något gick fel. Försök igen.");
    } finally {
      setSending(false);
    }
  }

  const summary = (
    <dl className="mt-4 space-y-1 text-bas">
      <div><dt className="inline font-semibold">Namn: </dt><dd className="inline">{fields.name}</dd></div>
      <div><dt className="inline font-semibold">Ordernummer: </dt><dd className="inline">{fields.orderId}</dd></div>
      <div><dt className="inline font-semibold">E-post: </dt><dd className="inline">{fields.email}</dd></div>
      <div><dt className="inline font-semibold">Gäller: </dt><dd className="inline">{chosen || "Hela beställningen"}</dd></div>
    </dl>
  );

  if (step === "klar" && receipt) {
    return (
      <div className="mt-8 border-2 border-kol p-4 lg:p-8" role="status">
        <p className="text-bas font-bold">Din ånger är mottagen.</p>
        <p className="mt-2 text-bas">
          {new Date(receipt.createdAt).toLocaleString("sv-SE")}
        </p>
        {summary}
        <p className="mt-4 text-bas">
          {receipt.receiptSent
            ? "Vi har mejlat ett kvitto till dig."
            : "Vi kunde inte mejla kvittot. Spara den här sidan, till exempel genom att skriva ut den."}
        </p>
        <button type="button" onClick={() => window.print()} data-print-hide className="knapp mt-4">
          Skriv ut
        </button>
      </div>
    );
  }

  if (step === "bekrafta") {
    return (
      <div className="mt-8 border-2 border-kol p-4 lg:p-8">
        <p className="text-bas font-bold">Stämmer det här?</p>
        {summary}
        {error && <p className="mt-4 text-bas font-semibold text-tegel" role="alert">{error}</p>}
        <div className="mt-6 flex flex-col items-center gap-4 lg:flex-row">
          <button type="button" onClick={confirm} disabled={sending} className="knapp w-full lg:w-auto">
            {sending ? "Skickar…" : "Bekräfta ånger"}
          </button>
          <button type="button" onClick={() => setStep("fyll")} className="lank py-2 text-bas">
            Ändra
          </button>
        </div>
      </div>
    );
  }

  const input = (key: keyof typeof fields, label: string, type: string, autoComplete: string, maxLength: number) => (
    <div>
      <label htmlFor={`angra-${key}`} className="mb-1 block text-liten font-semibold">{label}</label>
      <input
        id={`angra-${key}`}
        type={type}
        required
        maxLength={maxLength}
        autoComplete={autoComplete}
        value={fields[key]}
        onChange={(e) => setFields((prev) => ({ ...prev, [key]: e.target.value }))}
        className="falt"
      />
    </div>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setStep("bekrafta");
      }}
      className="mt-8 space-y-4"
    >
      {input("name", "Namn", "text", "name", 100)}
      {input("orderId", "Ordernummer (står i orderbekräftelsen)", "text", "off", 40)}
      {input("email", "E-postadress", "email", "email", 254)}
      <fieldset className="space-y-2 text-bas">
        <legend className="text-liten font-semibold">Vad vill du ångra?</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="omfang" checked={!partial} onChange={() => setPartial(false)} className="h-4 w-4 accent-tegel" />
          Hela beställningen
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="omfang" checked={partial} onChange={() => setPartial(true)} className="h-4 w-4 accent-tegel" />
          Vissa varor
        </label>
      </fieldset>
      {partial && (
        <div>
          <label htmlFor="angra-items" className="mb-1 block text-liten font-semibold">Vilka varor och hur många?</label>
          <textarea id="angra-items" required maxLength={500} rows={3} value={items} onChange={(e) => setItems(e.target.value)} className="falt" />
        </div>
      )}
      <button type="submit" className="knapp w-full lg:w-auto">
        Gå vidare
      </button>
    </form>
  );
}
