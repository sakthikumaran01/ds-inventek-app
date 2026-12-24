/**
 * The LED demo on /products: a power supply, a resistor and an LED on a bench at
 * night. The page tells it what to show with `set`; the numbers come from
 * lib/ledDemo.js. Nothing is drawn while nothing moves.
 */
import { breathe, createStage, DOT, GLOW, play, SMOKE } from "./engine";
import { ledGlass, ledInside, resistor, RINGS } from "./parts";
import { clamp, curve, ease, mix, path, place, round, Shape } from "./shape";

const FLAT = -Math.PI / 2, FRONT = Math.PI / 2;
const BOX = { x: -3.75, z: -0.75, w: 3.7, h: 2.9, d: 2.3 };
const FACE = BOX.z + BOX.d / 2;
const KNOB = [BOX.x - 0.8, 1.0, FACE + 0.08];
const LED_AT = { x: 3.95, y: 0.5, z: -0.35, s: 1.5 };
const LIGHT = [LED_AT.x, LED_AT.y + 0.82 * LED_AT.s, LED_AT.z];
const RES = { x: 0.62, y: 1.12, z: -0.3, s: 1.42 };
const PLUS = [BOX.x + 0.42, 0.72, FACE + 0.3], MINUS = [BOX.x + 1.3, 0.72, FACE + 0.3];
const R = 0.1;

const RED = curve([PLUS, [PLUS[0] + 0.1, 0.66, FACE + 0.75], [-2.7, 0.14, FACE + 1.3], [-1.75, 0.1, 0.95], [-1.25, 0.5, 0.2], [RES.x - 1.62, RES.y, RES.z]], 12);
const BLUE = curve([[RES.x + 1.62, RES.y, RES.z], [2.55, 0.62, 0.05], [2.75, 0.13, 0.55], [3.2, 0.12, 0.75], [LED_AT.x - 0.42, 0.34, LED_AT.z + 0.62]], 12);
const BLACK = curve([[LED_AT.x + 0.42, 0.34, LED_AT.z + 0.62], [4.75, 0.13, 1.1], [4.2, 0.1, 1.95], [2.2, 0.1, 2.35], [-0.2, 0.1, 2.1], [-1.55, 0.13, 1.75], [MINUS[0] + 0.12, 0.5, FACE + 0.72], MINUS], 12);
const LINES = [path(RED), path(BLUE), path(BLACK)];

const angleOf = (volts) => ((volts / 9) * 270 - 135) * (Math.PI / 180);

