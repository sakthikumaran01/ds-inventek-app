import HomePageClient from "@/components/clients/HomePageClient";
import Questions from "@/components/sections/Questions";
import JsonLd from "@/components/ui/JsonLd";
import { pageMetadata } from "@/lib/pages";
import { siteContent as content } from "@/lib/programme";
import { getWebSiteJsonLd } from "@/lib/structuredData";

export const metadata = pageMetadata("/");

export default function Home() {
  return (
    <>
      <JsonLd data={getWebSiteJsonLd(content.company)} />
      <HomePageClient content={content} questions={<Questions path="/" />} />
    </>
  );
}
