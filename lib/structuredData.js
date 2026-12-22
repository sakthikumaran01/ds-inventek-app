/**
 * JSON-LD structured-data builders. Every field is derived from the same
 * data (content.json, or a page's own already-rendered course/service
 * object) that the visible page uses — nothing here re-types a fact that
 * lives somewhere else.
 */
import { SITE_URL } from "./utils";

const ORG_ID = `${SITE_URL}/#organization`;

/**
 * Organization node, built entirely from data/content.json's `company`
 * block. No street address or LocalBusiness node: the site shows only the
 * cities, and does not claim a training centre in either.
 */
export function getOrganizationJsonLd(company) {
  const organization = {
    "@type": "Organization",
    "@id": ORG_ID,
    name: company.name,
    legalName: company.legalName,
    alternateName: "DS Robotics",
    url: SITE_URL,
    email: company.email,
    telephone: company.phone,
    logo: `${SITE_URL}/logo.png`,
    // Only confirmed profile URLs go here. company.socialLinks.instagram
    // and .whatsapp are still unverified (used only for the site's own
    // clickable icons) — add them here once confirmed real.
    sameAs: [company.socialLinks.linkedin, company.socialLinks.youtube],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [organization],
  };
}

/**
 * Course JSON-LD. Deliberately has no `offers`/price — content.json has
 * no price field on any course, and this must not invent one.
 */
export function getCourseJsonLd(course) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.name,
    description: course.desc,
    provider: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: "DS Inventek",
      sameAs: SITE_URL,
    },
  };
}

/** Service JSON-LD, sourced from the same service object the page renders. */
export function getServiceJsonLd(service) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.desc,
    provider: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: "DS Inventek",
      sameAs: SITE_URL,
    },
    areaServed: "IN",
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
