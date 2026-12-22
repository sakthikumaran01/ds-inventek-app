import AboutPageClient from "@/components/clients/AboutPageClient";
import Questions from "@/components/sections/Questions";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { pageMetadata } from "@/lib/pages";
import { siteContent as content } from "@/lib/programme";

export const metadata = pageMetadata("/about");

export default function AboutPage() {
  return (
    <AboutPageClient
      content={content}
      breadcrumbs={<Breadcrumbs path="/about" />}
      questions={<Questions path="/about" />}
    />
  );
}
