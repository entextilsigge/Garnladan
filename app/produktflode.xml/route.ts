import { getAllProducts } from "@/lib/data/productStore";
import { getShippingSettings } from "@/lib/data/settingsStore";
import { calculateShippingCost } from "@/lib/checkout";
import { photoForColor } from "@/lib/photo-colors";
import { SITE_URL } from "@/lib/seo";

// Produktflöde för Google Merchant Center (gratislistningar): en rad per färg.
export const dynamic = "force-dynamic";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const absolute = (url: string) => (url.startsWith("http") ? url : `${SITE_URL}${url}`);

export async function GET() {
  const [products, settings] = await Promise.all([getAllProducts(), getShippingSettings()]);

  const items = products.flatMap((p) =>
    p.colorways.flatMap((c) => {
      const image = photoForColor(p, c.name) ?? c.image;
      // Google kräver bild, och den ska visa rätt färg. Färger utan egen bild hoppas över.
      if (!image) return [];
      const shipping = calculateShippingCost(p.price, "ombud", settings);
      const fields: [string, string][] = [
        ["g:id", `${p.id}-${c.name}`.slice(0, 50)],
        ["g:item_group_id", p.id.slice(0, 50)],
        ["title", `${p.name} ${c.name}, garn ${p.grams} g`],
        ["description", `${p.tagline}. ${p.composition}, ${p.meterage} m / ${p.grams} g, rek. sticka ${p.needleSize}.`],
        ["link", `${SITE_URL}/produkt/${p.slug}?farg=${encodeURIComponent(c.name)}`],
        ["g:image_link", absolute(image.url)],
        ["g:price", `${p.price.toFixed(2)} SEK`],
        ["g:availability", c.stock > 0 ? "in_stock" : "out_of_stock"],
        ["g:condition", "new"],
        ["g:brand", p.name.split(" ")[0]],
        ["g:identifier_exists", "no"],
        ["g:color", c.name.replace(/\s*\(.*\)$/, "")],
      ];
      const xml = fields.map(([k, v]) => `<${k}>${esc(v)}</${k}>`).join("");
      return [
        `<item>${xml}<g:shipping><g:country>SE</g:country><g:price>${shipping.toFixed(2)} SEK</g:price></g:shipping></item>`,
      ];
    })
  );

  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Garnladan</title><link>${SITE_URL}</link><description>Garn från Garnladan</description>${items.join("")}</channel></rss>`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
