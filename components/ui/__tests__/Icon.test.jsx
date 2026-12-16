import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import Icon, { ICONS } from "../Icon";
import content from "@/data/content.json";
import { getLevelNumber, getLevelBadgeClass, getLevelIconName } from "@/lib/utils";

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u;

/** Every "icon" value anywhere in content.json. */
function collectIcons(node, found = []) {
  if (Array.isArray(node)) node.forEach((n) => collectIcons(n, found));
  else if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      if (key === "icon" && typeof value === "string") found.push(value);
      else collectIcons(value, found);
    }
  }
  return found;
}

describe("Icon", () => {
  it("renders an svg sized to the text, hidden from screen readers, in brand orange", () => {
    const { container } = render(<Icon name="trophy" />);
    const svg = container.querySelector("svg");

    expect(svg).not.toBeNull();
    expect(svg.getAttribute("width")).toBe("1em");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("class")).toContain("ds-icon--accent");
  });

  it("supports the bright tone for dark backgrounds and inherit for coloured badges", () => {
    const { container: bright } = render(<Icon name="mail" tone="bright" />);
    const { container: inherit } = render(<Icon name="mail" tone="inherit" />);

    expect(bright.querySelector("svg").getAttribute("class")).toContain("ds-icon--bright");
    expect(inherit.querySelector("svg").getAttribute("class")).not.toMatch(/ds-icon--/);
  });

  it("shows an unknown name as text instead of silently dropping it", () => {
    const { container } = render(<Icon name="not-an-icon" />);
    expect(container.textContent).toBe("not-an-icon");
  });
});

describe("content.json icons", () => {
  it("names only icons that exist in the icon set", () => {
    const icons = collectIcons(content);
    expect(icons.length).toBeGreaterThan(20);
    expect(icons.filter((name) => !ICONS[name])).toEqual([]);
  });

  it("contains no emoji, which render differently on every device", () => {
    expect(JSON.stringify(content)).not.toMatch(EMOJI);
  });
});

describe("course level helpers", () => {
  it.each([
    ["Level 1", 1, "level-1", "sprout"],
    ["Beginner", 1, "level-1", "sprout"],
    ["Level 2", 2, "level-2", "cpu"],
    ["Intermediate", 2, "level-2", "cpu"],
    ["Level 3", 3, "level-3", "rocket"],
    ["Advanced", 3, "level-3", "rocket"],
  ])("%s → level %i", (level, number, badgeClass, iconName) => {
    expect(getLevelNumber(level)).toBe(number);
    expect(getLevelBadgeClass(level)).toBe(badgeClass);
    expect(getLevelIconName(level)).toBe(iconName);
  });

  it("covers every level used by a course", () => {
    for (const course of content.courses.list) {
      expect(ICONS[getLevelIconName(course.level)]).toBeDefined();
    }
  });
});