async function build(stage, fonts) {
  const table = new Shape(), things = new Shape(), knob = new Shape(), inside = new Shape(), glass = new Shape(), crack = new Shape();
  table.use("#0d1939", { rough: 0.34 }).at(0, -0.1, 0.4, 0, FLAT).plate(round([[-9, -6], [9, -6], [9, 6], [-9, 6]], 1, 6), 0.2, 0.05);
  table.use("#1b2d60", { rough: 0.5 });
  for (let i = -8; i <= 8; i++) table.at(i, 0.005, 0.4).strip(0.026, 11.6);
  for (let i = -5; i <= 6; i++) table.at(0, 0.005, i).strip(17.6, 0.026);

  // The power supply: shell, dark front, feet, slots, handle
  const { x, z, w, h, d } = BOX;
  things.use("#e6ebf5", { rough: 0.38 }).at(x, 0.12 + h / 2, z).box(w, h, d, 0.16, 3);
  things.use("#0c1432", { rough: 0.45 }).at(x, 0.12 + h / 2, FACE - 0.02).box(w - 0.26, h - 0.28, 0.1, 0.05);
  things.use("#ff5a1f", { rough: 0.4 }).at(x, 0.28, FACE + 0.035).box(w - 0.5, 0.045, 0.03, 0.012, 1);
  things.use("#10182f", { rough: 0.8 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) things.at(x + a * (w / 2 - 0.4), 0, z + b * (d / 2 - 0.35)).rod(0.18, 0.14, 0.03, 16);
  for (let i = 0; i < 7; i++) things.at(x + w / 2, 1.2 + i * 0.19, z - 0.15).box(0.02, 0.07, 1.2, 0.008, 1);
  things.use("#c7d0df", { rough: 0.25, metal: 0.85 }).at().tube(curve([[x - 1.2, h + 0.08, z], [x - 1.15, h + 0.36, z], [x - 0.8, h + 0.46, z], [x + 0.8, h + 0.46, z], [x + 1.15, h + 0.36, z], [x + 1.2, h + 0.08, z]], 8), 0.075, 12);
  things.use("#050912", { rough: 0.15 }).at(x, 2.24, FACE + 0.035).box(w - 0.62, 1.02, 0.06, 0.03);
  // Two sockets
  for (const [[px, py], color] of [[PLUS, "#e02a1c"], [MINUS, "#222b45"]]) {
    things.use("#8e9ab0", { rough: 0.3, metal: 0.9 }).at(px, py, FACE + 0.03, 0, FRONT).rod(0.24, 0.06, 0.02, 24);
    things.use(color, { rough: 0.3 }).at(px, py, FACE + 0.07, 0, FRONT).rod(0.18, 0.28, 0.05, 24);
  }
  await breathe();

  // Cables, with a plug or a clip where they end
  things.use("#e02a1c", { rough: 0.32 }).at().tube(RED, R, 14);
  things.use("#f0611f", { rough: 0.32 }).at().tube(BLUE, R, 14);
  things.use("#202a48", { rough: 0.32 }).at().tube(BLACK, R, 14);
  for (const s of [-1, 1]) {
    const px = RES.x + s * 1.62;
    things.use("#dfe6f2", { rough: 0.4 }).at(px, 0, RES.z).rod(0.3, 0.1, 0.03, 28);
    things.use("#c7d0df", { rough: 0.22, metal: 0.95 }).at(px, 0.06, RES.z).rod(0.075, RES.y, 0.03, 18);
    things.use(s < 0 ? "#e02a1c" : "#f0611f", { rough: 0.32 }).at(px, RES.y - 0.17, RES.z).rod(0.15, 0.34, 0.05, 22);
  }
  // The LED holder
  const L = LED_AT;
  things.use("#e6ebf5", { rough: 0.4 }).at(L.x, 0.25, L.z).box(1.9, 0.5, 1.2, 0.1);
  things.use("#0c1432", { rough: 0.5 }).at(L.x, 0.5, L.z).rod(0.98, 0.05, 0.02, 40);
  for (const [s, color] of [[-1, "#f0611f"], [1, "#202a48"]]) {
    things.use("#8e9ab0", { rough: 0.3, metal: 0.9 }).at(L.x + s * 0.42, 0.34, L.z + 0.58, 0, FRONT).rod(0.17, 0.05, 0.02, 20);
    things.use(color, { rough: 0.32 }).at(L.x + s * 0.42, 0.34, L.z + 0.6, 0, FRONT).rod(0.13, 0.16, 0.04, 20);
  }
  inside.on([0, 0, 0], ledInside);
  ledGlass(glass.at());
  // Cracks in the burnt glass, just above its surface
  crack.use("#d9c2bd", { rough: 0.5, glow: 0.35 });
  const onDome = (a, y) => { const r = y < 0.92 ? 0.506 : Math.sqrt(Math.max(0, 0.506 ** 2 - (y - 0.92) ** 2)); return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  for (const line of [[[-0.5, 1.34], [-0.2, 1.2], [-0.34, 1.06], [0.02, 0.9], [-0.12, 0.72], [0.12, 0.5]], [[0.02, 0.9], [0.4, 0.96], [0.62, 0.82]], [[-0.34, 1.06], [-0.72, 0.98], [-0.9, 0.8]], [[-0.12, 0.72], [-0.44, 0.58]]]) {
    crack.at().tube(curve(line.map(([a, y]) => onDome(a, y)), 5), 0.013, 5);
  }
  await breathe();

  // The knob: it turns around the axis that comes towards the visitor
  knob.use("#1a2446", { rough: 0.4 }).at(0, 0, -0.02, 0, FRONT).rod(0.6, 0.12, 0.04, 48);
  knob.use("#eef2fa", { rough: 0.3 }).at(0, 0, 0.08, 0, FRONT).rod(0.49, 0.4, 0.08, 48);
  knob.use("#cdd6e6", { rough: 0.45 });
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; knob.at(Math.cos(a) * 0.485, Math.sin(a) * 0.485, 0.25, 0, 0, a).box(0.045, 0.042, 0.26, 0.012, 1); }
  knob.use("#ff5a1f", { rough: 0.35, glow: 0.5 }).at(0, 0.27, 0.485).box(0.07, 0.34, 0.03, 0.012, 1);

  const display = stage.picture(768, 256, (pen, volts, milliamps, burnt) => {
    pen.textBaseline = "alphabetic";
    for (const [value, unit, name, from, color] of [[volts.toFixed(1), "V", "VOLTAGE", 30, "#45e6ff"], [milliamps.toFixed(1), "mA", "CURRENT", 366, burnt ? "#ff6a55" : "#ffd166"]]) {
      pen.fillStyle = color;
      pen.globalAlpha = 0.65;
      pen.font = `500 30px ${fonts.text}`;
      pen.fillText(name, from, 52);
      pen.globalAlpha = 1;
      pen.font = `400 136px ${fonts.mono}`;
      pen.fillText(value, from, 206);
      const wide = pen.measureText(value).width;
      pen.font = `500 52px ${fonts.text}`;
      pen.fillText(unit, from + wide + 12, 206);
    }
  });
  const resistors = {};
  for (const ohms of Object.keys(RINGS)) resistors[ohms] = stage.mesh(resistor(new Shape(), RINGS[ohms], { long: 0.55 }));
  return {
    table: stage.mesh(table), things: stage.mesh(things), knob: stage.mesh(knob), inside: stage.mesh(inside), glass: stage.mesh(glass), crack: stage.mesh(crack),
    screen: stage.mesh(new Shape().use("#fff", { rough: 0.25, glow: 1.6 }).card(w - 0.8, ((w - 0.8) * 256) / 768)), display, resistors,
  };
}

/** `s`: what the visitor chose and measured; `v`: the moving values between two states. */
function picture(meshes, s, v, tall) {
  const glows = [], lights = [], parts = [];
  const glow = (p, size, color, kind = GLOW, cover = 0) => glows.push(...p, size, ...color, cover, 0, 0, 0, kind);
  const b = v.bright;

  // Points of current on the cables
  if (v.flow > 0.02) for (const line of LINES) {
    const count = Math.round(line.length / 0.62);
    for (let i = 0; i < count; i++) {
      const { p } = line.at((i / count + v.moved / line.length) % 1), at = [p[0], p[1] + 0.06, p[2] + 0.09], k = Math.min(1, v.flow);
      glow(at, 0.24, [0.75 * k, 0.6 * k, 0.22 * k]);
      glow(at, 0.052, [1 * k, 0.95 * k, 0.75 * k], DOT);
    }
  }
  // The scale around the knob
  for (let i = 0; i <= 18; i++) {
    const a = angleOf(i / 2), on = i / 2 <= s.volts + 0.01 && s.volts > 0, big = i % 2 === 0;
    glow([KNOB[0] + Math.sin(a) * 0.74, KNOB[1] + Math.cos(a) * 0.74, FACE + 0.06], big ? 0.034 : 0.022, on ? [0.3, 0.9, 1] : [0.12, 0.17, 0.3], DOT, 1);
    if (on && big) glow([KNOB[0] + Math.sin(a) * 0.74, KNOB[1] + Math.cos(a) * 0.74, FACE + 0.08], 0.13, [0.08, 0.3, 0.36]);
  }
  // The LED's light, on everything around it
  if (b > 0.01) {
    glow(LIGHT, 2.7 + b * 1.5, [0.62 * b, 0.09 * b, 0.045 * b]);
    glow(LIGHT, 0.95, [0.95 * b, 0.36 * b, 0.22 * b]);
    glow(LIGHT, 0.34, [0.8 * b, 0.72 * b, 0.6 * b]);
    lights.push({ p: [LIGHT[0], LIGHT[1] + 0.1, LIGHT[2] + 0.3], color: [9.5 * b, 0.75 * b, 0.4 * b], reach: 7.5 }, { p: [LIGHT[0], 0.7, LIGHT[2] + 1.1], color: [2.6 * b, 0.22 * b, 0.12 * b], reach: 3.6 });
  }
  if (v.flash > 0.01) {
    glow(LIGHT, 5 * v.flash + 1, [1.2 * v.flash, 1.1 * v.flash, 0.9 * v.flash]);
    lights.push({ p: [LIGHT[0], LIGHT[1], LIGHT[2] + 0.6], color: [26 * v.flash, 22 * v.flash, 15 * v.flash], reach: 12 });
  }
  // Smoke: it rises, grows and disappears
  for (let i = 0; i < 16; i++) {
    const life = (v.since - 0.1 - i * 0.14) / 2.6;
    if (life <= 0 || life >= 1) continue;
    const sway = Math.sin(i * 2.4 + life * 3) * 0.2, k = Math.sin(Math.min(1, life * 1.35) * Math.PI) * 0.3;
    glow([LED_AT.x + sway + life * 0.35, LED_AT.y + 1.9 + life * 2.5, LED_AT.z + Math.cos(i * 1.7) * 0.12], 0.24 + life * 0.75, [0.5 * k, 0.54 * k, 0.62 * k], SMOKE, k);
  }
  for (let i = 0; i < 14; i++) { // sparks
    const life = v.since / (0.35 + (i % 4) * 0.1), a = i * 2.4;
    if (v.since > 0 && life < 1 && !v.calm) glow([LIGHT[0] + Math.cos(a) * life * 1.3, LIGHT[1] + 0.4 + life * (1.3 + (i % 3) * 0.4) - life * life * 1.6, LIGHT[2] + Math.sin(a) * life * 0.9], 0.05, [1 - life, 0.75 * (1 - life), 0.3 * (1 - life)], DOT);
  }
  if (s.burnt && v.since < 6) { const e = Math.exp(-v.since * 0.9) * 0.7; glow([LIGHT[0], LIGHT[1] - 0.1, LIGHT[2]], 0.5, [0.9 * e, 0.25 * e, 0.05 * e]); }

  const led = place(LED_AT.x, LED_AT.y + v.drop, LED_AT.z, -0.25, 0, 0, LED_AT.s), dark = s.burnt ? 1 : 0;
  parts.push(
    { mesh: meshes.things, m: place() },
    { mesh: meshes.knob, m: place(...KNOB, 0, 0, -v.angle) },
    { mesh: meshes.resistors[s.ohms], m: place(RES.x, RES.y + v.lift, RES.z, 0, 0.35, 0, RES.s), groups: { 6: [1, 1 - v.warm * 0.32, 1 - v.warm * 0.6, v.warm * 0.55] } },
    { mesh: meshes.inside, m: led, groups: dark ? { 4: [0.05, 0.05, 0.05, 0] } : { 4: [1, 1, 1, 0.1 + b * 9] } },
    { mesh: meshes.screen, m: place(BOX.x, 2.24, FACE + 0.072), picture: meshes.display },
    { mesh: meshes.glass, m: led, glass: true, see: dark ? 0.86 : 0.36 + b * 0.12, groups: { 5: dark ? [0.05, 0.13, 0.16, 0] : [1, 1, 1, 0.05 + b * 0.95] } },
  );
  if (dark) parts.push({ mesh: meshes.crack, m: led, noShadow: true, noMirror: true });
  if (v.warm > 0.05) glow([RES.x, RES.y, RES.z + 0.3], 1.3, [0.26 * v.warm, 0.1 * v.warm, 0.02 * v.warm]);
  if (v.warm > 0.05) lights.push({ p: [RES.x, RES.y - 0.55, RES.z + 0.5], color: [1.1 * v.warm, 0.45 * v.warm, 0.12 * v.warm], reach: 1.9 });

  const shake = [Math.sin(v.since * 71) * v.shake, Math.cos(v.since * 83) * v.shake];
  return {
    eye: [0.9 + shake[0], 5.6 + shake[1], 13], target: [0.02 + shake[0], tall ? 1.35 : 1.42, 0.3], fit: tall ? [11.6, 6.2] : [11.7, 6.4], exposure: 1.05, studio: 0.95,
    lamp: { from: [-0.42, 1, 0.52], color: [1.0, 1.05, 1.22], reach: 8.2, soft: 7, center: [0, 0.6, 0] }, sky: [0.17, 0.22, 0.36], floor: [0.05, 0.06, 0.12],
    parts, glows, lights, floorPart: { mesh: meshes.table, m: place(), fade: 9.4 }, mirror: 0.1,
    spots: [[BOX.x, BOX.z + 0.3, 2.3, 0.6], [LED_AT.x, LED_AT.z + 0.1, 1.3, 0.55], [RES.x - 1.62, RES.z, 0.55, 0.5], [RES.x + 1.62, RES.z, 0.55, 0.5], [RES.x, RES.z, 0.9, 0.3]],
  };
}

/**
 * Starts the bench on a canvas. `set({ volts, ohms, milliamps, burnt })` shows a
 * state; `knob()` tells where the knob is on the canvas: { x, y, r } as parts of its
 * width and height. `calm`: nothing moves by itself (reduced motion).
 */
export async function mountBench(canvas, { font = "sans-serif", mono = "monospace", calm = false, still = null, first = null, onReady } = {}) {
  const stage = createStage(canvas);
  if (!stage) return null;
  await stage.ready();
  const meshes = await build(stage, { text: font, mono });
  let s = { volts: 3, ohms: 100, milliamps: 10, burnt: false, ...first, ...still };
  const goal = () => ({ bright: s.burnt ? 0 : clamp(s.milliamps / 20) ** 1.1, warm: clamp((s.milliamps / 1000) ** 2 * s.ohms * 11), flow: s.milliamps > 0 ? 0.75 + 0.25 * clamp(s.milliamps / 20) : 0, angle: angleOf(s.volts) });
  const v = { ...goal(), moved: 0, flash: 0, shake: 0, since: s.burnt ? 1.35 : -1, drop: 0, lift: 0, calm };
  const show = () => meshes.display.update(s.volts, s.milliamps, s.burnt);
  const tall = () => canvas.clientHeight > canvas.clientWidth * 0.62;
  show();
  const draw = () => stage.draw(picture(meshes, s, v, tall()));
  const knob = () => {
    const [x, y] = stage.project(KNOB), [edge] = stage.project([KNOB[0] + 0.62, KNOB[1], KNOB[2]]);
    return { x, y, r: edge - x };
  };
  draw();
  if (still) return { knob, stop: stage.dispose };
  if (!(await stage.fast(draw))) { stage.dispose(); return null; }

  let time = 0;
  const run = play(canvas, stage, (step) => {
    time += step;
    const to = goal(), quick = calm ? 1 : Math.min(1, step * 14);
    // Close to its limit the LED flickers.
    const flicker = !calm && !s.burnt && s.milliamps > 16 ? 1 - Math.max(0, Math.sin(time * 47) * Math.sin(time * 31 + 2) * Math.sin(time * 13)) * 0.6 * ((s.milliamps - 15) / 5) : 1;
    v.bright = mix(v.bright, to.bright * flicker, calm ? 1 : Math.min(1, step * 30));
    v.warm = mix(v.warm, to.warm, calm ? 1 : Math.min(1, step * 2.2));
    v.flow = mix(v.flow, to.flow, quick);
    v.angle = mix(v.angle, to.angle, calm ? 1 : Math.min(1, step * 26));
    v.drop = mix(v.drop, 0, quick);
    v.lift = mix(v.lift, 0, quick);
    if (!calm) v.moved += step * (0.25 + s.milliamps * 0.19);
    if (s.burnt) v.since += calm ? 1 : step;
    v.flash = s.burnt && !calm ? Math.exp(-v.since * 11) : 0;
    v.shake = s.burnt && !calm ? Math.exp(-v.since * 7) * 0.09 : 0;
    draw();
    const settled = Math.abs(v.angle - to.angle) < 0.002 && Math.abs(v.bright - to.bright) < 0.004 && Math.abs(v.warm - to.warm) < 0.004 && v.drop + v.lift < 0.004 && v.flow < 0.02;
    return calm ? !settled && to.flow === 0 : !(settled && (!s.burnt || v.since > 6));
  });
  onReady?.(knob());
  return {
    knob,
    set(next) {
      if (next.burnt && (!s.burnt || next.burntAt !== s.burntAt)) v.since = 0;
      if (!next.burnt) { if (s.burnt) v.drop = calm ? 0 : 1.1; v.since = -1; }
      if (next.ohms !== s.ohms) v.lift = calm ? 0 : 0.7;
      s = { ...s, ...next };
      show();
      run.wake();
    },
    stop() { run.stop(); stage.dispose(); },
  };
}
