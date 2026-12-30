import { getSupabaseServiceClient, throwIfSupabaseError } from "@/lib/supabase";

// Ångrade köp (tabellen withdrawals, supabase/migrations/0006_angerarenden.sql).

export interface Withdrawal {
  orderId: string;
  name: string;
  email: string;
  /** Tomt = hela beställningen. */
  items: string;
  createdAt: string;
}

export async function addWithdrawal(w: Withdrawal): Promise<void> {
  const { error } = await getSupabaseServiceClient().from("withdrawals").insert({
    created_at: w.createdAt,
    order_id: w.orderId,
    name: w.name,
    email: w.email,
    items: w.items,
  });
  throwIfSupabaseError(error);
}

export async function getWithdrawals(): Promise<(Withdrawal & { id: string })[]> {
  const { data, error } = await getSupabaseServiceClient()
    .from("withdrawals")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  throwIfSupabaseError(error);
  return (data ?? []).map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    orderId: r.order_id,
    name: r.name,
    email: r.email,
    items: r.items,
  }));
}
