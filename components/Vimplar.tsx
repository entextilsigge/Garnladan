// Snöre med små svenska vimplar, sist i det röda sidhuvudet. Ren dekoration.
const SPANN = 192;
const HÄNG = 8;
const ANTAL_SPANN = 14;
const PER_SPANN = 6;

const spann = Array.from({ length: ANTAL_SPANN }, (_, i) => i);
const vimplar = Array.from({ length: PER_SPANN }, (_, i) => {
  const t = (i + 0.5) / PER_SPANN;
  return {
    x: t * SPANN,
    y: 1 + 4 * HÄNG * t * (1 - t),
    vinkel: (Math.atan((4 * HÄNG * (1 - 2 * t)) / SPANN) * 180) / Math.PI,
  };
});

export default function Vimplar() {
  return (
    <div className="relative h-8 overflow-hidden" aria-hidden>
      <svg
        width={SPANN * ANTAL_SPANN}
        height="32"
        className="absolute left-1/2 top-0 max-w-none -translate-x-1/2"
      >
        <defs>
          <clipPath id="vimpel">
            <path d="M-8 0H8L0 20Z" />
          </clipPath>
          <g id="flagga">
            <g clipPath="url(#vimpel)">
              <path fill="#006AA7" d="M-8 0H8V20H-8Z" />
              <path fill="#FECC02" d="M-1.5 0h3v20h-3zM-8 5H8V8H-8z" />
            </g>
            <path d="M-8 0H8L0 20Z" fill="none" stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
          </g>
        </defs>
        {spann.map((i) => (
          <g key={i} transform={`translate(${i * SPANN})`}>
            <path
              d={`M0 1Q${SPANN / 2} ${1 + 2 * HÄNG} ${SPANN} 1`}
              fill="none"
              stroke="#fff"
              strokeWidth="1"
            />
            {vimplar.map((v) => (
              <use
                key={v.x}
                href="#flagga"
                transform={`translate(${v.x.toFixed(2)} ${v.y.toFixed(2)}) rotate(${v.vinkel.toFixed(2)})`}
              />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
