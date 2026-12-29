// Snöre med små svenska vimplar, sist i det röda sidhuvudet. Ren dekoration.
const SPANN = 320;
const HÄNG = 12;
const ANTAL_SPANN = 9; // udda, så att ett spann alltid hänger mitt på sidan
const PER_SPANN = 4;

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
    <div className="relative h-12 overflow-hidden" aria-hidden>
      <svg
        width={SPANN * ANTAL_SPANN}
        height="48"
        className="absolute left-1/2 top-0 max-w-none -translate-x-1/2"
      >
        <defs>
          <clipPath id="vimpel">
            <path d="M-14 0H14L0 32Z" />
          </clipPath>
          <g id="flagga">
            <g clipPath="url(#vimpel)">
              <path fill="#006AA7" d="M-14 0H14V32H-14Z" />
              <path fill="#FECC02" d="M-2.5 0h5v32h-5zM-14 7H14V12H-14z" />
            </g>
            <path d="M-14 0H14L0 32Z" fill="none" stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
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
