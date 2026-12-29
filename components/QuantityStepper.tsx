/** Antalsväljare i varukorgen. Noll tar bort raden. */
export default function QuantityStepper({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex h-10 items-center border border-kol">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        className="h-full w-10 text-bas hover:bg-linne"
        aria-label="Minska antal"
      >
        −
      </button>
      <span className="w-8 text-center text-bas tabular-nums">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className="h-full w-10 text-bas hover:bg-linne disabled:text-sand"
        aria-label="Öka antal"
      >
        +
      </button>
    </div>
  );
}
