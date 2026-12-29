import { photoForColor } from "@/lib/photo-colors";
import type { Colorway, Product } from "@/lib/products";

// Liten kvadratisk miniatyr för varukorg och kassa. Visar foto på den valda
// färgen om det finns, annars färgprovet, aldrig ett foto på fel färg.
export default function ProductLineThumb({
  product,
  colorway,
  className = "",
}: {
  product: Product;
  colorway: Colorway;
  className?: string;
}) {
  const photo = photoForColor(product, colorway.name);
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photo.url} alt="" className={`bg-white object-contain ${className}`} />
    );
  }
  return <div className={className} style={{ backgroundColor: colorway.hex }} />;
}
