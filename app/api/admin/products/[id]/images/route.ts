import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedRequest } from "@/lib/adminAuth";
import { uploadImage } from "@/lib/admin-upload";
import { addProductImage, getProductById, reorderProductImages } from "@/lib/data/productStore";

// ---------------------------------------------------------------------------
// Produktbilder — lagras i Vercel Blob (inte lokal disk, se productStore.ts
// för varför). Kräver miljövariabeln BLOB_READ_WRITE_TOKEN (sätts automatiskt
// när ett Blob-store kopplas till projektet i Vercel Dashboard, se
// README.md "Produktbilder / Vercel Blob" för exakta steg).
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!isAuthorizedRequest(request)) {
    return NextResponse.json({ error: "Ej inloggad." }, { status: 401 });
  }

  const product = await getProductById(params.id);
  if (!product) {
    return NextResponse.json({ error: "Produkten hittades inte." }, { status: 404 });
  }

  const form = await request.formData().catch(() => null);
  const upload = await uploadImage(form?.get("file"), `products/${params.id}`);
  if (!upload.ok) return NextResponse.json({ error: upload.error }, { status: upload.status });

  const updated = await addProductImage(params.id, upload.image);
  if (!updated) {
    return NextResponse.json({ error: "Produkten hittades inte." }, { status: 404 });
  }

  return NextResponse.json({ product: updated }, { status: 201 });
}

export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!isAuthorizedRequest(request)) {
    return NextResponse.json({ error: "Ej inloggad." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || !Array.isArray(body.order) || !body.order.every((v: unknown) => typeof v === "string")) {
    return NextResponse.json({ error: "Ogiltig ordning." }, { status: 400 });
  }

  const updated = await reorderProductImages(params.id, body.order);
  if (!updated) {
    return NextResponse.json({ error: "Kunde inte ändra bildordningen." }, { status: 400 });
  }

  return NextResponse.json({ product: updated });
}
