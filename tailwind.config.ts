import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        krita: "#FFFFFF",
        linne: "#F3F3F3",
        sand: "#D9D9D9",
        tegel: {
          DEFAULT: "#7C2A22",
          dark: "#5F1E18",
          light: "#9A3D33",
        },
        senap: {
          DEFAULT: "#C08A2B",
          dark: "#9E6F1F",
        },
        gran: {
          DEFAULT: "#2E463A",
          dark: "#21352B",
          light: "#4A6455",
        },
        cognac: "#8A5A33",
        kol: "#232120",
        mull: "#5B5856",
      },
      fontFamily: {
        display: ["var(--font-barlow-condensed)", "Arial Narrow", "sans-serif"],
        sans: ["var(--font-source-sans)", "system-ui", "sans-serif"],
      },
      // Butikens tre textstorlekar. Värdena sätts i globals.css.
      fontSize: {
        stor: ["var(--text-stor)", { lineHeight: "var(--rad-stor)" }],
        bas: ["var(--text-bas)", { lineHeight: "24px" }],
        liten: ["var(--text-liten)", { lineHeight: "24px" }],
      },
      boxShadow: {
        mjuk: "0 2px 12px -2px rgba(36, 28, 20, 0.08), 0 8px 32px -8px rgba(36, 28, 20, 0.1)",
        lyft: "0 4px 16px -2px rgba(36, 28, 20, 0.12), 0 16px 48px -12px rgba(36, 28, 20, 0.18)",
        inre: "inset 0 1px 3px rgba(36, 28, 20, 0.08)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out both",
        "slide-in": "slide-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
