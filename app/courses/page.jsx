import CoursesPageClient from "@/components/clients/CoursesPageClient";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/ui/JsonLd";
import LastUpdated from "@/components/ui/LastUpdated";
import FeesAndFit from "@/components/courses/FeesAndFit";
import { pageMetadata } from "@/lib/pages";
import { siteContent as content, STAGES, SPECIALIST_COURSES } from "@/lib/programme";
import { getCourseListJsonLd } from "@/lib/structuredData";

export const metadata = pageMetadata("/courses");

export default function CoursesPage() {
  return (
    <>
      <JsonLd data={getCourseListJsonLd([...STAGES, ...SPECIALIST_COURSES])} />
      <CoursesPageClient
        content={content}
        breadcrumbs={<Breadcrumbs path="/courses" />}
        feesAndFit={<FeesAndFit />}
        lastUpdated={<LastUpdated path="/courses" />}
      />
    </>
  );
}
