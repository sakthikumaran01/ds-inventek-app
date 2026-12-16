import { notFound } from "next/navigation";
import LegalPage from "@/components/legal/LegalPage";
import { refund, REFUND_POLICY_READY } from "@/data/legal";

export const metadata = REFUND_POLICY_READY
  ? {
      title: "Refund & Cancellation Policy | DS Inventek",
      description: "When DS Inventek course fees can be refunded, and how to cancel or pause a course.",
      alternates: { canonical: "/refund-policy" },
    }
  : { title: "Page not found | DS Inventek", robots: { index: false, follow: false } };

export default function RefundPolicyPage() {
  // Commercial terms: hidden until the business confirms them.
  if (!REFUND_POLICY_READY) notFound();
  return <LegalPage doc={refund} />;
}
