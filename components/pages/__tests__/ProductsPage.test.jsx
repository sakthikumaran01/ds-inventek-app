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
    const button = screen.getByRole("link", { name: "Tell me when it opens" });
    expect(button.href).toMatch(/^https:\/\/wa\.me\/\d+\?text=.*DS%20Block%20Code/);
  });

  it("changes its label and button by itself when it goes live", () => {
    const container = show(true);
    expect(container.textContent).not.toMatch(/coming soon|Tell me when/i);
    expect(screen.getByRole("link", { name: "Open DS Block Code" })).toHaveAttribute("href", "https://blockcode.dsinventek.com");
    expect(within(container.querySelector("#block-code")).getByText("Live")).toBeInTheDocument();
  });

  it("is switched by one true or false in content.json", () => {
    expect(rawContent.products.blockCode.live).toBeTypeOf("boolean");
  });
});

describe("DS SimBoard on /products", () => {
  it("is linked with clear words and described honestly", () => {
    const container = show(false);
    for (const name of ["Open DS SimBoard", "Open the DS SimBoard circuit simulator"]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", "https://simulator.dsinventek.com");
    }
    for (const words of ["Live, pilot version", "computer or a tablet", "still to come", "not exactly the same as real parts"]) {
      expect(container.textContent).toContain(words);
    }
    expect(container.textContent).not.toMatch(/\bfree\b|₹|revolutionary|cutting-edge|unlock|empower/i);
  });
});

describe("LedDemo", () => {
  const slider = () => screen.getByRole("slider", { name: /Voltage/ });
  const set = (volts) => fireEvent.change(slider(), { target: { value: String(volts) } });
  const current = () => screen.getByTestId("led-current").textContent;

  it("glows, reaches its limit, burns out and stays burnt until Reset", () => {
    render(<LedDemo text={products.ledDemo} />);
    expect(screen.getByText("Simplified demo")).toBeInTheDocument();
    expect(current()).toBe("10 mA");
    set(1);
    expect(current()).toBe("0 mA");
    expect(screen.getByRole("status")).toHaveTextContent("No light yet");
    set(4);
    expect(current()).toBe("20 mA");
    expect(screen.getByRole("status")).toHaveTextContent("close to its limit");
    expect(slider()).toHaveAttribute("aria-valuetext", "4.0 volts. Current 20 milliamps.");
    set(4.1);
    expect(current()).toBe("0 mA");
    expect(screen.getByRole("status")).toHaveTextContent("burned out: 21 mA is too much");
    set(3);
    expect(current()).toBe("0 mA");
    expect(slider()).toHaveAttribute("aria-valuetext", "3.0 volts. The LED is burnt out.");
    fireEvent.click(screen.getByRole("button", { name: /Reset/ }));
    expect(current()).toBe("10 mA");
    expect(screen.getByRole("status")).toHaveTextContent("The LED glows");
  });
});
