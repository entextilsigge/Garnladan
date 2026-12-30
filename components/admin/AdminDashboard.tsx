"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProductsPanel from "@/components/admin/ProductsPanel";
import OrdersPanel from "@/components/admin/OrdersPanel";
import AnalyticsPanel from "@/components/admin/analytics/AnalyticsPanel";
import SettingsPanel from "@/components/admin/SettingsPanel";
import ErrorLogPanel from "@/components/admin/ErrorLogPanel";
import WithdrawalsPanel from "@/components/admin/WithdrawalsPanel";
import type { Product } from "@/lib/products";
import type { Order } from "@/lib/data/orderStore";
import type { ShippingSettings } from "@/lib/checkout";

type Tab = "produkter" | "bestallningar" | "statistik" | "installningar" | "angrade" | "felloggen";

export default function AdminDashboard({
  initialProducts,
  initialOrders,
  initialSettings,
  fraktjaktConfigured,
}: {
  initialProducts: Product[];
  initialOrders: Order[];
  initialSettings: ShippingSettings;
  fraktjaktConfigured: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("produkter");
  const [loggingOut, setLoggingOut] = useState(false);

  // Saldovarning för Fraktjakt (tillägg till uppdrag 15) — hämtas en gång
  // vid inladdning av admin (inte per flik-byte), se
  // lib/data/fraktjaktBalanceStore.ts för varför det här är en egen
  // uppskattning istället för ett riktigt saldoanrop.
  const [balanceWarning, setBalanceWarning] = useState<{ estimatedBalance: number; threshold: number } | null>(
    null
  );
  useEffect(() => {
    if (!fraktjaktConfigured) return;
    let cancelled = false;
    fetch("/api/admin/fraktjakt-balance")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setBalanceWarning(
          data.lowBalance ? { estimatedBalance: data.estimatedBalance, threshold: data.threshold } : null
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [fraktjaktConfigured]);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-tegel">
            Adminpanel
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-kol">Garnladan Admin</h1>
        </div>
        <a
          href="/admin/packa"
          className="ml-auto rounded-full bg-tegel px-5 py-2.5 text-sm font-semibold text-krita hover:bg-tegel-dark"
        >
          Packa
        </a>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="rounded-full border border-kol/15 px-5 py-2.5 text-sm font-medium text-kol transition-colors hover:bg-linne disabled:opacity-60"
        >
          {loggingOut ? "Loggar ut…" : "Logga ut"}
        </button>
      </div>

      {balanceWarning && (
        <div className="mt-6 rounded-2xl bg-tegel/10 px-5 py-4 text-sm font-medium text-tegel-dark">
          Fraktjakt-saldo lågt (uppskattat {Math.round(balanceWarning.estimatedBalance)} kr) — fyll
          på för att undvika stopp vid packning.
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => setTab("produkter")}
          className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
            tab === "produkter" ? "bg-kol text-krita" : "bg-linne text-mull hover:text-kol"
          }`}
        >
          Produkter
        </button>
        <button
          onClick={() => setTab("bestallningar")}
          className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
            tab === "bestallningar" ? "bg-kol text-krita" : "bg-linne text-mull hover:text-kol"
          }`}
        >
          Beställningar
        </button>
        <button
          onClick={() => setTab("statistik")}
          className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
            tab === "statistik" ? "bg-kol text-krita" : "bg-linne text-mull hover:text-kol"
          }`}
        >
          Statistik
        </button>
        <button
          onClick={() => setTab("installningar")}
          className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
            tab === "installningar" ? "bg-kol text-krita" : "bg-linne text-mull hover:text-kol"
          }`}
        >
          Inställningar
        </button>
        <button
          onClick={() => setTab("angrade")}
          className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
            tab === "angrade" ? "bg-kol text-krita" : "bg-linne text-mull hover:text-kol"
          }`}
        >
          Ångrade köp
        </button>
        <button
          onClick={() => setTab("felloggen")}
          className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
            tab === "felloggen" ? "bg-kol text-krita" : "bg-linne text-mull hover:text-kol"
          }`}
        >
          Felloggen
        </button>
      </div>

      <div className="mt-6">
        {tab === "produkter" && <ProductsPanel initialProducts={initialProducts} />}
        {tab === "bestallningar" && (
          <OrdersPanel
            initialOrders={initialOrders}
            settings={initialSettings}
            fraktjaktConfigured={fraktjaktConfigured}
          />
        )}
        {tab === "statistik" && <AnalyticsPanel />}
        {tab === "installningar" && (
          <SettingsPanel initialSettings={initialSettings} fraktjaktConfigured={fraktjaktConfigured} />
        )}
        {tab === "angrade" && <WithdrawalsPanel />}
        {tab === "felloggen" && <ErrorLogPanel />}
      </div>
    </div>
  );
}
