import type { Metadata } from "next";
import { cookies } from "next/headers";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import PackView from "@/components/admin/PackView";
import { ADMIN_COOKIE_NAME, isValidSessionToken } from "@/lib/adminAuth";
import { getAllOrders } from "@/lib/data/orderStore";
import { getAllProducts } from "@/lib/data/productStore";
import { getWithdrawals } from "@/lib/data/withdrawalStore";
import { isFraktjaktConfigured } from "@/lib/fraktjakt";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Packa",
  robots: { index: false, follow: false },
};

export default async function PackaPage() {
  const authed = isValidSessionToken((await cookies()).get(ADMIN_COOKIE_NAME)?.value);
  if (!authed) return <AdminLoginForm />;

  // Går ångerlistan inte att läsa ska sidan stanna, inte visa ångrade ordrar att packa.
  const [orders, products, withdrawals] = await Promise.all([getAllOrders(), getAllProducts(), getWithdrawals()]);

  return (
    <PackView
      initialOrders={orders}
      products={products}
      withdrawnIds={withdrawals.map((w) => w.orderId.trim().toUpperCase())}
      fraktjaktConfigured={isFraktjaktConfigured()}
    />
  );
}
