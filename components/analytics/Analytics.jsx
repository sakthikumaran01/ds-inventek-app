import Script from "next/script";
import { GA_ID } from "@/lib/analytics";
import { GA_SCRIPT } from "@/lib/gaScript";
import LinkEvents from "./LinkEvents";
import WebVitals from "./WebVitals";

/**
 * Loads Google Analytics 4 after the page is interactive. Renders nothing
 * unless NEXT_PUBLIC_GA_ID is set. Google signals and ad personalisation
 * are off: the site's audience includes children, and the Privacy Policy
 * promises no advertising tracking.
 */
export default function Analytics() {
  if (!GA_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">{GA_SCRIPT}</Script>
      <LinkEvents />
      <WebVitals />
    </>
  );
}
