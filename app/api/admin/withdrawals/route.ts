import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedRequest } from "@/lib/adminAuth";
import { getWithdrawals } from "@/lib/data/withdrawalStore";

export async function GET(request: NextRequest) {
  if (!isAuthorizedRequest(request)) {
    return NextResponse.json({ error: "Ej inloggad." }, { status: 401 });
  }
  try {
    return NextResponse.json({ withdrawals: await getWithdrawals() });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Okänt fel." }, { status: 500 });
  }
}
