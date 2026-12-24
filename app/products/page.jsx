import ProductsContent from "@/components/pages/ProductsPage";
import Questions from "@/components/sections/Questions";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/ui/JsonLd";
import { pageMetadata } from "@/lib/pages";
import { siteContent } from "@/lib/programme";
import { getWebApplicationJsonLd } from "@/lib/structuredData";

const PATH = "/products";
export const metadata = pageMetadata(PATH);

export default function ProductsPage() {
  const { products } = siteContent;
  // DS Block Code is described to search engines only once it can be opened.
  const apps = [products.simboard, products.blockCode.live && products.blockCode].filter(Boolean);
  return (
    <>
      {apps.map((app) => <JsonLd key={app.name} data={getWebApplicationJsonLd(app)} />)}
      <ProductsContent content={products} breadcrumbs={<Breadcrumbs path={PATH} />} questions={<Questions path={PATH} />} />
    </>
  );
}
