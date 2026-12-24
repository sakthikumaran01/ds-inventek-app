import { describe, it, expect } from "vitest";
import { LED, ledCurrent, ledState, toVolts } from "../ledDemo";

const steps = Array.from({ length: LED.maxVolts / LED.step + 1 }, (_, i) => toVolts(i * LED.step));

describe("the LED demo on /products", () => {
  it("calculates (voltage − 2 V) ÷ resistor, and no current below 2 V", () => {
    const expected = {
      100: { 0: 0, 1.9: 0, 2: 0, 2.1: 1, 3: 10, 4: 20, 4.1: 21, 5: 30, 9: 70 },
      220: { 0: 0, 2: 0, 3: 4.5, 5: 13.6, 6.4: 20, 6.5: 20.5, 7: 22.7, 9: 31.8 },
      470: { 0: 0, 2: 0, 3: 2.1, 5: 6.4, 7: 10.6, 9: 14.9 },
    };
    for (const [ohms, row] of Object.entries(expected)) {
      for (const [volts, milliamps] of Object.entries(row)) expect(ledCurrent(Number(volts), Number(ohms)), `${volts} V, ${ohms} Ω`).toBe(milliamps);
    }
  });

  it("lets 100 Ω and 220 Ω burn the LED, and 470 Ω save it at every voltage", () => {
    const burnsAt = (ohms) => steps.find((volts) => ledState(ledCurrent(volts, ohms)) === "burnt");
    expect(LED.resistors.map(burnsAt)).toEqual([4.1, 6.5, undefined]);
  });

  it("rises with the voltage and falls with the resistor", () => {
    for (const ohms of LED.resistors) {
      steps.slice(1).forEach((volts, i) => expect(ledCurrent(volts, ohms)).toBeGreaterThanOrEqual(ledCurrent(steps[i], ohms)));
    }
    for (const volts of steps.filter((v) => v > 2.1)) expect(ledCurrent(volts, 100)).toBeGreaterThan(ledCurrent(volts, 470));
  });

  it("glows up to 20 mA and burns out above", () => {
    expect([0, 0.1, 10, 16, 17, 20, 20.1, 40].map(ledState)).toEqual(["off", "on", "on", "on", "limit", "limit", "burnt", "burnt"]);
  });

  it("keeps the controls between 0 and 9 V, in clean steps", () => {
    expect([-3, 0.04, 2.349, 8.96, 40].map(toVolts)).toEqual([0, 0, 2.3, 9, 9]);
    expect(steps.every((v) => String(v).length <= 3)).toBe(true);
  });
});
