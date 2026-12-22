import ServicesPageClient from "@/components/clients/ServicesPageClient";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { pageMetadata } from "@/lib/pages";
import { siteContent as content } from "@/lib/programme";

export const metadata = pageMetadata("/services");

export default function ServicesPage() {
  return <ServicesPageClient content={content} breadcrumbs={<Breadcrumbs path="/services" />} />;
}
