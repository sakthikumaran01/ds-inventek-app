import LegalPage from "@/components/legal/LegalPage";
import { pageMetadata } from "@/lib/pages";
import { terms } from "@/data/legal";

export const metadata = pageMetadata("/terms");

export default function TermsPage() {
  return <LegalPage doc={terms} />;
}
