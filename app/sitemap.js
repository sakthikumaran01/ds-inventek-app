import { REFUND_POLICY_READY } from "@/data/legal";
import { getPage, PAGE_PATHS } from "@/lib/pages";

/** Every public page, with the true date its content last changed. */
export default function sitemap() {
  return PAGE_PATHS
    .filter((path) => path !== "/refund-policy" || REFUND_POLICY_READY)
    .map((path) => {
      const { url, updated } = getPage(path);
      return { url, lastModified: updated };
    });
}
