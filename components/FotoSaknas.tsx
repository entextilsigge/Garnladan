/** Märkt tom ruta där ett riktigt foto ska in. */
export default function FotoSaknas({
  text = "Foto saknas",
  className = "",
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-linne p-4 text-center text-liten text-mull ${className}`}
    >
      {text}
    </div>
  );
}
