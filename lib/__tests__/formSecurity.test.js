import { describe, it, expect, beforeEach } from "vitest";
import {
  escapeHtml,
  cleanText,
  sanitizeFields,
  isValidEmail,
  safeHttpUrl,
  displayName,
  takeRateLimitSlot,
  resetRateLimits,
} from "../formSecurity";

describe("escapeHtml", () => {
  it("neutralises markup and attribute-breaking characters", () => {
    expect(escapeHtml(`<img src=x onerror="alert('x')">&`)).toBe(
      "&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;"
    );
  });

  it("treats null/undefined as an empty string", () => {
    expect(escapeHtml(undefined)).toBe("");
    expect(escapeHtml(null)).toBe("");
  });
});

describe("cleanText", () => {
  it("returns an empty string for non-string input", () => {
    expect(cleanText({ length: 99 })).toBe("");
    expect(cleanText(["a"])).toBe("");
    expect(cleanText(42)).toBe("");
  });

  it("flattens line breaks in single-line fields so they cannot split a mail header", () => {
    expect(cleanText("Demo\r\nBcc: victim@example.com")).toBe("Demo Bcc: victim@example.com");
  });

  it("keeps line breaks in multiline fields and caps length", () => {
    expect(cleanText("line one\r\nline two", { multiline: true })).toBe("line one\nline two");
    expect(cleanText("x".repeat(50), { max: 10 })).toHaveLength(10);
  });
});

describe("sanitizeFields", () => {
  it("returns cleaned raw values alongside HTML-escaped ones", () => {
    const { raw, html } = sanitizeFields(
      { name: "  A & B <b>  ", extra: "ignored" },
      { name: { max: 100 }, missing: { max: 10 } }
    );
    expect(raw).toEqual({ name: "A & B <b>", missing: "" });
    expect(html).toEqual({ name: "A &amp; B &lt;b&gt;", missing: "" });
  });
});

describe("isValidEmail", () => {
  it("accepts ordinary addresses", () => {
    expect(isValidEmail("asha.rao+robotics@example.co.in")).toBe(true);
  });

  it("rejects anything that could address more than one recipient", () => {
    expect(isValidEmail("a@example.com, b@example.com")).toBe(false);
    expect(isValidEmail("a@example.com;b@example.com")).toBe(false);
    expect(isValidEmail("Name <a@example.com>")).toBe(false);
    expect(isValidEmail("a@example.com b@example.com")).toBe(false);
  });

  it("rejects malformed and non-string values", () => {
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
    expect(isValidEmail(undefined)).toBe(false);
  });
});

describe("safeHttpUrl", () => {
  it("passes http(s) links through", () => {
    expect(safeHttpUrl("https://example.com/cv.pdf")).toBe("https://example.com/cv.pdf");
  });

  it("rejects script and data URLs and plain text", () => {
    expect(safeHttpUrl("javascript:alert(1)")).toBe("");
    expect(safeHttpUrl("data:text/html,<script>1</script>")).toBe("");
    expect(safeHttpUrl("my portfolio")).toBe("");
  });
});

describe("displayName", () => {
  it("keeps real-looking names, including non-Latin scripts", () => {
    expect(displayName("Asha Rao")).toBe("Asha Rao");
    expect(displayName("D'Souza-Kumar Jr.")).toBe("D'Souza-Kumar Jr.");
    expect(displayName("சக்தி குமரன்")).toBe("சக்தி குமரன்");
  });

  it("drops text that is not a name (links, promos)", () => {
    expect(displayName("Visit http://spam.example now")).toBe("");
    expect(displayName("WIN ₹50,000 @ spam.example")).toBe("");
  });
});

describe("takeRateLimitSlot", () => {
  beforeEach(() => resetRateLimits());

  it("allows up to the limit, then blocks until the window passes", () => {
    const t0 = 1_000_000;
    expect(takeRateLimitSlot("k", 2, 1000, t0)).toBe(true);
    expect(takeRateLimitSlot("k", 2, 1000, t0 + 1)).toBe(true);
    expect(takeRateLimitSlot("k", 2, 1000, t0 + 2)).toBe(false);
    expect(takeRateLimitSlot("k", 2, 1000, t0 + 1001)).toBe(true);
  });

  it("tracks keys independently", () => {
    expect(takeRateLimitSlot("a", 1, 1000)).toBe(true);
    expect(takeRateLimitSlot("b", 1, 1000)).toBe(true);
    expect(takeRateLimitSlot("a", 1, 1000)).toBe(false);
  });
});
