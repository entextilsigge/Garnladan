import Link from "next/link";

/** Ordmärket under ett sadeltak med samma lutning (1:8) som i toppsektionen. Ligger alltid på rött. */
export default function Logo() {
  return (
    <Link href="/" className="inline-block" aria-label="Garnladan, till startsidan">
      <svg
        viewBox="0 0 192 15"
        className="block w-0 min-w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        aria-hidden
      >
        <path d="M0 13.5 96 1.5l96 12" />
      </svg>
      <span className="block font-display text-stor font-bold uppercase tracking-[0.04em]">
        Garnladan
      </span>
    </Link>
  );
}
