/**
 * The white robot of DS Block Code, drawn new in 3D. It drives in the opening scene
 * and in the Block Code demo. It looks along +x and stands on y = 0.
 * Groups: 1 = light bar and headlights, 2 = the eyes on its display.
 */
import { mul, place, round, Shape } from "./shape";

const FLAT = -Math.PI / 2;
export const WHEEL = { r: 0.46, z: 0.86 };

export function robotShapes({ shell = "#f4f7fc", trim = "#14265c", accent = "#ff5a1f", pcb = "#1767c4" } = {}) {
  const outline = (g) => round([[-1.12 - g, -0.64 - g], [0.5 + g * 0.6, -0.64 - g], [1.04 + g, -0.34 - g * 0.6], [1.04 + g, 0.34 + g * 0.6], [0.5 + g * 0.6, 0.64 + g], [-1.12 - g, 0.64 + g]], 0.14, 5);
  const body = new Shape();
  // Chassis: a dark tray, the white shell, a dark line between them
  body.use("#0c1636", { rough: 0.5 }).at(0, 0.36, 0, 0, FLAT).plate(outline(-0.04), 0.2, 0.04);
  body.use(trim, { rough: 0.35 }).at(0, 0.5, 0, 0, FLAT).plate(outline(0.035), 0.1, 0.035);
  body.use(shell, { rough: 0.28 }).at(0, 0.68, 0, 0, FLAT).plate(outline(0), 0.34, 0.09);
  // Circuit board with chip, pins and a socket
  body.use(pcb, { rough: 0.4 }).at(-0.72, 0.875, 0).box(0.52, 0.05, 0.86, 0.02, 1);
  body.use("#10141f", { rough: 0.35 }).at(-0.7, 0.925, 0.04).box(0.22, 0.06, 0.22, 0.015, 1);
  body.use("#e8b84a", { rough: 0.3, metal: 1 });
  for (let i = 0; i < 9; i++) for (const x of [-0.93, -0.51]) body.at(x, 0.915, -0.34 + i * 0.085).box(0.03, 0.05, 0.03, 0.006, 1);
  body.use("#dfe6f2", { rough: 0.4 }).at(-1.02, 0.94, 0).box(0.12, 0.12, 0.24, 0.02, 1);
  // Display with two eyes
  body.use("#0a0f1c", { rough: 0.12 }).at(-0.03, 0.88, 0).box(0.56, 0.07, 0.62, 0.035);
  body.use("#5be7ff", { rough: 0.4, glow: 1, group: 2 });
  for (const z of [-0.14, 0.14]) body.at(0.02, 0.918, z).box(0.2, 0.012, 0.1, 0.006, 1);
  // Light bar on one side, sensor and buzzer on the other
  body.use("#2b3a63", { rough: 0.4 }).at(-0.03, 0.865, -0.46).box(0.5, 0.05, 0.15, 0.025);
  body.use("#eaf6ff", { rough: 0.3, glow: 1, group: 1 }).at(-0.03, 0.89, -0.46).box(0.42, 0.05, 0.08, 0.025);
  body.use("#c3cddd", { rough: 0.25, metal: 0.6 }).at(-0.17, 0.85, 0.46).rod(0.085, 0.07, 0.03, 18);
  body.use("#141a2c", { rough: 0.4 }).at(0.1, 0.85, 0.46).rod(0.1, 0.1, 0.02, 18);
  // Orange lines towards the nose
  body.use(accent, { rough: 0.35 });
  for (const s of [-1, 1]) body.at(0.72, 0.857, s * 0.37, s * -0.52).box(0.46, 0.022, 0.05, 0.01, 1).at(1.075, 0.6, s * 0.18).box(0.02, 0.05, 0.16, 0.008, 1);
  // Distance sensor: two round eyes at the front
  body.use(pcb, { rough: 0.4 }).at(0.93, 0.98, 0).box(0.07, 0.3, 0.76, 0.02, 1);
  body.use(trim, { rough: 0.4 }).at(0.86, 0.9, 0).box(0.1, 0.12, 0.5, 0.02, 1);
  for (const z of [-0.2, 0.2]) {
    body.use("#dbe2ec", { rough: 0.22, metal: 0.95 }).at(0.96, 0.98, z, 0, 0, FLAT).lathe([[0.135, 0], [0.135, 0.17], [0.12, 0.185], [0.105, 0.17], [0.1, 0.13]], 24);
    body.use("#39435a", { rough: 0.7 }).at(0.96, 0.98, z, 0, 0, FLAT).lathe([[0.1, 0.13], [0, 0.13]], 24);
  }
  // Headlights, motors, front ball
  body.use("#ffffff", { rough: 0.2, glow: 1, group: 1 });
  for (const s of [-1, 1]) body.at(0.82, 0.62, s * 0.55, s * -0.52).box(0.18, 0.09, 0.035, 0.015);
  body.use(accent, { rough: 0.4 });
  for (const s of [-1, 1]) body.at(-0.12, 0.44, s * 0.66).box(0.3, 0.2, 0.16, 0.04);
  body.use("#b9c3d3", { rough: 0.2, metal: 0.9 }).at(0.72, 0.13, 0).ball(0.13, 16);

  // One wheel, its axle along z
  const wheel = new Shape();
  wheel.use("#161b2b", { rough: 0.85 }).at(0, 0, 0, 0, Math.PI / 2).lathe([[0.27, -0.13], [0.38, -0.15], [0.43, -0.12], [0.445, 0], [0.43, 0.12], [0.38, 0.15], [0.27, 0.13]], 36);
  wheel.use("#1d2438", { rough: 0.85 });
  for (let i = 0; i < 20; i++) for (const s of [-1, 1]) {
    const a = ((i + (s > 0 ? 0.5 : 0)) / 20) * Math.PI * 2;
    wheel.at(Math.cos(a) * 0.44, Math.sin(a) * 0.44, s * 0.066, 0, 0, a).box(0.045, 0.085, 0.115, 0.012, 1);
  }
  for (const s of [-1, 1]) {
    wheel.use(accent, { rough: 0.35 }).at(0, 0, 0, 0, (s * Math.PI) / 2).lathe([[0, 0.09], [0.1, 0.1], [0.25, 0.07], [0.285, 0.12], [0.27, 0.05]].toReversed(), 32);
    wheel.use("#f4f7fc", { rough: 0.3 }).at(0, 0, 0, 0, (s * Math.PI) / 2).at(0, 0, 0, 0, (s * Math.PI) / 2).lathe([[0.1, 0.09], [0.1, 0.135], [0.08, 0.15], [0, 0.15]], 20);
    wheel.use("#0c1636", { rough: 0.6 });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; wheel.at(Math.cos(a) * 0.18, Math.sin(a) * 0.18, s * 0.093, 0, 0, a).box(0.075, 0.075, 0.02, 0.01, 1); }
  }
  return { body, wheel };
}

/**
 * The parts of one robot. `m`: where it stands; `turn`: [left, right] wheel angle;
 * `nod`: how far the body leans when it starts or stops.
 */
export function robotParts(meshes, { m, turn = [0, 0], nod = 0, bounce = 0, groups }) {
  return [
    { mesh: meshes.body, m: mul(m, place(0, bounce, 0, 0, 0, nod)), groups },
    ...[-1, 1].map((s, i) => ({ mesh: meshes.wheel, m: mul(m, place(-0.12, WHEEL.r, s * WHEEL.z, 0, 0, -turn[i])) })),
  ];
}
