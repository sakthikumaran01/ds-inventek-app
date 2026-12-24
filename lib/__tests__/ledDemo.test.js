import { describe, it, expect } from "vitest";
import { LED, ledCurrent, ledState } from "../ledDemo";

describe("the LED demo on /products", () => {
  it("calculates (voltage − 2 V) ÷ 100 Ω, and no current below 2 V", () => {
    const expected = { 0: 0, 1.9: 0, 2: 0, 2.1: 1, 3: 10, 3.5: 15, 4: 20, 4.1: 21, 5: 30, 6: 40 };
    for (const [volts, milliamps] of Object.entries(expected)) expect(ledCurrent(Number(volts)), `${volts} V`).toBe(milliamps);
  });

  it("gives whole numbers at every step of the slider", () => {
    for (let i = 0; i <= LED.maxVolts / LED.step; i++) {
      const milliamps = ledCurrent(Number((i * LED.step).toFixed(1)));
      expect(milliamps, `step ${i}`).toBe(Math.max(0, i - 20));
    }
  });

  it("glows up to 20 mA and burns out above", () => {
    expect([0, 0.1, 10, 16, 17, 20, 20.1, 40].map(ledState)).toEqual(["off", "on", "on", "on", "limit", "limit", "burnt", "burnt"]);
  });
});
