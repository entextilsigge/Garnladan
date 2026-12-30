"use client";

import { useEffect, useState } from "react";

interface Row {
  id: string;
  createdAt: string;
  orderId: string;
  name: string;
  email: string;
  items: string;
}

export default function WithdrawalsPanel() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/admin/withdrawals")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setRows(data.withdrawals))
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <p className="text-sm text-tegel-dark">
        Kunde inte hämta ångrade köp. Har 0006_angerarenden.sql körts i Supabase? Ärendena mejlas ändå till kontoret.
      </p>
    );
  }
  if (rows === null) return <p className="text-sm text-mull">Hämtar…</p>;
  if (rows.length === 0) return <p className="text-sm text-mull">Inga ångrade köp.</p>;

  return (
    <ul className="divide-y divide-kol/10 rounded-2xl bg-white/70 ring-1 ring-kol/5">
      {rows.map((r) => (
        <li key={r.id} className="px-5 py-4 text-sm text-kol">
          <p className="font-semibold">
            {r.orderId} · {r.name} · {r.email}
          </p>
          <p className="text-mull">{new Date(r.createdAt).toLocaleString("sv-SE")}</p>
          <p className="mt-1 whitespace-pre-wrap">{r.items || "Hela beställningen"}</p>
        </li>
      ))}
    </ul>
  );
}
