// @vitest-environment node
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import rawPages from "@/data/pages.json";
import { siteContent } from "../programme";
import { getPage } from "../pages";

const { successStories, home } = siteContent;

/** Every string in a value, with the path to it. */
function strings(value, at = "") {
  if (typeof value === "string") return [[at, value]];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => strings(v, `${at}.${k}`));
  return [];
}
const { parents, ...ownWords } = successStories;
const llms = fs.readFileSync(path.join(process.cwd(), "public/llms.txt"), "utf8").split("\n").filter((l) => /success-stories/.test(l));
const texts = [
  ...strings(ownWords), ...strings(home.successStories), ...strings(rawPages["/success-stories"]),
  ...strings({ title: parents.title, eyebrow: parents.eyebrow, alt: parents.list.map((p) => p.photo.alt) }), ...strings(llms),
].filter(([at]) => !/\.(src|href|position|updated)$|Href$/.test(at));
const files = [...strings(successStories), ...strings(home.successStories)].map(([, s]) => s).filter((s) => s.startsWith("/images/"));

describe("what parents say", () => {
  // The exact words the parents approved (from their interviews). Do not edit them here to make a test pass.
  it("is shown word for word, with nothing added", () => {
    expect(parents.list.map(({ name, role, relation, paragraphs }) => ({ name, role, relation, paragraphs }))).toEqual([
      {
        name: "Arun Prakash", role: "Founder & CEO, HCL GUVI", relation: "Parent",
        paragraphs: [
          "When you always play with your seniors, your exposure gets multiplied. If you want to master something, go and play with the masters. … They will not spoon-feed you. They push you, and push you.",
          "Exposure is much more valuable than anything else. And the technical confidence he gets is 100 times better. … In my opinion, Russia is one of the defining moments in his life.",
        ],
      },
      {
        name: "Anitha", role: "Chief Growth Officer, AhaGuru Technologies", relation: "Parent",
        paragraphs: [
          "Win or lose, it doesn't matter. Exposure is what counts. Exposure at an early age makes them confident later in life. … They saw the potential, and trained the kids in a very systematic way.",
          "I like the team's passion towards excellence. … And DS is very good at their job. I would vouch for it.",
        ],
      },
    ]);
  });

  it("links only the interview that is public", () => {
    expect(parents.list.map((p) => p.link?.href)).toEqual(["https://www.youtube.com/watch?v=65cRto9k4oI", undefined]);
  });
});

describe("children's safety on the Success Stories page", () => {
  // Names of people start with a capital letter. So every word with a capital in the
  // middle of a sentence must be one of these; a new name makes this test fail.
  const KNOWN = new Set(`DS Inventek Pondicherry India Chennai Bangalore Bitva Robotov International Robot Battle Championship
    Russia Kazan October Stage Explorer Builder Jager Hornet Night Fury Team Robotics World Champions Games Future Ashes Risen
    Students Success Stories Photos YouTube Arun Prakash Anitha`.split(/\s+/));

  it("names no person except the two parents", () => {
    const unknown = texts.flatMap(([at, text]) => text
      .replace(/https?:\S+/g, "").split(/(?<=[.!?:|])\s+|^/).flatMap((sentence) => sentence.trim().split(/\s+/).slice(1))
      .map((word) => word.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "").replace(/['’]s?$/, ""))
      .filter((word) => /^\p{Lu}/u.test(word) && !KNOWN.has(word)).map((word) => `${at}: ${word}`));
    expect(unknown).toEqual([]);
  });

  it("gives no class, school or age", () => {
    for (const [at, text] of texts) expect(text, at).not.toMatch(/\bgrade \d|\bclass \d|\d+(st|nd|rd|th) (grade|standard)|\bstd\b|\baged?\b|\d+[- ]year|years old|vidyalaya|\bschool name/i);
  });

  it("uses photo files that name no child", () => {
    const KNOWN_IN_FILES = new Set("students stage student mentor and with fellow builders international team india in the pits award bitva robotov tricolour russia felicitated juniors junior building small robot together repairing smiling while driving arena jager kazan 2025 2026 1 2 arun prakash anitha portrait".split(" "));
    expect(files.length).toBeGreaterThan(15);
    for (const file of files) {
      const words = path.basename(file, path.extname(file)).split("-");
      expect(words.filter((w) => !KNOWN_IN_FILES.has(w)), file).toEqual([]);
      expect(fs.existsSync(path.join(process.cwd(), "public", file)), file).toBe(true);
    }
  });
});

describe("Bitva Robotov 2026", () => {
  const RESULT = /\b(final(s|ist|ists)?|semi-?finals?|won|wins?|winn(er|ers|ing)|champions?|medals?|awards?|prizes?|trophy|podium|victor(y|ies|ious)|beat|defeat(ed)?|place[ds]?|rank(ed)?|title|gold|silver|bronze)\b/i;

  it("is mentioned without any word about a result", () => {
    const about2026 = texts.filter(([, text]) => /2026|Kazan/.test(text));
    expect(about2026.length).toBeGreaterThan(4);
    for (const [at, text] of about2026) expect(text, at).not.toMatch(RESULT);
  });

  it("never says finalist or won anywhere on the page", () => {
    for (const [at, text] of texts) expect(text, at).not.toMatch(/\bfinal|\bwon\b|winner/i);
  });
});

describe("search result texts of the two new pages", () => {
  it("fit the space Google gives them", () => {
    for (const page of ["/products", "/success-stories"].map(getPage)) {
      expect(page.title.length, page.title).toBeLessThanOrEqual(60);
      expect(page.description.length, page.description).toBeGreaterThanOrEqual(140);
      expect(page.description.length, page.description).toBeLessThanOrEqual(155);
    }
  });

  it("say who, what and where in the first 40 to 60 words", () => {
    const count = (s) => s.split(/\s+/).length;
    const { hero, blockCode } = siteContent.products;
    for (const intro of [successStories.hero.intro, hero.subtitle, `${hero.subtitle} ${blockCode.whenNotLive.heroNote}`]) {
      expect(count(intro)).toBeGreaterThanOrEqual(40);
      expect(count(intro)).toBeLessThanOrEqual(60);
    }
  });
});
