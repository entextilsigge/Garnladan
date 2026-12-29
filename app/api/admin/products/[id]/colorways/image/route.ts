import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedRequest } from "@/lib/adminAuth";
import { deleteImageFile, uploadImage } from "@/lib/admin-upload";
import { getProductById, setColorwayImage } from "@/lib/data/productStore";

// Bilden på en enskild färg. Färgen pekas ut med sitt namn, som är unikt per
// produkt (variantens id byts varje gång produkten sparas).

type Props = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, props: Props) {
  const { id } = await props.params;
  if (!isAuthorizedRequest(request)) return NextResponse.json({ error: "Ej inloggad." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const colorName = form?.get("colorName");
  const product = await getProductById(id);
  if (typeof colorName !== "string" || !product?.colorways.some((c) => c.name === colorName)) {
    return NextResponse.json({ error: "Färgen hittades inte. Spara produkten och försök igen." }, { status: 404 });
  }

  const upload = await uploadImage(form?.get("file"), `products/${id}/farger`);
  if (!upload.ok) return NextResponse.json({ error: upload.error }, { status: upload.status });

  const result = await setColorwayImage(id, colorName, upload.image);
  if (!result) {
    await deleteImageFile(upload.image);
    return NextResponse.json({ error: "Färgen hittades inte. Spara produkten och försök igen." }, { status: 404 });
  }
  if (result.previous) await deleteImageFile(result.previous);
  return NextResponse.json({ image: upload.image }, { status: 201 });
}

export async function DELETE(request: NextRequest, props: Props) {
  const { id } = await props.params;
  if (!isAuthorizedRequest(request)) return NextResponse.json({ error: "Ej inloggad." }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (typeof body?.colorName !== "string") {
    return NextResponse.json({ error: "Färg saknas." }, { status: 400 });
  }
  const result = await setColorwayImage(id, body.colorName, null);
  if (!result) return NextResponse.json({ error: "Färgen hittades inte." }, { status: 404 });
  if (result.previous) await deleteImageFile(result.previous);
  return NextResponse.json({ ok: true });
}
