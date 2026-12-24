/**
 * JSON-LD structured-data builders. Every field is derived from the same data
 * the visible page uses; nothing here re-types a fact that lives elsewhere.
 * Not included on purpose: prices, ratings, and any address or LocalBusiness
 * (the site shows only the cities).
 */
import { SITE_URL } from "./utils";

const ORG_ID = `${SITE_URL}/#organization`;
const PROVIDER = { "@type": "Organization", "@id": ORG_ID, name: "DS Inventek", url: SITE_URL };

/** The company. DS Robotics is its founders' competition team, not another name for it. */
export function getOrganizationJsonLd(company) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: company.name,
    legalName: company.legalName,
    description: company.identity,
    url: SITE_URL,
    email: company.email,
    telephone: company.phone,
    logo: `${SITE_URL}/logo.png`,
    sameAs: ["linkedin", "youtube", "instagram"].map((key) => company.socialLinks[key]),
  };
}

/** Home only: gives search engines the site's name. */
export function getWebSiteJsonLd(company) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: company.name,
    url: SITE_URL,
    publisher: { "@id": ORG_ID },
  };
}

export function getCourseJsonLd(course) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.name,
    description: course.desc,
    url: `${SITE_URL}/courses/${course.id}`,
    provider: PROVIDER,
  };
}

/** The courses listed on the Courses page, in the order shown. */
export function getCourseListJsonLd(courses) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: courses.map((course, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${SITE_URL}/courses/${course.id}`,
    })),
  };
}

/** Service JSON-LD, sourced from the same service object the page renders. */
export function getServiceJsonLd(service) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.desc,
    url: `${SITE_URL}/services/${service.id}`,
    provider: PROVIDER,
    areaServed: "IN",
  };
}

/** One of our own learning tools (`products` in content.json). No price and no rating. */
export function getWebApplicationJsonLd({ name, url, definition }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    url,
    description: definition,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    browserRequirements: "A web browser on a computer or a tablet",
    inLanguage: "en-IN",
    provider: PROVIDER,
  };
}

/** FAQPage JSON-LD — must mirror a visibly-rendered FAQ list exactly. */
export function getFaqJsonLd(faqList) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqList.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

/** BreadcrumbList JSON-LD. `items` is [{ name, url }, ...] in order. */
export function getBreadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
