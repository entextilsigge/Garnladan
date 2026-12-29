import { ImageResponse } from "next/og";

// ---------------------------------------------------------------------------
// Generell varumärkesbild för Open Graph/Twitter-kort, använd av alla sidor
// som inte har en egen opengraph-image.tsx (produktsidan har sin egen, se
// app/produkt/[slug]/opengraph-image.tsx). Genereras som PNG vid request/
// build-tid via next/og — ingen statisk bildfil att hålla i synk.
// ---------------------------------------------------------------------------

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#7C2A22",
          color: "#fff",
        }}
      >
        <svg width="820" height="66" viewBox="0 0 720 58" fill="none">
          <path d="M0 52 360 7l360 45" stroke="#fff" strokeWidth="10" />
        </svg>
        <div style={{ fontSize: 128, fontWeight: 700, letterSpacing: 4, marginTop: 8 }}>GARNLADAN</div>
        <div style={{ fontSize: 36, marginTop: 16 }}>Från familjen bakom Tygladan, sedan 2000</div>
      </div>
    ),
    { ...size }
  );
}
