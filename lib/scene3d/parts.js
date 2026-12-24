/** Electronic parts and code blocks, drawn for the scenes on /products. */
import { curve, round } from "./shape";

/** The colour rings of a real resistor with 5 % tolerance. */
export const RINGS = { 100: ["#7a4a21", "#15120f", "#7a4a21", "#c9a227"], 220: ["#c8281e", "#c8281e", "#7a4a21", "#c9a227"], 470: ["#e9c51d", "#6d3fb0", "#7a4a21", "#c9a227"] };

/** Metal inside an LED: two posts, the cup with the chip, and the thin wire. Group 4 is the chip. */
export function ledInside(shape) {
  const metal = { rough: 0.25, metal: 1 };
  shape.use("#c9d1de", metal);
  shape.at(-0.15, 0.02, 0).box(0.13, 0.62, 0.05, 0.02, 1).at(-0.1, 0.62, 0, 0, 0, 0).box(0.34, 0.2, 0.06, 0.04, 1);
  shape.at(-0.1, 0.62, 0).lathe([[0.05, 0.02], [0.2, 0.2], [0.17, 0.2], [0.08, 0.1], [0, 0.1]], 22);
  shape.at(0.2, 0.02, 0).box(0.09, 0.66, 0.05, 0.02, 1).at(0.17, 0.72, 0).box(0.14, 0.12, 0.05, 0.03, 1);
  shape.use("#ffd27a", { rough: 0.4, glow: 1, group: 4 }).at(-0.1, 0.735, 0).box(0.1, 0.04, 0.1, 0.01, 1);
  shape.use("#e8c878", metal).at(0, 0, 0).tube(curve([[-0.08, 0.75, 0], [0.02, 0.88, 0], [0.17, 0.77, 0]], 6), 0.008, 5);
  return shape;
}

/** The coloured glass. It stands on y = 0; the light sits at 0.78. */
export function ledGlass(shape, color = "#ff2d1f") {
  const dome = Array.from({ length: 10 }, (_, i) => { const a = (i / 9) * (Math.PI / 2); return [Math.cos(a) * 0.5, 0.92 + Math.sin(a) * 0.5]; });
  dome.at(-1)[0] = 0;
  return shape.use(color, { rough: 0.08, glow: 1, group: 5 }).lathe([[0, 0], [0.6, 0], [0.62, 0.03], [0.62, 0.13], [0.6, 0.16], [0.5, 0.17], ...dome], 40);
}

/** A resistor lying along x, its middle at 0. `rings`: four colours. Group 6 is its body, so that it can get warm. */
export function resistor(shape, rings, { body = "#e3c59a", long = 1 } = {}) {
  const r = (x) => { const a = Math.abs(x) / 0.62; return a > 0.62 ? 0.25 : 0.215; };
  const flat = -Math.PI / 2;
  const outline = [[0, -0.66], [0.1, -0.655], [0.2, -0.62], [0.245, -0.54], [0.25, -0.44], [0.235, -0.37], [0.215, -0.32], [0.215, 0.32], [0.235, 0.37], [0.25, 0.44], [0.245, 0.54], [0.2, 0.62], [0.1, 0.655], [0, 0.66]];
  shape.use(body, { rough: 0.32, glow: 1, group: 6 }).at(0, 0, 0, 0, 0, flat).lathe(outline, 32);
  rings.forEach((color, i) => {
    const x = [-0.45, -0.2, 0.0, 0.45][i], w = 0.052, at = r(x) + 0.004;
    shape.use(color, i === 3 ? { rough: 0.25, metal: 0.9, group: 0 } : { rough: 0.35 }).at(x, 0, 0, 0, 0, flat).lathe([[at - 0.02, -w - 0.004], [at, -w], [at, w], [at - 0.02, w + 0.004]], 32);
  });
  shape.use("#c9d1de", { rough: 0.25, metal: 1 });
  for (const s of [-1, 1]) shape.at(s > 0 ? 0.6 : -0.6 - long, 0, 0, 0, 0, flat).lathe([[0.034, 0], [0.034, long]], 10);
  return shape;
}

/** The outline of a block of DS Block Code: a notch on top, the same shape as a tongue below. */
export function blockOutline(w, h, { notch = true, tongue = true, r = 0.08, unit = 1 } = {}) {
  const x = -w / 2, y = -h / 2, n = [0.3, 0.42, 0.62, 0.74].map((v) => v * unit), d = 0.13 * unit;
  const corner = round([[x, y], [w / 2, y], [w / 2, h / 2], [x, h / 2]], r, 3);
  const [a, b, c, e] = [corner.slice(0, 4), corner.slice(4, 8), corner.slice(8, 12), corner.slice(12)];
  const low = tongue ? [[x + n[0], y], [x + n[1], y - d], [x + n[2], y - d], [x + n[3], y]] : [];
  const top = notch ? [[x + n[3], h / 2], [x + n[2], h / 2 - d], [x + n[1], h / 2 - d], [x + n[0], h / 2]] : [];
  return [...a, ...low, ...b, ...c, ...top, ...e];
}

/** The group colours of DS Block Code. */
export const BLOCK = { start: "#7A44DF", move: "#1062BB", light: "#9E1895", sense: "#0A8188", control: "#228519", run: "#ff7a33" };
