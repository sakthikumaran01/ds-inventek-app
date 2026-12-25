import { describe, it, expect } from "vitest";
import {
  getOrganizationJsonLd,
  getCourseJsonLd,
  getServiceJsonLd,
  getFaqJsonLd,
  getBreadcrumbJsonLd,
} from "../structuredData";
import content from "@/data/content.json";

function roundTrip(value) {
  return JSON.parse(JSON.stringify(value));
}

describe("structuredData", () => {
  it("getOrganizationJsonLd produces one valid Organization", () => {
    const jsonLd = getOrganizationJsonLd(content.company);
    const parsed = roundTrip(jsonLd);

    expect(parsed["@context"]).toBe("https://schema.org");
    const org = parsed;
    expect(org["@type"]).toBe("Organization");
    expect(org.name).toBe(content.company.name);
    // DS Robotics is the founders' competition team, not another name for the company.
    expect(org.alternateName).toBeUndefined();
    expect(org.description).toBe(content.company.identity);
    expect(org.email).toBe(content.company.email);
    // The owner's one YouTube channel is DS Robotics.
    expect(content.company.socialLinks.youtube).toBe("https://www.youtube.com/@DSRoboticsOfficial");
    expect(org.sameAs).toEqual([
      content.company.socialLinks.linkedin,
      content.company.socialLinks.youtube,
      content.company.socialLinks.instagram,
    ]);

    expect(org.legalName).toBe(content.company.legalName);
  });

  it("publishes no street address, PIN code or LocalBusiness", () => {
    const json = JSON.stringify(getOrganizationJsonLd(content.company));
    expect(json).not.toMatch(/PostalAddress|streetAddress|LocalBusiness|Rating|\b\d{6}\b/);
  });

  it("getCourseJsonLd produces valid JSON sourced from the course object, with no invented price", () => {
    const course = content.courses.list[0];
    const jsonLd = getCourseJsonLd(course);
    const parsed = roundTrip(jsonLd);

    expect(parsed["@type"]).toBe("Course");
    expect(parsed.name).toBe(course.name);
    expect(parsed.description).toBe(course.desc);
    expect(parsed.offers).toBeUndefined();
  });

  it("getServiceJsonLd produces valid JSON sourced from the service object", () => {
    const service = content.services.list[0];
    const jsonLd = getServiceJsonLd(service);
    const parsed = roundTrip(jsonLd);

    expect(parsed["@type"]).toBe("Service");
    expect(parsed.name).toBe(service.title);
    expect(parsed.description).toBe(service.desc);
  });

  it("getFaqJsonLd mirrors the visible FAQ list exactly", () => {
    const faqList = content.courses.faq.list;
    const jsonLd = getFaqJsonLd(faqList);
    const parsed = roundTrip(jsonLd);

    expect(parsed["@type"]).toBe("FAQPage");
    expect(parsed.mainEntity.length).toBe(faqList.length);
    faqList.forEach((faq, idx) => {
      expect(parsed.mainEntity[idx].name).toBe(faq.q);
      expect(parsed.mainEntity[idx].acceptedAnswer.text).toBe(faq.a);
    });
  });

  it("getBreadcrumbJsonLd produces a valid, correctly-ordered ListItem sequence", () => {
    const items = [
      { name: "Home", url: "https://dsinventek.com" },
      { name: "Courses", url: "https://dsinventek.com/courses" },
      { name: "Basic Electronics", url: "https://dsinventek.com/courses/basic-electronics" },
    ];
    const jsonLd = getBreadcrumbJsonLd(items);
    const parsed = roundTrip(jsonLd);

    expect(parsed["@type"]).toBe("BreadcrumbList");
    expect(parsed.itemListElement.length).toBe(3);
    expect(parsed.itemListElement[0].position).toBe(1);
    expect(parsed.itemListElement[2].position).toBe(3);
    expect(parsed.itemListElement[2].name).toBe("Basic Electronics");
  });
});
