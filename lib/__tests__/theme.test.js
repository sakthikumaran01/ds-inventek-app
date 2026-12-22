import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "fs";
import path from "path";
import { THEME_COLORS, THEME_SCRIPT, applyTheme, chooseTheme, getSavedTheme, watchTheme } from "../theme";

const root = path.resolve(__dirname, "../..");
const css = fs.readFileSync(path.join(root, "app/theme.css"), "utf8");

/** Tokens of one block, with var() and rgb(R G B / a) worked out. */
function tokens(selector) {
  const start = css.indexOf(selector);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start)).replace(/\/\*[\s\S]*?\*\//g, "");
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));
}
const dark = tokens(":root,\n.theme-dark {");
const chosen = tokens(':root[data-theme="light"] {');
const device = tokens(":root:not([data-theme]) {");
const light = { ...dark, ...chosen };

function rgb(theme, value) {
  let v = value.startsWith("--") ? theme[value] : value;
  while (v.includes("var(")) v = v.replace(/var\((--[\w-]+)\)/g, (_, name) => theme[name]);
  if (v.startsWith("#")) return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1);
  const n = v.match(/[\d.]+/g).map(Number);
  return [n[0], n[1], n[2], n[3] ?? 1];
}
const over = ([r, g, b, a], under) => [r, g, b].map((c, i) => c * a + under[i] * (1 - a));
const luminance = (c) => {
  const [r, g, b] = c.map((x) => (x / 255 <= 0.04045 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
function contrast(theme, front, back) {
  const page = rgb(theme, "--bg-page");
  const under = over(rgb(theme, back), page);
  const [a, b] = [luminance(over(rgb(theme, front), under)), luminance(under)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

describe("theme colours", () => {
  it("keeps the two light blocks equal", () => {
    expect(Object.keys(chosen).length).toBeGreaterThan(40);
    expect(device).toEqual(chosen);
  });

  it("only overrides tokens that exist in dark", () => {
    expect(Object.keys(chosen).filter((name) => !(name in dark))).toEqual([]);
  });

  it("uses the page background for the browser toolbar", () => {
    const hex = (theme) => "#" + rgb(theme, "--bg-page").slice(0, 3).map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase();
    expect({ light: hex(light), dark: hex(dark) }).toEqual(THEME_COLORS);
  });

  for (const [name, theme] of [["dark", dark], ["light", light]]) {
    const surfaces = ["--bg-page", "--bg-card", "--bg-elevated", "--bg-deep"];
    it.each([
      ["--ink", 4.5, surfaces],
      ["--ink-muted", 4.5, surfaces],
      ["--ink-faint", 4.5, surfaces],
      ["--accent", 4.5, surfaces],
      ["--brand-orange-ink", 4.5, surfaces],
      ["--level-1-ink", 4.5, [...surfaces, "--label-solid"]],
      ["--level-2-ink", 4.5, [...surfaces, "--label-solid"]],
      ["--level-3-ink", 4.5, [...surfaces, "--label-solid"]],
      ["--level-sports-ink", 4.5, [...surfaces, "--label-solid"]],
      ["--error", 4.5, surfaces],
      ["--footer-ink", 4.5, ["--bg-deep"]],
      ["--ink-placeholder", 4.5, ["--field"]],
      ["--brand-orange", 3, surfaces],
      ["--border-input", 3, ["--field"]],
      ["--on-whatsapp", 4.5, ["--whatsapp"]],
      ["--error-box-ink", 4.5, ["--error-box"]],
      ["--on-cta", 4.5, ["#F26522"]],
      ["--on-action", 4.5, [name === "dark" ? "#22D3EE" : "#F26522"]],
      ["--on-action-invert", 4.5, [name === "dark" ? "#F4F8FF" : "#F26522"]],
    ])(`${name}: %s reaches %s:1`, (front, needed, backs) => {
      for (const back of backs) expect(contrast(theme, front, back), back).toBeGreaterThanOrEqual(needed);
    });
  }

  it("leaves no colour written directly in the styles of a component", () => {
    const files = [];
    const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).forEach((e) => {
      if (e.isDirectory()) walk(`${dir}/${e.name}`);
      else if (e.name.endsWith(".module.css")) files.push(`${dir}/${e.name}`);
    });
    walk("app");
    // Not the files directly in components/: those are unused old copies.
    fs.readdirSync(path.join(root, "components"), { withFileTypes: true })
      .filter((e) => e.isDirectory()).forEach((e) => walk(`components/${e.name}`));
    const unused = /RobotScene|CircuitPattern/;
    const found = files.filter((f) => !unused.test(f)).flatMap((f) =>
      fs.readFileSync(path.join(root, f), "utf8").split("\n")
        .filter((line) => !/mask|url\(/.test(line) && /#[0-9a-f]{3,8}\b|rgba?\(\s*\d/i.test(line))
        // The shade on photos is dark in both themes.
        .filter((line) => !line.includes("var(--shade)"))
        .map((line) => `${f}: ${line.trim()}`));
    expect(found).toEqual([]);
  });
});

describe("theme choice", () => {
  let deviceLight, listeners;
  const setDevice = (value) => { deviceLight = value; [...listeners].forEach((fn) => fn()); };
  const theme = () => document.documentElement.dataset.theme;
  const toolbar = () => document.querySelector("meta#theme-color")?.content.toUpperCase();

  beforeEach(() => {
    deviceLight = false;
    listeners = new Set();
    vi.stubGlobal("matchMedia", () => ({
      get matches() { return deviceLight; },
      addEventListener: (_, fn) => listeners.add(fn),
      removeEventListener: (_, fn) => listeners.delete(fn),
    }));
    chooseTheme(null);
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it("follows the device, also when it changes", () => {
    const stop = watchTheme();
    expect(theme()).toBe("dark");
    setDevice(true);
    expect(theme()).toBe("light");
    expect(toolbar()).toBeUndefined();
    stop();
    expect(listeners.size).toBe(0);
  });

  it("lets a saved choice win until it is cleared", () => {
    const stop = watchTheme();
    chooseTheme("light");
    expect([theme(), toolbar(), getSavedTheme()]).toEqual(["light", THEME_COLORS.light, "light"]);
    setDevice(true);
    setDevice(false);
    expect(theme()).toBe("light");
    chooseTheme(null);
    expect([theme(), toolbar(), getSavedTheme()]).toEqual(["dark", undefined, null]);
    stop();
  });

  it("still switches when the browser blocks storage", () => {
    for (const method of ["getItem", "setItem", "removeItem"]) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => { throw new Error("blocked"); });
    }
    applyTheme();
    expect(theme()).toBe("dark");
    chooseTheme("light");
    expect(theme()).toBe("light");
  });

  it("the script for the first paint gives the same result", () => {
    const run = () => { delete document.documentElement.dataset.theme; new Function(THEME_SCRIPT)(); return theme(); };
    expect(run()).toBe("dark");
    deviceLight = true;
    expect(run()).toBe("light");
    window.localStorage.setItem("theme", "dark");
    expect([run(), toolbar()]).toEqual(["dark", THEME_COLORS.dark]);
    window.localStorage.setItem("theme", "nonsense");
    expect(run()).toBe("light");
  });
});
