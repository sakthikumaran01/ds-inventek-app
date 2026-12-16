import LegalPage from "@/components/legal/LegalPage";
import { terms } from "@/data/legal";

export const metadata = {
  title: "Terms of Use | DS Inventek",
  description: "The terms for using the DS Inventek website and joining our robotics courses and programmes.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return <LegalPage doc={terms} />;
}
