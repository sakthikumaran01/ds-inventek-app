import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { contactEvent, speedEvent, trackEvent } from "../analytics";
import { assistantFrom, GA_SCRIPT } from "../gaScript";

describe("visits from AI assistants", () => {
  it.each([
    ["", "?utm_source=chatgpt.com", "chatgpt"],
    ["https://chatgpt.com/", "", "chatgpt"],
    ["https://www.perplexity.ai/search/x", "", "perplexity"],
    ["https://gemini.google.com/app", "", "gemini"],
    ["https://claude.ai/chat/1", "", "claude"],
    ["https://copilot.microsoft.com/", "", "copilot"],
    ["https://chat.deepseek.com/", "", "deepseek"],
    ["https://www.google.com/", "?utm_source=newsletter", ""],
    ["https://notchatgpt.com/", "", ""],
    ["", "?utm_source=constructor", ""],
  ])("referrer %s and address %s give %s", (referrer, search, expected) => {
    expect(assistantFrom(referrer, search)).toBe(expected);
  });
});

describe("events", () => {
  beforeEach(() => { window.gtag = vi.fn(); window.sessionStorage.clear(); });
  afterEach(() => { delete window.gtag; });

  it("adds the assistant to a later form, WhatsApp or call event", () => {
    trackEvent("generate_lead", { form: "contact" });
    expect(window.gtag).toHaveBeenLastCalledWith("event", "generate_lead", { form: "contact" });
    window.sessionStorage.setItem("ai_assistant", "chatgpt");
    trackEvent("call_click", { location: "footer" });
    expect(window.gtag).toHaveBeenLastCalledWith("event", "call_click", { location: "footer", ai_assistant: "chatgpt" });
  });

  it("the script in the page runs and records the assistant", () => {
    window.history.pushState({}, "", "/courses?utm_source=chatgpt.com");
    delete window.dataLayer;
    new Function(`${GA_SCRIPT}\nwindow.gtag = gtag;`)();
    expect(window.dataLayer.map((args) => args[1])).toEqual(["default", expect.any(Date), "", "ai_assistant_visit"]);
    expect([...window.dataLayer[0]]).toEqual(["consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }]);
    expect(window.sessionStorage.getItem("ai_assistant")).toBe("chatgpt");
    // Reloading the same page does not count the visit again.
    new Function(GA_SCRIPT)();
    expect(window.dataLayer.filter((args) => args[1] === "ai_assistant_visit")).toHaveLength(1);
    window.history.pushState({}, "", "/");
  });

  it("recognises WhatsApp and phone links, and sends no number", () => {
    const link = (href, location) => {
      const a = document.createElement("a");
      a.href = href;
      if (location) a.dataset.location = location;
      return a;
    };
    expect(contactEvent(link("tel:+910000000000", "footer"))).toEqual({ name: "call_click", params: { location: "footer", page: "/" } });
    expect(contactEvent(link("https://wa.me/910000000000?text=hi"))).toEqual({ name: "whatsapp_click", params: { location: "page", page: "/" } });
    const footer = document.createElement("footer");
    footer.dataset.location = "footer";
    footer.append(link("https://wa.me/910000000000"));
    expect(contactEvent(footer.firstChild).params.location).toBe("footer");
    expect(contactEvent(link("/courses"))).toBeNull();
    expect(contactEvent(null)).toBeNull();
  });
});

describe("speed of real visits", () => {
  it("sends LCP, INP and CLS, and nothing else", () => {
    expect(speedEvent({ name: "LCP", value: 1834.6, id: "v3-1", rating: "good", navigationURL: "http://localhost:3000/courses?utm_source=x" })).toEqual({
      name: "LCP",
      params: { value: 1835, metric_id: "v3-1", metric_rating: "good", page: "/courses", non_interaction: true },
    });
    expect(speedEvent({ name: "CLS", value: 0.0123, id: "v3-2", rating: "good" }).params).toMatchObject({ value: 12, page: "/" });
    expect(speedEvent({ name: "TTFB", value: 1 })).toBeNull();
  });
});
