import content from "@/data/content.json";
import { GRADE_OPTIONS, PHONE, WHATSAPP_NUMBER } from "@/lib/browserFacts.mjs";

describe("facts typed for the browser", () => {
  it("are the same as in data/content.json", () => {
    expect(PHONE).toBe(content.company.phone);
    expect(WHATSAPP_NUMBER).toBe(content.company.whatsappNumber);
    const [from, to] = content.programme.grades.match(/\d+/g);
    expect(GRADE_OPTIONS[0]).toBe(`Grade ${from}`);
    expect(GRADE_OPTIONS.at(-1)).toBe(`Grade ${to}`);
    expect(GRADE_OPTIONS).toHaveLength(to - from + 1);
  });
});
