import { describe, it, expect } from "vitest";
import { indianMobile, MOBILE_PATTERN } from "../phone";

// Browsers compile `pattern` with the v flag and match the whole value.
const field = new RegExp(`^(?:${MOBILE_PATTERN})$`, "v");

describe("Indian mobile numbers", () => {
  it.each(["9876543210", "98765 43210", "98765-43210", "+91 98765 43210", "+919876543210", "919876543210", "098765 43210", " 9876543210 "])(
    "accepts %s", (typed) => {
      expect(indianMobile(typed)).toBe("9876543210");
      expect(field.test(typed)).toBe(true);
    });

  it("keeps a number that itself starts with 91", () => {
    expect(indianMobile("9198765432")).toBe("9198765432");
  });

  it.each(["", "12345", "1234567890", "98765432101", "987654321", "call me", undefined])("refuses %s", (typed) => {
    expect(indianMobile(typed)).toBe("");
    expect(field.test(typed ?? "")).toBe(false);
  });
});
