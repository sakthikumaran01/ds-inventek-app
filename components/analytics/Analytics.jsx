import { GA_ID } from "@/lib/analytics";
import { GA_SCRIPT } from "@/lib/gaScript";
import LateAnalytics from "./LateAnalytics";

/**
 * Google Analytics 4. Renders nothing unless NEXT_PUBLIC_GA_ID is set. Google
 * signals and ad personalisation are off: the site's audience includes children,
 * and the Privacy Policy promises no advertising tracking.
 */
export default function Analytics() {
  if (!GA_ID) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: GA_SCRIPT }} />
      <LateAnalytics src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`} />
    </>
  );
}
