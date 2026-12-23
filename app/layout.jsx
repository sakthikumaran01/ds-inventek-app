import "./theme.css";
import "./globals.css";
import { Oxanium, Share_Tech_Mono } from "next/font/google";
import localFont from "next/font/local";
import FuturisticBackground from "@/components/layout/FuturisticBackground";
import Navbar from "@/components/layout/Navbar";
import navbar from "@/components/layout/Navbar.module.css";
import Footer from "@/components/layout/Footer";
import ScrollReveal from "@/components/layout/ScrollReveal";
import FloatingWhatsApp from "@/components/layout/FloatingWhatsApp";
import BackToTop from "@/components/layout/BackToTop";
import Analytics from "@/components/analytics/Analytics";
import { SITE_URL } from "@/lib/utils";
import { THEME_COLORS, THEME_SCRIPT } from "@/lib/theme";
import { getOrganizationJsonLd } from "@/lib/structuredData";
import { siteContent } from "@/lib/programme";
import { WHATSAPP_CHAT } from "@/lib/whatsapp";
import { pageMetadata } from "@/lib/pages";
import JsonLd from "@/components/ui/JsonLd";
import Photo from "@/components/ui/Photo";

// Exo 2 and Oxanium are variable fonts: one small file holds every weight.

// Body text: Exo 2, a techy face that still reads well in paragraphs. Google's own
// file with only the weights this site uses (400 to 700): 28 KB instead of 41.
// The CSS variable keeps its old name (--font-inter) because ~40 modules use it.
const body = localFont({
  src: "./fonts/exo-2-400-700.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
});

// Headings: Oxanium. Older CSS modules still say var(--font-serif);
// globals.css points that at this font too.
const display = Oxanium({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

// Labels, tags and eyebrows: a terminal-style mono.
const mono = Share_Tech_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
  display: "swap",
  preload: false, // only small labels: it may come after the text and the main photo
  // It arrives late, so its stand-in must be exactly as wide, or lines break
  // differently and the page jumps. "Label stand-in" is in globals.css.
  adjustFontFallback: false,
  fallback: ["Label stand-in", "monospace"],
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Browser toolbar colour by device setting. A saved choice adds its own tag
  // in front of these (see lib/theme.js).
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
};

// Pages without metadata of their own (none today) fall back to Home's.
const { title, description, openGraph, twitter } = pageMetadata("/");

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph,
  twitter,
  authors: [{ name: "DS Inventek" }],
  creator: "DS Inventek",
  publisher: "DS Inventek",
  // Ownership codes for Google Search Console and Bing Webmaster Tools, set in
  // the hosting settings. Without them no tag is added.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    // The script below adds data-theme before React starts: hence suppressHydrationWarning.
    // data-scroll-behavior: jump links scroll smoothly, but a new page starts at its top at once.
    <html lang="en-IN" className={`${body.variable} ${display.variable} ${mono.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <JsonLd data={getOrganizationJsonLd(siteContent.company)} />
        <a className="skip-link" href="#main">Skip to main content</a>
        <FuturisticBackground />
        <ScrollReveal />
        <Navbar
          navigation={siteContent.navigation}
          chat={WHATSAPP_CHAT}
          logo={<Photo early src="/logo.png" alt="" width={36} height={36} className={navbar.logoIcon} />}
        />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <FloatingWhatsApp chat={WHATSAPP_CHAT} />
        <BackToTop />
        <Analytics />
      </body>
    </html>
  );
}
