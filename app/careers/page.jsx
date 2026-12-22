import CareersPageClient from "@/components/clients/CareersPageClient";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { pageMetadata } from "@/lib/pages";
import { siteContent as content } from "@/lib/programme";

export const metadata = pageMetadata("/careers");

export default function CareersPage() {
  return <CareersPageClient content={content} breadcrumbs={<Breadcrumbs path="/careers" />} />;
}
