import HomePageClient from "@/components/clients/HomePageClient";
import { siteContent as content } from "@/lib/programme";

export const metadata = {
  title: content.meta.home.title,
  description: content.meta.home.description,
  keywords: content.meta.home.keywords,
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return <HomePageClient content={content} />;
}
