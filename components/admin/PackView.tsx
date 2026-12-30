"use client";

import { useState } from "react";
import type { Order } from "@/lib/data/orderStore";
import type { Product } from "@/lib/products";

// Packsidan: en order i taget, äldst först, och bara en stor knapp för nästa
// steg. Inga priser eller inställningar. Allt annat görs i /admin.

const BIG =
  "block w-full rounded-2xl bg-tegel px-6 py-6 text-center text-2xl font-bold text-krita hover:bg-tegel-dark disabled:opacity-60";
const SMALL = "text-lg text-kol underline underline-offset-4";

export default function PackView({
  initialOrders,
  products,
  withdrawnIds,
  fraktjaktConfigured,
}: {
  initialOrders: Order[];
  products: Product[];
  withdrawnIds: string[];
  fraktjaktConfigured: boolean;
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const active = orders.filter((o) => ["paid", "partially_refunded"].includes(o.paymentStatus ?? "paid") && o.status !== "skickad");
  const withdrawn = active.filter((o) => withdrawnIds.includes(o.id));
  const ok = active.filter((o) => !withdrawnIds.includes(o.id));
  const pickups = ok.filter((o) => o.shippingMethod === "ladan" && o.status === "packad");
  // Äldst först. Överhoppade hamnar sist.
  const queue = ok
    .filter((o) => !pickups.includes(o))
    .sort(
      (a, b) =>
        Number(skipped.includes(a.id)) - Number(skipped.includes(b.id)) || a.createdAt.localeCompare(b.createdAt)
    );
  const order = queue[0];

  async function call(url: string, method: string, body?: object): Promise<{ order?: Order; booked?: boolean } | null> {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setMessage(`${data?.error ?? "Något gick fel."} Ring Sigge om det händer igen.`);
        return null;
      }
      const updated: Order | undefined = data?.order;
      if (updated) setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      return data;
    } catch {
      setMessage("Ingen kontakt med sidan. Kolla internet och försök igen.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  const setStatus = (o: Order, status: "packad" | "skickad", question: string) => {
    if (confirm(question)) void call(`/api/admin/orders/${o.id}`, "PATCH", { status });
  };

  async function createLabel(o: Order) {
    const data = await call(`/api/admin/orders/${o.id}/fraktsedel`, "POST", { rebook: false });
    // Redan bokad av någon annan: svaret är gammalt, hämta om sidan.
    if (data && !data.order?.fraktjaktShipmentId) window.location.reload();
    else if (data && !data.booked) setMessage("Frakten är inte klar än. Vänta en minut och tryck på Kolla igen.");
  }

  async function checkLabel(o: Order) {
    const data = await call(`/api/admin/orders/${o.id}/fraktsedel/sparning`, "POST");
    if (data && !data.order?.trackingNumber) {
      setMessage("Inte klar än. Ring Sigge. Betala ingenting själv.");
    }
  }

  function button(o: Order) {
    const big = (label: string, onClick: () => void) => (
      <button type="button" disabled={busy} onClick={onClick} className={BIG}>
        {busy ? "Vänta…" : label}
      </button>
    );
    if (o.shippingMethod === "ladan") {
      return big("Packat, mejla kunden", () =>
        setStatus(o, "packad", "Är allt packat? Kunden får ett mejl nu.")
      );
    }
    if (!o.trackingNumber) {
      if (o.fraktjaktShipmentId) return big("Kolla igen", () => checkLabel(o));
      if (!fraktjaktConfigured) return <p className="text-xl font-bold">Fraktsedel går inte att skapa. Ring Sigge.</p>;
      return big("Packat, skapa fraktsedel", () => createLabel(o));
    }
    return (
      <div className="space-y-4">
        {o.fraktjaktShipmentId && (
          <a href={`/api/admin/orders/${o.id}/fraktsedel`} target="_blank" rel="noreferrer" className={BIG}>
            1. Skriv ut fraktsedeln
          </a>
        )}
        {big(o.fraktjaktShipmentId ? "2. Paketet är lämnat till DHL" : "Paketet är lämnat till DHL", () =>
          setStatus(o, "skickad", "Har du lämnat paketet till DHL? Kunden får ett mejl direkt.")
        )}
      </div>
    );
  }

  function picture(slug: string, colorName: string) {
    const color = products.find((p) => p.slug === slug)?.colorways.find((c) => c.name === colorName);
    // Ingen bild på just den färgen: visa hellre en färgruta än fel nystan.
    return color?.image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={color.image.url} alt={colorName} className="h-28 w-28 shrink-0 border border-sand object-contain" />
    ) : (
      <span className="h-28 w-28 shrink-0 border border-sand" style={{ background: color?.hex ?? "#fff" }} />
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8 text-kol">
      <style>{`footer { display: none }`}</style>

      {withdrawn.length > 0 && (
        <p className="mb-6 border-4 border-tegel p-4 text-xl font-bold">
          Packa inte {withdrawn.map((o) => o.id).join(", ")}. Kunden har ångrat sig. Säg till Sigge.
        </p>
      )}

      {!order ? (
        <div className="space-y-6">
          <p className="text-3xl font-bold">Inget att packa just nu.</p>
          <button type="button" className={BIG} onClick={() => window.location.reload()}>
            Titta efter nya
          </button>
        </div>
      ) : (
        <div>
          <p className="text-lg">{queue.length === 1 ? "1 order kvar" : `${queue.length} ordrar kvar`}</p>
          <h1 className="mt-2 text-4xl font-bold">
            {order.customer.firstName} {order.customer.lastName}
          </h1>
          <p className="mt-1 text-2xl font-semibold">
            {order.shippingMethod === "ladan" ? "Hämtas i Vargön" : "Skickas med DHL"}
          </p>
          <p className="text-lg">{order.id}</p>

          {order.paymentStatus === "partially_refunded" && (
            <p className="mt-4 border-4 border-tegel p-4 text-xl font-bold">
              En del av köpet är återbetald. Fråga Sigge innan du packar.
            </p>
          )}

          <ul className="mt-6 divide-y divide-sand border-y border-sand">
            {order.items.map((item) => (
              <li key={`${item.slug}-${item.colorName}`} className="flex items-center gap-4 py-4">
                {picture(item.slug, item.colorName)}
                <div className="min-w-0 flex-1">
                  <p className="text-xl font-semibold">{item.name}</p>
                  <p className="text-xl">{item.colorName}</p>
                </div>
                <p className="whitespace-nowrap text-4xl font-bold">{item.quantity} st</p>
              </li>
            ))}
          </ul>

          {message && (
            <p className="mt-6 border-4 border-tegel p-4 text-xl font-bold" role="alert">
              {message}
            </p>
          )}

          <div className="mt-6">{button(order)}</div>

          <div className="mt-6 flex justify-between gap-4">
            <a href={`/admin/packlista/${order.id}`} target="_blank" className={SMALL}>
              Skriv ut packsedel
            </a>
            {queue.length > 1 && (
              <button
                type="button"
                className={SMALL}
                onClick={() => {
                  setMessage(null);
                  setSkipped((s) => [...s.filter((id) => id !== order.id), order.id]);
                }}
              >
                Ta nästa order
              </button>
            )}
          </div>
        </div>
      )}

      {pickups.length > 0 && (
        <div className="mt-12 border-t-4 border-kol pt-4">
          <h2 className="text-2xl font-bold">Väntar på att hämtas</h2>
          <ul>
            {pickups.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-4 border-b border-sand py-4">
                <p className="text-xl">
                  {o.customer.firstName} {o.customer.lastName}
                  <br />
                  <span className="text-base">{o.id}</span>
                </p>
                <button
                  type="button"
                  disabled={busy}
                  className="rounded-2xl border-2 border-kol px-4 py-3 text-lg font-bold"
                  onClick={() => setStatus(o, "skickad", `Har ${o.customer.firstName} hämtat paketet?`)}
                >
                  Hämtat
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
