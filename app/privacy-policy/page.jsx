import LegalPage from "@/components/legal/LegalPage";
import { pageMetadata } from "@/lib/pages";
import { privacy } from "@/data/legal";

export const metadata = pageMetadata("/privacy-policy");

export default function PrivacyPolicyPage() {
  return <LegalPage doc={privacy} />;
}
