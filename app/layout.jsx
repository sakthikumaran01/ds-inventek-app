import "./theme.css";
import "./globals.css";
import { Exo_2, Oxanium, Share_Tech_Mono } from "next/font/google";
import FuturisticBackground from "@/components/layout/FuturisticBackground";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ScrollReveal from "@/components/layout/ScrollReveal";
import FloatingWhatsApp from "@/components/layout/FloatingWhatsApp";
import BackToTop from "@/components/layout/BackToTop";
import Analytics from "@/components/analytics/Analytics";
import { SITE_URL } from "@/lib/utils";
import { THEME_COLORS, THEME_SCRIPT } from "@/lib/theme";
import { getOrganizationJsonLd } from "@/lib/structuredData";
import content from "@/data/content.json";

// Body text: Exo 2, a techy face that still reads well in paragraphs.
// The CSS variable keeps its old name (--font-inter) because ~40 modules use it.
const body = Exo_2({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

// Headings: Oxanium. Older CSS modules still say var(--font-serif);
// globals.css points that at this font too.
const display = Oxanium({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

// Labels, tags and eyebrows: a terminal-style mono.
const mono = Share_Tech_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = SITE_URL;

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

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "DS Inventek — Robotics & AI Education | World Champion Team",
  description: "Hands-on robotics courses, school and college lab setups, and robotics experience zones from the team that won the Battle of Robots at Games of the Future 2024.",
  keywords: "robotics education, artificial intelligence training, STEM robotics school, next-generation AI robotics, school robotics lab setup, CBSE robotics curriculum, World Champion robotics team, robotics Chennai, robotics Pondicherry, Bitva Robotov, Games of the Future champion, STEM India",
  authors: [{ name: "DS Inventek Team" }],
  creator: "DS Inventek",
  publisher: "DS Inventek",
  openGraph: {
    title: "DS Inventek — Robotics & AI Education | World Champion Team",
    description: "Hands-on robotics courses, school and college lab setups, and robotics experience zones from the team that won the Battle of Robots at Games of the Future 2024.",
    url: siteUrl,
    siteName: "DS Inventek",
    locale: "en_US",
    type: "website",
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'DS Inventek — Robotics Education' }]
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.jpg'],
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
  const organizationJsonLd = getOrganizationJsonLd(content.company);

  return (
    // The script below adds data-theme before React starts: hence suppressHydrationWarning.
    <html lang="en" className={`${body.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <FuturisticBackground />
        <ScrollReveal />
        <Navbar />
        <main>{children}</main>
        <Footer />
        <FloatingWhatsApp />
        <BackToTop />
        <Analytics />
      </body >
    </html >
  );
}


