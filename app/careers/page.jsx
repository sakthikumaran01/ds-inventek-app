import CareersPageClient from "@/components/clients/CareersPageClient";
import PageHero from "@/components/ui/PageHero";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { pageMetadata } from "@/lib/pages";
import { siteContent as content } from "@/lib/programme";

export const metadata = pageMetadata("/careers");

export default function CareersPage() {
  const { careers } = content;
  return (
    <CareersPageClient
      careers={careers}
      header={
        <PageHero
          section="careers"
          title={careers.hero.title}
          subtitle={careers.hero.subtitle}
          breadcrumbs={<Breadcrumbs path="/careers" />}
        />
      }
    />
  );
}
