import type { Metadata } from "next";
import { Barlow_Condensed, Source_Sans_3 } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import UtmCapture from "@/components/UtmCapture";
import CookieConsentBanner from "@/components/CookieConsentBanner";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { CartProvider } from "@/lib/cart";
import { SettingsProvider } from "@/lib/settings";
import { SITE_URL } from "@/lib/seo";
import { scheduleUnpaidOrderCleanup } from "@/lib/expire-orders";
import "./globals.css";

// Barlow Condensed: kraftigt och rakt, som en butiksskylt.
// Source Sans 3: lättläst brödtext.
const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

const DEFAULT_DESCRIPTION =
  "Garn på nätet från familjen bakom Tygladan. Randigt, bomull, ullblandning, akryl och babygarn i många färger. Fri frakt över 499 kr.";

// Alla sidor måste renderas per besök: säkerhetspolicyn i middleware.ts kräver
// en ny nonce varje gång. En förbyggd sida saknar den, och då blockerar
// webbläsaren all JavaScript på sidan (kassan, varukorgen och bekräftelsen
// slutade svara när de laddades direkt).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  // Gör att relativa URL:er i openGraph/twitter-bilder och alternates.canonical
  // (satta per sida) löses upp mot rätt domän. Sätt NEXT_PUBLIC_SITE_URL i
  // produktion — se lib/seo.ts / .env.example.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Garnladan — garn & stickmaterial online",
    template: "%s · Garnladan",
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Garnladan",
    locale: "sv_SE",
    title: "Garnladan — garn & stickmaterial online",
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Garnladan — garn & stickmaterial online",
    description: DEFAULT_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  scheduleUnpaidOrderCleanup();
  return (
    <html
      lang="sv"
      className={`${barlowCondensed.variable} ${sourceSans.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <UtmCapture />
        <GoogleAnalytics />
        <SettingsProvider>
          <CartProvider>
            <Header />
            <main className="min-h-[60vh]">{children}</main>
            <Footer />
            <CartDrawer />
          </CartProvider>
        </SettingsProvider>
        <CookieConsentBanner />
      </body>
    </html>
  );
}
