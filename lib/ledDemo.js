/**
 * The numbers behind the LED demo on /products. A red LED uses 2 V; the rest of
 * the voltage pushes the current through the resistor the visitor has chosen.
 * 100 Ω burns the LED above 4 V, 220 Ω above 6.4 V, 470 Ω never does.
 */
export const LED = { usesVolts: 2, resistors: [100, 220, 470], safeMilliamps: 20, maxVolts: 9, step: 0.1, startVolts: 3, gauge: 40 };

/** Current in mA for a voltage and a resistor, rounded to 0.1 mA. None below 2 V. */
export function ledCurrent(volts, ohms) {
  return Math.max(0, Math.round(((volts - LED.usesVolts) / ohms) * 10000) / 10);
}

/** What the LED does at a current: "off", "on", "limit" (close to 20 mA) or "burnt". */
export function ledState(milliamps) {
  if (milliamps <= 0) return "off";
  if (milliamps > LED.safeMilliamps) return "burnt";
  return milliamps > 0.8 * LED.safeMilliamps ? "limit" : "on";
}

/** A voltage the controls can stand on: between 0 and 9 V, in steps of 0.1 V. */
export const toVolts = (value) => Math.round(Math.min(LED.maxVolts, Math.max(0, value)) / LED.step) / 10;
