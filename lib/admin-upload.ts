import { del, put } from "@vercel/blob";
import type { ProductImage } from "@/lib/products";

// Delad uppladdning till Vercel Blob för produktbilder och färgbilder.

export const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export type UploadResult = { ok: true; image: ProductImage } | { ok: false; error: string; status: number };

export async function uploadImage(file: unknown, folder: string): Promise<UploadResult> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return {
      ok: false,
      status: 500,
      error: "Bildlagringen är inte påslagen (BLOB_READ_WRITE_TOKEN saknas i Vercel).",
    };
  }
  if (!(file instanceof File)) return { ok: false, status: 400, error: "Ingen fil skickades med." };
  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    return { ok: false, status: 400, error: "Filformatet stöds inte. Ladda upp PNG, JPG eller WebP." };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, status: 400, error: "Filen är för stor. Max 8 MB per bild." };
  }
  const id = `img_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const blob = await put(`${folder}/${id}.${extension}`, file, { access: "public" });
  return { ok: true, image: { id, url: blob.url, pathname: blob.pathname } };
}

/** Raderar filen. Misslyckas det ligger bara en oanvänd fil kvar, så det får inte stoppa ändringen. */
export async function deleteImageFile(image: ProductImage): Promise<void> {
  try {
    await del(image.url);
  } catch (err) {
    console.warn(`[bilder] Kunde inte radera ${image.pathname} från Blob:`, err);
  }
}
