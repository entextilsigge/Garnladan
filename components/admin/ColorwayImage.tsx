"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { ProductImage } from "@/lib/products";

/**
 * Bilden på en färg i produktformuläret. Klick på rutan laddar upp eller byter.
 * Sparas direkt, oberoende av knappen "Spara produkt".
 */
export default function ColorwayImage({
  productId,
  savedName,
  image,
  onChange,
}: {
  productId?: string;
  /** Färgens namn i databasen. Saknas för färger som inte är sparade än. */
  savedName?: string;
  image?: ProductImage;
  onChange: (image: ProductImage | undefined) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!productId || !savedName) {
    return <p className="text-xs text-mull">Spara produkten först, sedan kan du lägga till en bild.</p>;
  }

  async function send(init: RequestInit): Promise<{ image?: ProductImage } | null> {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${productId}/colorways/image`, init);
      const data = await res.json().catch(() => null);
      if (res.ok) return data ?? {};
      setError(data?.error ?? "Bilden kunde inte sparas. Försök igen.");
    } catch {
      setError("Bilden kunde inte sparas. Försök igen.");
    } finally {
      setBusy(false);
    }
    return null;
  }

  async function upload(file: File) {
    const body = new FormData();
    body.append("colorName", savedName!);
    body.append("file", file);
    const data = await send({ method: "POST", body });
    if (data?.image) onChange(data.image);
  }

  async function remove() {
    if (!confirm(`Ta bort bilden på ${savedName}? Den raderas permanent.`)) return;
    const data = await send({
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ colorName: savedName }),
    });
    if (data) onChange(undefined);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
          e.target.value = "";
        }}
      />
      {image && (
        <span className="relative block h-14 w-14 shrink-0 border border-sand bg-white">
          <Image src={image.url} alt={`Bild på ${savedName}`} fill sizes="112px" className="object-contain" />
        </span>
      )}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="font-medium text-tegel hover:underline disabled:opacity-50"
      >
        {busy ? "Sparar…" : image ? "Byt bild" : "Lägg till bild"}
      </button>
      {image && !busy && (
        <button type="button" onClick={remove} className="font-medium text-tegel hover:underline">
          Ta bort bild
        </button>
      )}
      {error && (
        <span role="alert" className="font-medium text-tegel-dark">
          {error}
        </span>
      )}
    </div>
  );
}
