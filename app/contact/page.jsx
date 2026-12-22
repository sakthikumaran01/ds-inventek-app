import ContactPageClient from "@/components/clients/ContactPageClient";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { pageMetadata } from "@/lib/pages";
import { siteContent as content } from "@/lib/programme";

export const metadata = pageMetadata("/contact");

export default function ContactPage() {
  return <ContactPageClient content={content} breadcrumbs={<Breadcrumbs path="/contact" />} />;
}
