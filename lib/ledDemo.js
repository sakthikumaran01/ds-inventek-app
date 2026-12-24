/**
 * The numbers behind the LED demo on /products. A red LED uses 2 V; the rest of
 * the voltage pushes the current through a 100 Ω resistor.
 */
export const LED = { usesVolts: 2, ohms: 100, safeMilliamps: 20, maxVolts: 6, step: 0.1, startVolts: 3 };

/** Current in mA for a voltage, rounded to 0.1 mA. None below 2 V. */
export function ledCurrent(volts) {
  return Math.max(0, Math.round(((volts - LED.usesVolts) / LED.ohms) * 10000) / 10);
}

/** What the LED does at a current: "off", "on", "limit" (close to 20 mA) or "burnt". */
export function ledState(milliamps) {
  if (milliamps <= 0) return "off";
  if (milliamps > LED.safeMilliamps) return "burnt";
  return milliamps > 0.8 * LED.safeMilliamps ? "limit" : "on";
}
