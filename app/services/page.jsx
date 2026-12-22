import ServicesContent from "@/components/pages/ServicesPage";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { pageMetadata } from "@/lib/pages";
import { siteContent as content } from "@/lib/programme";

export const metadata = pageMetadata("/services");

export default function ServicesPage() {
  return <ServicesContent content={content} breadcrumbs={<Breadcrumbs path="/services" />} />;
}
