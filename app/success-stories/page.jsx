import SuccessStoriesContent from "@/components/pages/SuccessStoriesPage";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { pageMetadata } from "@/lib/pages";
import { siteContent } from "@/lib/programme";

export const metadata = pageMetadata("/success-stories");

export default function SuccessStoriesPage() {
  return <SuccessStoriesContent content={siteContent.successStories} breadcrumbs={<Breadcrumbs path="/success-stories" />} />;
}
