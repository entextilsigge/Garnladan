import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedRequest } from "@/lib/adminAuth";
import { getOrderById, saveFraktjaktTrackingNumber } from "@/lib/data/orderStore";
import {
  fetchFraktjaktTrackingNumber,
  isFraktjaktConfigured,
  buildFraktjaktAccessLink,
  FraktjaktError,
} from "@/lib/fraktjakt";
import { logError } from "@/lib/data/errorLogStore";

// Hämtar spårningsnumret för en redan skapad sändning. Bokar och betalar
// ingenting. Saknas numret än (frakten inte köpt) returneras ordern orörd
// tillsammans med länken till sändningen i Fraktjakt.
export async function POST(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!isAuthorizedRequest(request)) {
    return NextResponse.json({ error: "Ej inloggad." }, { status: 401 });
  }
  if (!isFraktjaktConfigured()) {
    return NextResponse.json({ error: "Fraktjakt är inte konfigurerat på servern." }, { status: 400 });
  }

  const order = await getOrderById(params.id);
  if (!order) {
    return NextResponse.json({ error: "Ordern hittades inte." }, { status: 404 });
  }
  if (!order.fraktjaktShipmentId) {
    return NextResponse.json({ error: "Ingen fraktsedel har skapats för den här ordern än." }, { status: 400 });
  }

  const accessLink = order.fraktjaktAccessCode
    ? buildFraktjaktAccessLink(order.fraktjaktShipmentId, order.fraktjaktAccessCode)
    : null;
  if (order.trackingNumber) {
    return NextResponse.json({ order, accessLink });
  }

  let trackingNumber: string | null;
  try {
    trackingNumber = await fetchFraktjaktTrackingNumber(order.fraktjaktShipmentId);
  } catch (err) {
    const message = err instanceof FraktjaktError ? err.message : "Okänt fel vid kontakt med Fraktjakt.";
    await logError(message, `admin/orders/${params.id}/fraktsedel/sparning`);
    return NextResponse.json({ error: message }, { status: 502 });
  }

  if (!trackingNumber) {
    return NextResponse.json({ order, accessLink });
  }
  const updated = await saveFraktjaktTrackingNumber(params.id, order.fraktjaktShipmentId, trackingNumber);
  return NextResponse.json({ order: updated, accessLink });
}
