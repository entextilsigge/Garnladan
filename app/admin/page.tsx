import type { Metadata } from "next";
import { cookies } from "next/headers";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { ADMIN_COOKIE_NAME, isValidSessionToken } from "@/lib/adminAuth";
import { getAllProductsWithCost } from "@/lib/data/productStore";
import { getAllOrders } from "@/lib/data/orderStore";
import { getShippingSettings } from "@/lib/data/settingsStore";
import { isFraktjaktConfigured } from "@/lib/fraktjakt";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = isValidSessionToken((await cookies()).get(ADMIN_COOKIE_NAME)?.value);

  if (!authed) {
    return <AdminLoginForm />;
  }

  const [products, orders, settings] = await Promise.all([
    getAllProductsWithCost(),
    getAllOrders(),
    getShippingSettings(),
  ]);

  return (
    <AdminDashboard
      initialProducts={products}
      initialOrders={orders}
      initialSettings={settings}
      fraktjaktConfigured={isFraktjaktConfigured()}
    />
  );
}
