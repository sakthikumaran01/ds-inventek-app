import { describe, it, expect } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import ProductsPage from "../ProductsPage";
import LedDemo from "@/components/products/LedDemo";
import rawContent from "@/data/content.json";
import { siteContent } from "@/lib/programme";

const { products } = siteContent;
const withLive = (live) => ({ ...products, blockCode: { ...products.blockCode, live } });
const show = (live) => render(<ProductsPage content={withLive(live)} />).container;
const blockLinks = (container) => [...container.querySelectorAll("a")].filter((a) => a.href.includes("blockcode"));

describe("DS Block Code on /products", () => {
  it("has no link while it is not live, only its address as text and a WhatsApp button", () => {
    const container = show(false);
    expect(blockLinks(container)).toEqual([]);
    expect(container.textContent).toContain("blockcode.dsinventek.com");
    expect(within(container.querySelector("#block-code")).getByText("Coming soon")).toBeInTheDocument();
    const button = within(container.querySelector("#block-code")).getByRole("link", { name: "Tell me when it opens" });
    expect(button.href).toMatch(/^https:\/\/wa\.me\/\d+\?text=.*DS%20Block%20Code/);
  });

  it("changes its label and button by itself when it goes live", () => {
    const section = show(true).querySelector("#block-code");
    expect(section.textContent).not.toMatch(/coming soon|Tell me when/i);
    expect(screen.getByRole("link", { name: "Open DS Block Code" })).toHaveAttribute("href", "https://blockcode.dsinventek.com");
    expect(within(section).getByText("Live")).toBeInTheDocument();
  });

  it("is live now, switched by one word in content.json", () => {
    expect(rawContent.products.blockCode.live).toBe(true);
    expect(products.blockCode.honest).toBe("Next: tests with real robots.");
  });

  it("promises nothing that the app cannot do yet", () => {
    expect(show(true).querySelector("#block-code").textContent).not.toMatch(/your robot'|works with your|tested in schools|one-click|upload|rating/i);
  });
});

describe("DS SimBoard on /products", () => {
  it("is linked with clear words and described honestly", () => {
    const container = show(true);
    for (const name of ["Open DS SimBoard", "Open the DS SimBoard circuit simulator"]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", "https://simulator.dsinventek.com");
    }
    expect(within(container.querySelector("#simboard")).getByText("Live")).toBeInTheDocument();
    for (const words of ["computer or a tablet", "Running your own Arduino code online is coming", "not exactly the same as real parts"]) {
      expect(container.textContent).toContain(words);
    }
    expect(container.textContent).not.toMatch(/\bfree\b|₹|revolutionary|cutting-edge|unlock|empower/i);
  });
});

describe("Robotic Sports Simulator on /products", () => {
  it("is coming soon: future words, a WhatsApp button, no date, no price, no promise about physics", () => {
    const section = show(true).querySelector("#robotic-sports");
    expect(within(section).getByText("Coming soon")).toBeInTheDocument();
    expect(within(section).getByRole("link", { name: "Tell me when it opens" }).href).toMatch(/^https:\/\/wa\.me\/919894664933\?text=.*Robotic%20Sports%20Simulator/);
    expect(section.textContent).toMatch(/You will drive/);
    expect(section.textContent).toMatch(/It will have/);
    expect(section.textContent).not.toMatch(/\b20\d\d\b|₹|price|physics|realistic|free/i);
  });

  it("stands beside the two live tools in the comparison and the four steps", () => {
    const container = show(true);
    const rows = within(container.querySelector("#which-first")).getAllByRole("row");
    expect(within(rows[0]).getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["DS SimBoard", "DS Block Code", "Robotic Sports Simulator"]);
    expect(within(rows.at(-1)).getAllByRole("cell").map((c) => c.textContent)).toEqual(["Live", "Live", "Coming soon"]);
    const steps = within(container.querySelector(`[aria-label="${products.bridge.label}"]`)).getAllByRole("listitem");
    expect(steps.map((li) => li.querySelector("a").textContent)).toEqual(["DS SimBoard", "DS Block Code", "Robotic Sports Simulator", "Our courses"]);
  });
});

describe("LedDemo", () => {
  const slider = () => screen.getByRole("slider", { name: "Voltage" });
  const knob = () => screen.getByRole("slider", { name: "Voltage knob" });
  const set = (volts) => fireEvent.change(slider(), { target: { value: String(volts) } });
  const current = () => screen.getByTestId("led-current").textContent;
  const says = (words) => expect(screen.getByRole("status")).toHaveTextContent(words);

  it("glows, reaches its limit, burns out and stays burnt until there is a new LED", () => {
    render(<LedDemo text={products.ledDemo} />);
    expect(screen.getByText("Simplified demo")).toBeInTheDocument();
    expect(current()).toBe("10 mA");
    set(1);
    expect(current()).toBe("0 mA");
    says("No light yet");
    set(4);
    expect(current()).toBe("20 mA");
    says("close to its limit");
    expect(slider()).toHaveAttribute("aria-valuetext", "4.0 volts. Current 20 milliamps.");
    set(4.1);
    expect(current()).toBe("0 mA");
    says("burned out: 21 mA is too much");
    set(3);
    expect(current()).toBe("0 mA");
    expect(slider()).toHaveAttribute("aria-valuetext", "3.0 volts. The LED is burnt out.");
    fireEvent.click(screen.getByRole("button", { name: "Put in a new LED" }));
    expect(current()).toBe("10 mA");
    says("The LED glows");
  });

  it("shows the lesson: at full voltage only the 470 Ω resistor saves the LED", () => {
    render(<LedDemo text={products.ledDemo} />);
    set(9);
    says("70 mA is too much");
    // Another resistor brings a new LED, and keeps the voltage.
    fireEvent.click(screen.getByRole("radio", { name: "220 Ω" }));
    says("31.8 mA is too much");
    fireEvent.click(screen.getByRole("radio", { name: "470 Ω" }));
    expect(current()).toBe("14.9 mA");
    says("the LED survives. This resistor lets only 14.9 mA through");
  });

  it("has one voltage for the knob and the slider", () => {
    render(<LedDemo text={products.ledDemo} />);
    fireEvent.keyDown(knob(), { key: "ArrowUp" });
    expect(slider()).toHaveValue("3.1");
    fireEvent.keyDown(knob(), { key: "PageDown" });
    expect(knob()).toHaveAttribute("aria-valuenow", "2.1");
    fireEvent.keyDown(knob(), { key: "Home" });
    fireEvent.keyDown(knob(), { key: "ArrowLeft" });
    expect(slider()).toHaveValue("0");
    set(3.5);
    expect(knob()).toHaveAttribute("aria-valuetext", "3.5 volts. Current 15 milliamps.");
  });
});
