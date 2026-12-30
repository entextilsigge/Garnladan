"use client";

import Image from "next/image";
import { useState } from "react";
import FotoSaknas from "@/components/FotoSaknas";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { colorOfPhoto, photoForColor } from "@/lib/photo-colors";
import { WEIGHT_LABELS, type Product, type ProductImage } from "@/lib/products";
import { useSettings } from "@/lib/settings";

export default function ProductDetail({
  product,
  initialColor,
}: {
  product: Product;
  /** Färg från länken (?farg=), t.ex. från Googles produktlistning. */
  initialColor?: string;
}) {
  const { addItem } = useCart();
  const settings = useSettings();
  const images = product.images ?? [];

  // Börja med färgen på första fotot, annars första färgen i lager.
  const linked = product.colorways.find((c) => c.name === initialColor);
  const [selectedColor, setSelectedColor] = useState(() => {
    if (linked) return linked;
    const shown = images[0] && colorOfPhoto(product, images[0]);
    return (
      product.colorways.find((c) => c.name === shown && c.stock > 0) ??
      product.colorways.find((c) => c.stock > 0) ??
      product.colorways[0]
    );
  });
  // Stora bilden: ett foto ur galleriet eller den valda färgens egen bild.
  const [image, setImage] = useState<ProductImage | undefined>(
    (linked && photoForColor(product, linked.name)) || (linked?.image ?? images[0] ?? selectedColor.image)
  );
  const [quantity, setQuantity] = useState(1);

  const isSoldOut = selectedColor.stock <= 0;
  const imageColor = image && colorOfPhoto(product, image);

  // Flerfärgat garn visas med en bit av fotot i stället för en medelfärg,
  // men bara när alla färger har foto så att proverna ser likadana ut.
  const photoSwatches =
    product.categories.includes("randigt") &&
    product.colorways.every((c) => photoForColor(product, c.name));

  function selectColor(name: string) {
    const color = product.colorways.find((c) => c.name === name);
    if (!color) return;
    setSelectedColor(color);
    setQuantity((q) => Math.min(q, Math.max(color.stock, 1)));
  }

  function chooseColor(name: string) {
    selectColor(name);
    const photo = photoForColor(product, name);
    if (photo) setImage(photo);
  }

  function chooseImage(img: ProductImage) {
    setImage(img);
    const name = colorOfPhoto(product, img);
    if (name) selectColor(name);
  }

  const isShown = (img: ProductImage) =>
    img.id === image?.id || (imageColor !== undefined && colorOfPhoto(product, img) === imageColor);

  const specs: [string, string][] = (
    [
      ["Material", product.composition],
      ["Vikt", `${product.grams} g`],
      ["Löpmeter", `${product.meterage} m`],
      ["Stickor", product.needleSize],
      ["Garntjocklek", WEIGHT_LABELS[product.weightClass]],
      ["Stickfasthet", product.gauge],
      ["Tvättråd", product.care],
    ] as [string, string][]
  ).filter(([, value]) => value);

  return (
    <div className="mt-4 lg:mt-8 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-16">
      {/* --------------------------------------------- Namn och pris -- */}
      <div className="lg:col-start-2">
        <h1 className="rubrik">{product.name}</h1>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="rubrik tabular-nums text-tegel">{formatPrice(product.price)}</span>
          <span className="text-liten text-mull">per nystan ({product.grams} g), inkl. moms</span>
        </p>
      </div>

      {/* ------------------------------------------------------ Bilder -- */}
      <div className="mt-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0">
        <div className="relative aspect-square border border-sand bg-white">
          {image ? (
            <Image
              src={image.url}
              alt={imageColor ? `${product.name}, ${imageColor}` : product.name}
              fill
              sizes="(min-width: 1024px) 576px, 100vw"
              priority
              className="object-contain"
            />
          ) : product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain" />
          ) : (
            <FotoSaknas />
          )}
          {/* Ligger ovanpå bilden så att inget hoppar när man byter färg. */}
          {imageColor && imageColor !== selectedColor.name && (
            <p className="absolute inset-x-0 bottom-0 border-t border-sand bg-linne px-4 py-2 text-center text-liten">
              Bilden visar {imageColor}. Foto på {selectedColor.name} saknas.
            </p>
          )}
        </div>
        {images.length > 1 && (
          <ul className="mt-2 grid grid-cols-5 gap-2 lg:mt-4 lg:gap-4">
            {images.map((img, i) => (
              <li key={img.id}>
                <button
                  type="button"
                  onClick={() => chooseImage(img)}
                  aria-label={`Visa ${colorOfPhoto(product, img) ?? `bild ${i + 1}`}`}
                  aria-pressed={isShown(img)}
                  className={`relative block aspect-square w-full border-2 bg-white transition-colors duration-150 ${
                    isShown(img) ? "border-kol" : "border-sand hover:border-mull"
                  }`}
                >
                  <Image src={img.url} alt="" fill sizes="104px" className="object-contain" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* --------------------------------------------------------- Köp -- */}
      <div className="mt-8 lg:col-start-2 lg:mt-6">
        <fieldset>
          <legend className="text-bas">
            <span className="font-semibold">Färg:</span> {selectedColor.name}
          </legend>
          <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-2">
            {product.colorways.map((c) => {
              const selected = c.name === selectedColor.name;
              const soldOut = c.stock <= 0;
              const photo = photoSwatches && photoForColor(product, c.name);
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => chooseColor(c.name)}
                  title={soldOut ? `${c.name}, slut i lager` : c.name}
                  aria-label={soldOut ? `${c.name}, slut i lager` : c.name}
                  aria-pressed={selected}
                  className={`group aspect-square ${selected ? "border-2 border-kol p-1" : ""}`}
                >
                  <span
                    className="relative block h-full w-full overflow-hidden border border-kol/20 transition-colors duration-150 group-hover:border-kol"
                    style={{ backgroundColor: c.hex }}
                  >
                    {photo && (
                      <Image
                        src={photo.url}
                        alt=""
                        fill
                        sizes="160px"
                        className="origin-[50%_18%] scale-[5] object-contain"
                      />
                    )}
                    {soldOut && (
                      <svg viewBox="0 0 32 32" className="absolute inset-0 h-full w-full" aria-hidden>
                        <path d="M0 32 32 0" stroke="#fff" strokeWidth="5" />
                        <path d="M0 32 32 0" stroke="#232120" strokeWidth="2" />
                      </svg>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <p className="mt-4 text-bas" role="status">
          {isSoldOut ? (
            <span className="font-semibold text-tegel">Slut i lager. Välj en annan färg.</span>
          ) : (
            <>
              <span className="font-semibold">I lager:</span> {selectedColor.stock} nystan.
            </>
          )}
        </p>

        <div className="mt-4 flex gap-4">
          <div className="flex h-12 shrink-0 items-center border-2 border-kol">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={isSoldOut || quantity <= 1}
              className="h-full w-10 text-bas hover:bg-linne disabled:text-sand"
              aria-label="Minska antal"
            >
              −
            </button>
            <span className="w-8 text-center text-bas font-semibold tabular-nums" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(q + 1, selectedColor.stock))}
              disabled={isSoldOut || quantity >= selectedColor.stock}
              className="h-full w-10 text-bas hover:bg-linne disabled:text-sand"
              aria-label="Öka antal"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={() => addItem(product.slug, selectedColor.name, quantity)}
            disabled={isSoldOut}
            className="knapp flex-1 px-4"
          >
            {isSoldOut ? "Slut i lager" : "Lägg i varukorgen"}
          </button>
        </div>

        <dl className="mt-6 border-t border-sand text-liten">
          <div className="flex justify-between gap-4 border-b border-sand py-2">
            <dt>
              Frakt till DHL-ombud
              {settings.freeShippingEnabled && `, fri över ${formatPrice(settings.freeShippingThreshold)}`}
            </dt>
            <dd className="font-semibold tabular-nums">{formatPrice(settings.ombudPrice)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-sand py-2">
            <dt>Hämta själv i Vargön</dt>
            <dd className="font-semibold tabular-nums">{formatPrice(0)}</dd>
          </div>
        </dl>

      </div>

      {/* --------------------------------------- Beskrivning och fakta -- */}
      <div className="mt-8 lg:col-span-2 lg:mt-16 lg:grid lg:grid-cols-2 lg:gap-x-16">
        <div>
          <h2 className="text-bas font-semibold">Om garnet</h2>
          <p className="mt-2 text-bas">{product.description}</p>
        </div>
        <dl className="mt-8 border-t border-sand text-liten lg:mt-0">
          {specs.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[1fr_2fr] gap-4 border-b border-sand py-2">
              <dt className="text-mull">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
