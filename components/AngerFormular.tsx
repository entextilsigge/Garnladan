"use client";

// Ifyllbar ångerblankett, byggd efter Konsumentverkets standardformulär för
// utövande av ångerrätt (se t.ex. konsumentverket.se) — men inbyggd som en
// egen sida istället för en länk till en tredjepartssida som kan flytta
// eller brytas. Skickas inte till någon server: kunden skriver ut den
// (eller sparar som PDF via webbläsarens utskriftsfunktion) eller mejlar
// den ifyllda texten direkt till oss.

import { useState } from "react";
import { COMPANY_INFO, formatReturAddress } from "@/lib/company-info";

const EMPTY = {
  orderId: "",
  orderedDate: "",
  receivedDate: "",
  name: "",
  address: "",
  email: "",
  date: "",
};

export default function AngerFormular() {
  const [fields, setFields] = useState(EMPTY);

  function update<K extends keyof typeof EMPTY>(key: K, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function mailtoBody(): string {
    return encodeURIComponent(
      `Till ${formatReturAddress()} (${COMPANY_INFO.email})\n\n` +
        `Jag/vi meddelar härmed att jag/vi frånträder mitt/vårt köpeavtal av följande varor:\n` +
        `Ordernummer: ${fields.orderId || "(fyll i)"}\n\n` +
        `Beställdes den: ${fields.orderedDate || "(fyll i)"}\n` +
        `Mottogs den: ${fields.receivedDate || "(fyll i)"}\n\n` +
        `Konsumentens namn: ${fields.name || "(fyll i)"}\n` +
        `Konsumentens adress: ${fields.address || "(fyll i)"}\n` +
        `Konsumentens e-post: ${fields.email || "(fyll i)"}\n\n` +
        `Datum: ${fields.date || "(fyll i)"}`
    );
  }

  const inputClass = "falt print:border";

  return (
    <div
      data-print-form
      className="mt-4 border-2 border-kol p-4 lg:p-8 print:border-0 print:p-0"
    >
      <p className="text-bas font-bold">
        Ångerblankett
      </p>
      <p className="mt-2 text-bas">
        Fyll i och skicka detta formulär endast om du vill frånträda avtalet.
      </p>

      <div className="mt-4 space-y-4 text-bas">
        <p>
          <strong>Till:</strong> {formatReturAddress()}, {COMPANY_INFO.email}
        </p>
        <p>
          Jag/vi meddelar härmed att jag/vi frånträder mitt/vårt köpeavtal
          av följande varor:
        </p>

        <div>
          <label htmlFor="orderId" className="mb-1 block text-liten font-semibold">
            Ordernummer
          </label>
          <input
            id="orderId"
            value={fields.orderId}
            onChange={(e) => update("orderId", e.target.value)}
            placeholder="GL-123456"
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="orderedDate" className="mb-1 block text-liten font-semibold">
              Beställdes den
            </label>
            <input
              id="orderedDate"
              type="date"
              value={fields.orderedDate}
              onChange={(e) => update("orderedDate", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="receivedDate" className="mb-1 block text-liten font-semibold">
              Mottogs den
            </label>
            <input
              id="receivedDate"
              type="date"
              value={fields.receivedDate}
              onChange={(e) => update("receivedDate", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="name" className="mb-1 block text-liten font-semibold">
            Konsumentens namn
          </label>
          <input
            id="name"
            value={fields.name}
            onChange={(e) => update("name", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="address" className="mb-1 block text-liten font-semibold">
            Konsumentens adress
          </label>
          <input
            id="address"
            value={fields.address}
            onChange={(e) => update("address", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1 block text-liten font-semibold">
            Konsumentens e-post
          </label>
          <input
            id="email"
            type="email"
            value={fields.email}
            onChange={(e) => update("email", e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="date" className="mb-1 block text-liten font-semibold">
              Datum
            </label>
            <input
              id="date"
              type="date"
              value={fields.date}
              onChange={(e) => update("date", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col justify-end">
            <p className="mb-1 text-liten font-semibold">Underskrift</p>
            <div className="h-12 border-b-2 border-kol" />
          </div>
        </div>
      </div>

      <div data-print-hide className="mt-6 flex flex-col items-center gap-4 lg:flex-row">
        <button
          type="button"
          onClick={() => window.print()}
          className="knapp w-full lg:w-auto"
        >
          Skriv ut / spara som PDF
        </button>
        <a
          href={`mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent(
            `Ångerrätt — order ${fields.orderId || ""}`
          )}&body=${mailtoBody()}`}
          className="lank py-2 text-bas"
        >
          Skicka ifylld blankett via e-post
        </a>
      </div>
    </div>
  );
}
