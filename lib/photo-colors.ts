import type { Product, ProductImage } from "@/lib/products";

// Vilken färg varje leverantörsfoto visar (färgkoden inom parentes i färgnamnet).
// Används på produktsidan så att bilden byter när kunden väljer färg.
const PHOTO_COLOR_CODE: Record<string, string> = {
  "img_kamgarn_papatya-angora_1": "4420",
  "img_kamgarn_papatya-angora_2": "9270",
  "img_kamgarn_papatya-batik-chunky_1": "103",
  "img_kamgarn_papatya-batik-chunky_2": "104",
  "img_kamgarn_papatya-batik-chunky_3": "110",
  "img_kamgarn_papatya-batik-chunky_4": "116",
  "img_kamgarn_papatya-bamboo-dk_1": "3090",
  "img_kamgarn_papatya-bamboo-dk_2": "5025",
  "img_kamgarn_papatya-bamboo-dk_3": "6060",
  "img_kamgarn_papatya-bloom_1": "01",
  "img_kamgarn_papatya-bloom_2": "06",
  "img_kamgarn_papatya-bloom_3": "09",
  "img_kamgarn_papatya-bloom_4": "10",
  "img_kamgarn_papatya-batik-cotton-blend_1": "1002",
  "img_kamgarn_papatya-batik-cotton-blend_2": "1007",
  "img_kamgarn_papatya-batik-cotton-blend_3": "1008",
  "img_kamgarn_papatya-batik-cotton-blend_4": "1009",
  "img_kamgarn_papatya-love_1": "3080",
  "img_kamgarn_papatya-love_2": "1000",
  "img_kamgarn_papatya-love_3": "1930",
  "img_kamgarn_papatya-love_4": "4410",
  "img_kamgarn_papatya-love_5": "5680",
  "img_kamgarn_papatya-supreme-cotton_1": "5280",
  "img_kamgarn_papatya-supreme-cotton_2": "2000",
  "img_kamgarn_papatya-supreme-cotton_3": "1200",
  "img_kamgarn_papatya-supreme-cotton_4": "3070",
  "img_kamgarn_papatya-supreme-cotton_5": "4550",
  "img_kamgarn_papatya-batik_1": "554-34",
  "img_kamgarn_papatya-batik_2": "554-50",
  "img_kamgarn_papatya-batik_3": "554-36",
  "img_kamgarn_papatya-batik_4": "554-49",
  "img_kamgarn_papatya-batik_5": "554-46",
  "img_kamgarn_papatya-cuddly-chenille_1": "7020",
  "img_kamgarn_papatya-cuddly-chenille_2": "1000",
  "img_kamgarn_papatya-cuddly-chenille_3": "9160",
  "img_kamgarn_papatya-cuddly-chenille_4": "9610",
  "img_kamgarn_papatya-cuddly-chenille_5": "2000",
  "img_kamgarn_papatya-tweed-chunky_1": "6970",
  "img_kamgarn_papatya-tweed-chunky_2": "1200",
  "img_kamgarn_papatya-tweed-chunky_3": "4420",
  "img_kamgarn_papatya-tweed-chunky_4": "9210",
  "img_kamgarn_papatya-tweed-chunky_5": "5680",
  "img_kamgarn_papatya-ombre_1": "11",
  "img_kamgarn_papatya-ombre_2": "01",
  "img_kamgarn_papatya-ombre_3": "06",
  "img_kamgarn_papatya-ombre_4": "09",
  "img_kamgarn_papatya-ombre_5": "12",
  "img_kamgarn_cicibebe-batik_1": "550-80",
  "img_kamgarn_cicibebe-batik_2": "550-14",
  "img_kamgarn_cicibebe-batik_3": "550-35",
  "img_kamgarn_cicibebe-batik_4": "550-55",
  "img_kamgarn_cicibebe-batik_5": "550-53",
  "img_kamgarn_papatya-merino50_1": "2180",
  "img_kamgarn_papatya-merino50_2": "1930",
  "img_kamgarn_papatya-merino50_3": "9270",
  "img_kamgarn_cicibebe-dk_1": "595-14",
  "img_kamgarn_cicibebe-dk_2": "595-03",
  "img_kamgarn_cicibebe-dk_3": "595-01",
  "img_kamgarn_cicibebe-dk_4": "595-10",
  "img_kamgarn_papatya-joyful_1": "400-16",
  "img_kamgarn_papatya-joyful_2": "400-14",
  "img_kamgarn_papatya-joyful_3": "400-23",
  "img_kamgarn_papatya-joyful_4": "400-07",
  "img_kamgarn_papatya-aran-stripes_1": "04",
  "img_kamgarn_papatya-aran-stripes_2": "01",
  "img_kamgarn_papatya-aran-stripes_3": "08",
  "img_kamgarn_papatya-aran-stripes_4": "06",
  "img_kamgarn_papatya-angora-batik_1": "69",
  "img_kamgarn_papatya-angora-batik_2": "67",
  "img_kamgarn_papatya-angora-batik_3": "43",
  "img_kamgarn_cicibebe-sweetie-colors_1": "105",
  "img_kamgarn_cicibebe-sweetie-colors_2": "106",
  "img_kamgarn_cicibebe-sweetie-colors_3": "104",
  "img_kamgarn_papatya-sundae_1": "14",
  "img_kamgarn_papatya-sundae_2": "17",
  "img_kamgarn_papatya-sundae_3": "08",
  "img_kamgarn_papatya-cotton-touch_1": "0010",
  "img_kamgarn_papatya-cotton-touch_2": "1190"
};

/** Färgnamnet som fotot visar, om vi vet det. */
export function colorOfPhoto(product: Product, image: ProductImage): string | undefined {
  const own = product.colorways.find((c) => c.image?.id === image.id);
  if (own) return own.name;
  const code = PHOTO_COLOR_CODE[image.id];
  return code ? product.colorways.find((c) => c.name.endsWith(`(${code})`))?.name : undefined;
}

/** Fotot som visar en viss färg, om det finns: färgens egen bild, annars ett ur galleriet. */
export function photoForColor(product: Product, colorName: string): ProductImage | undefined {
  const own = product.colorways.find((c) => c.name === colorName)?.image;
  return own ?? product.images?.find((image) => colorOfPhoto(product, image) === colorName);
}
