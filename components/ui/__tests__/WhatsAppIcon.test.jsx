import fs from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import WhatsAppIcon from "../WhatsAppIcon";

const files = ["app", "components", "lib", "data"].flatMap((dir) =>
  fs.readdirSync(dir, { recursive: true }).map((f) => path.join(dir, String(f)))
    .filter((f) => /\.(jsx?|json|css)$/.test(f) && !f.includes("__tests__")));
const having = (find) => files.filter((f) => find.test(fs.readFileSync(f, "utf8")));

describe("WhatsAppIcon", () => {
  it("is the green bubble with a white edge and a white phone", () => {
    const { container } = render(<WhatsAppIcon />);
    expect([...container.querySelectorAll("path")].map((p) => p.getAttribute("fill"))).toEqual(["#fff", "#25D366", "#fff"]);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("is one shape in the colour of the text inside a button", () => {
    const { container } = render(<WhatsAppIcon sign />);
    expect([...container.querySelectorAll("path")].map((p) => p.getAttribute("fill"))).toEqual(["currentColor"]);
  });

  it("is drawn in one file only, and no WhatsApp button uses another icon", () => {
    expect(having(/M20\.463 3\.488|M17\.472 14\.382|M12\.05 21\.785/)).toEqual([path.join("components", "ui", "WhatsAppIcon.jsx")]);
    expect(having(/message-circle"[^\n]*WhatsApp/)).toEqual([]);
  });
});
