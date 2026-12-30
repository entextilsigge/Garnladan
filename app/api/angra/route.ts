import { NextRequest, NextResponse } from "next/server";
import { addWithdrawal } from "@/lib/data/withdrawalStore";
import { logError } from "@/lib/data/errorLogStore";
import { sendWithdrawalNoticeEmail, sendWithdrawalReceiptEmail } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { EMAIL_RE } from "@/lib/validation";

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: NextRequest) {
  if (!checkRateLimit(`angra:${getClientIp(request)}`, 5, 60_000)) {
    return NextResponse.json({ error: "För många försök. Vänta en minut och försök igen." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const withdrawal = {
    orderId: text(body?.orderId, 40),
    name: text(body?.name, 100),
    email: text(body?.email, 254),
    items: text(body?.items, 500),
    createdAt: new Date().toISOString(),
  };

  if (!withdrawal.name || !withdrawal.orderId || !EMAIL_RE.test(withdrawal.email)) {
    return NextResponse.json({ error: "Fyll i namn, ordernummer och e-postadress." }, { status: 400 });
  }

  // Ordern slås medvetet inte upp: en ånger ska alltid gå att lämna, och
  // svaret ska inte avslöja vilka ordernummer som finns.
  let saved = false;
  try {
    await addWithdrawal(withdrawal);
    saved = true;
  } catch (err) {
    await logError(err instanceof Error ? err.message : String(err), "angra");
  }
  const noticeSent = await sendWithdrawalNoticeEmail(withdrawal);

  // Kommer ärendet varken in i admin eller till kontoret får kunden inte tro att det är klart.
  if (!saved && !noticeSent) {
    return NextResponse.json(
      { error: "Vi kunde inte ta emot ångern just nu. Mejla kontoret@entextil.se i stället." },
      { status: 500 }
    );
  }

  const receiptSent = await sendWithdrawalReceiptEmail(withdrawal);
  return NextResponse.json({ ok: true, createdAt: withdrawal.createdAt, receiptSent });
}
