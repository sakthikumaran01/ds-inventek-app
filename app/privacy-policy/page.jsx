import LegalPage from "@/components/legal/LegalPage";
import { privacy } from "@/data/legal";

export const metadata = {
  title: "Privacy Policy | DS Inventek",
  description: "How DS Inventek collects, uses and protects personal data, including children's data, under India's DPDP Act 2023.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return <LegalPage doc={privacy} />;
}
