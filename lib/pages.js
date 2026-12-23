/**
 * Search titles, descriptions, update dates and parent questions of every page,
 * from data/pages.json. `updated` is the day the page's content last changed:
 * it is shown on course pages and used in the sitemap, so change it only when
 * the content changes.
 */
import rawContent from "@/data/content.json";
import rawPages from "@/data/pages.json";
import { createFill } from "./fillProgramme.mjs";
import { SITE_URL } from "./utils";

const PAGES = createFill(rawContent)(rawPages);

const { courses, services, roboticsSports, company } = rawContent;
const NAMES = {
  ...Object.fromEntries(courses.list.map((c) => [`/courses/${c.id}`, c.shortName])),
  ...Object.fromEntries(services.list.map((s) => [`/services/${s.id}`, s.title])),
  [`/courses/${roboticsSports.slug}`]: roboticsSports.title,
};

export const PAGE_PATHS = Object.keys(PAGES);

export function getPage(path) {
  const page = PAGES[path];
  if (!page) throw new Error(`No entry in data/pages.json for ${path}`);
  return { path, url: path === "/" ? SITE_URL : SITE_URL + path, ...page, name: page.name || NAMES[path] };
}

/** "/courses/quad-bot" → "/og/courses-quad-bot.jpg" (see scripts/generate-og-images.mjs) */
export const ogImage = (path) => `/og/${path.slice(1).replaceAll("/", "-") || "home"}.jpg`;

/** Next.js metadata for a page: title, description, canonical and link preview. */
export function pageMetadata(path) {
  const { title, description } = getPage(path);
  const image = { url: ogImage(path), width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: company.name, locale: "en_IN", type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/** Home and every page above this one, ending with the page itself. */
export function getTrail(path) {
  const parts = path.split("/").filter(Boolean);
  return [getPage("/"), ...parts.map((_, i) => getPage(`/${parts.slice(0, i + 1).join("/")}`))];
}

/** "2026-12-23" → "23 December 2026" */
export function formatDate(iso) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
}
