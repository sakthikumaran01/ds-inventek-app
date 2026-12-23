// @vitest-environment node
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import raw from "@/data/content.json";
import { siteContent, STAGES, SPECIALIST_COURSES, GRADE_OPTIONS, getFact, getFaqList, getSeasonTopics, getStageFacts } from "../programme";
import { PDF_NAMES } from "../coursePdfs";
import { getPage } from "../pages";
import nextConfig from "@/next.config.js";

const number = (text) => Number(text.match(/\d+/)[0]);

describe("Champion Pathway data", () => {
  it("has three stages whose hours add up to the programme total", () => {
    expect(STAGES.map((s) => s.duration)).toEqual(["40 hours", "60 hours", "100 hours"]);
    const total = STAGES.reduce((sum, s) => sum + number(s.duration), 0);
    expect(total).toBe(number(siteContent.programme.totalHours));
  });

  it("gives every season a name, theme, topics, build and challenge, in order", () => {
    expect(STAGES.map((s) => s.seasons.length)).toEqual([6, 5, 5]);
    for (const stage of STAGES) {
      expect(stage.kitName).toBeTruthy();
      stage.seasons.forEach((season, i) => {
        expect(season.number).toBe(i + 1);
        for (const key of ["name", "theme", "builds", "challenge"]) expect(season[key]).toBeTruthy();
        // Season 4 of Stage 3 lists the robots to choose from instead of topics.
        const least = season.topics === "specialisations" ? siteContent.programme.specialisations.length : 3;
        expect(getSeasonTopics(season).length).toBeGreaterThanOrEqual(least);
      });
      for (const fact of getStageFacts(stage)) expect(fact.value).toBeTruthy();
    }
  });

  it("keeps the four specialist courses separate from the stages", () => {
    expect(SPECIALIST_COURSES.map((c) => c.id)).toEqual(["balance-bot", "crazyflie-drone", "dogzilla", "mechdog"]);
    for (const course of SPECIALIST_COURSES) expect(course.duration).toBe("56 weeks");
  });

  it("offers two robots in Stage 3, and no project of the child's own as a third choice", () => {
    expect(siteContent.programme.specialisations.map((o) => o.title)).toEqual(["Self-Balancing Robot", "Drone"]);
    const stage3 = STAGES[2];
    expect(stage3.rule).toBe("Choose one robot");
    const text = JSON.stringify([stage3, getStageFacts(stage3), getFaqList(), siteContent.programme.fees, getFact("specialisation"), getPage("/courses/advanced-robotics")]);
    expect(text).toMatch(/a self-balancing robot or a drone/);
    expect(text).not.toMatch(/own project|your idea|personal project|one option/i);
    // The community helps every student with projects of their own: that stays.
    expect(getFact("community")).toContain("their own projects");
  });

  it("offers Grade 4 to Grade 12", () => {
    expect(GRADE_OPTIONS[0]).toBe("Grade 4");
    expect(GRADE_OPTIONS.at(-1)).toBe("Grade 12");
    expect(GRADE_OPTIONS).toHaveLength(9);
  });

  it("resolves every fact the pages refer to, with no placeholder left over", () => {
    for (const { q, a } of getFaqList()) expect(q && a).toBeTruthy();
    for (const { from } of siteContent.programme.glance) expect(getFact(from)).toBeTruthy();
    for (const key of siteContent.programme.included) expect(getFact(key)).toBeTruthy();

    // {year} is filled in by the footer.
    const leftovers = JSON.stringify(siteContent).match(/\{[a-zA-Z]+\}/g) || [];
    expect(leftovers.filter((t) => t !== "{year}")).toEqual([]);
  });

  it("does not bring back facts from the older programme", () => {
    expect(JSON.stringify(raw)).not.toMatch(
      /Grades 6–9|Showdown|Competitor|\d+ classes|ROS 2|free demo|info@dsinventek|ds_inventek|605110|Villianur|Puducherry [Cc]entre/
    );
  });

  it("has a PDF for every download and specialist course", () => {
    const ids = [...siteContent.programme.downloads.map((d) => d.id), ...SPECIALIST_COURSES.map((c) => c.id)];
    // Exactly these files, each with a download name: no forgotten or extra document (such as a price list).
    expect(Object.keys(PDF_NAMES).sort()).toEqual([...ids].sort());
    expect(fs.readdirSync(path.join(process.cwd(), "data", "curriculum-pdfs")).filter((f) => f.endsWith(".pdf")).sort())
      .toEqual(ids.map((id) => `${id}.pdf`).sort());
  });

  it("permanently redirects the old Stage 3 address", async () => {
    expect(await nextConfig.redirects()).toContainEqual({
      source: "/courses/competitor",
      destination: "/courses/advanced-robotics",
      permanent: true,
    });
  });
});
