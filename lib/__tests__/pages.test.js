// @vitest-environment node
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import rawPages from "@/data/pages.json";
import nextConfig from "@/next.config.js";
import { getFaqList, siteContent } from "../programme";
import { getPage, getTrail, ogImage, pageMetadata, PAGE_PATHS } from "../pages";
import { whatsappHref, whatsappMessage } from "../whatsapp";

const pages = PAGE_PATHS.map(getPage);

describe("page titles, descriptions and links", () => {
  it("are unique and short enough for a search result", () => {
    for (const key of ["title", "description"]) {
      expect(new Set(pages.map((p) => p[key])).size, key).toBe(pages.length);
    }
    for (const p of pages) {
      expect(p.name, p.path).toBeTruthy();
      expect(p.title.length, p.title).toBeLessThanOrEqual(62);
      expect(p.description.length, p.description).toBeLessThanOrEqual(160);
      expect(p.updated).toMatch(/^2026-12-\d\d$|^202[7-9]-\d\d-\d\d$/);
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
      expect(p.updated <= today, `${p.path} is dated in the future`).toBe(true);
    }
  });

  it("have no placeholder left over", () => {
    expect(JSON.stringify(pages).match(/\{\w+\}/g)).toBeNull();
  });

  it("have a canonical address and their own link-preview picture", () => {
    for (const p of PAGE_PATHS) {
      expect(pageMetadata(p).alternates.canonical).toBe(p);
      expect(fs.existsSync(path.join(process.cwd(), "public", ogImage(p))), ogImage(p)).toBe(true);
    }
  });

  it("start every trail at Home", () => {
    expect(getTrail("/courses/quad-bot").map((p) => p.name)).toEqual(["Home", "Courses", "Stage 2 Builder"]);
  });

  it("name the Stage 2 robot where people search for it", () => {
    const stage2 = getPage("/courses/quad-bot");
    expect(stage2.title).toMatch(/^Quad Bot: /);
    expect(stage2.description).toContain("Quad Bot");
  });

  it("call the lab setup complete (turnkey) once in the description and once in an answer", () => {
    const lab = getPage("/services/robotics-lab-setup");
    const answers = lab.questions.items.map((item) => item.a).join(" ");
    for (const text of [lab.description, answers]) expect(text.match(/turnkey/gi), text).toHaveLength(1);
    // What a school needs: the hardware, the tools to make parts, and a room.
    const equipment = lab.questions.items.find((item) => /equipment/i.test(item.q)).a;
    for (const need of ["microcontrollers", "3D printers", "a room"]) expect(equipment).toContain(need);
  });

  it("only link to pages that exist", () => {
    const hrefs = JSON.stringify(rawPages).match(/"href":"[^"]+"/g).map((h) => h.slice(8, -1).replace(/[#?].*/, ""));
    expect(hrefs.filter((h) => !PAGE_PATHS.includes(h))).toEqual([]);
  });

  it("redirect old addresses once, straight to a page that exists", async () => {
    const redirects = await nextConfig.redirects();
    const from = redirects.map((r) => r.source);
    expect(from).toEqual(expect.arrayContaining(["/courses/gyro-bot", "/services/trainer-certification"]));
    // Courses of the first version of the site; Google still asks for the drone one.
    expect(redirects).toEqual(expect.arrayContaining([
      { source: "/courses/drone-technology", destination: "/courses/crazyflie-drone", permanent: true },
      { source: "/courses/self-balancing-robot", destination: "/courses/balance-bot", permanent: true },
      { source: "/courses/ai-ml-robotics", destination: "/courses/advanced-robotics", permanent: true },
    ]));
    expect(new Set(from).size, "an old address is listed twice").toBe(from.length);
    for (const r of redirects) {
      expect(r.permanent).toBe(true);
      expect(PAGE_PATHS).toContain(r.destination);
      expect(from).not.toContain(r.destination);
    }
  });
});

describe("what the pages may say", () => {
  const text = JSON.stringify([pages, siteContent, getFaqList()]);

  it("shows no price, free demo, address or self-made ranking", () => {
    expect(text).not.toMatch(/₹|\bRs\.? ?\d|\bINR\b|free demo|\b605\d{3}\b|\bNo\. ?1\b|#1\b|we are the best|the best robotics/i);
  });

  it("has no city page before it is approved", () => {
    expect(PAGE_PATHS.filter((p) => /pondicherry|chennai|bangalore|summer-camp|guides/.test(p))).toEqual([]);
  });
});

describe("WhatsApp message", () => {
  it("names the page the visitor is on", () => {
    expect(whatsappMessage("/courses/quad-bot")).toContain("Stage 2 Builder");
    expect(whatsappMessage("/services/robotics-lab-setup")).toContain("Robotics Lab Setup");
    expect(whatsappMessage("/about")).toContain("robotics classes and school labs");
    expect(whatsappHref("a & b")).toBe(`https://wa.me/${siteContent.company.whatsappNumber}?text=a%20%26%20b`);
  });
});
