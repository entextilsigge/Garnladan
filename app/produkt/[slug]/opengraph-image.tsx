import { ImageResponse } from "next/og";
import { getProductBySlug } from "@/lib/data/productStore";
import { formatPrice } from "@/lib/format";
import { getPrimaryImageUrl } from "@/lib/products";
import { SITE_URL } from "@/lib/seo";

// Bilden som syns när någon delar en produktlänk: fotot på vitt till vänster,
// namn och pris på rött till höger. Utan foto används garnets första färg.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  const imageUrl = product && getPrimaryImageUrl(product);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#7C2A22", color: "#fff" }}>
        {product && (
          <div
            style={{ display: "flex", width: 630, height: 630, background: imageUrl ? "#fff" : product.colorways[0]?.hex }}
          >
            {/* ImageResponse behöver en fullständig adress, även för våra egna filer. */}
            {imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={new URL(imageUrl, SITE_URL).href} alt="" width={630} height={630} style={{ objectFit: "contain" }} />
            )}
          </div>
        )}
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center", padding: 56 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>{product?.name ?? "Garnladan"}</div>
          {product && <div style={{ fontSize: 48, marginTop: 16 }}>{formatPrice(product.price)}</div>}
          <div style={{ fontSize: 28, marginTop: 48 }}>garnladan.se</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
