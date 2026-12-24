/**
 * The opening scene of /products: one light and one robot, 13 seconds, then again.
 * The light leaves a battery, an LED glows, the light runs on under four blocks that
 * snap together, wakes the robot, and the robot drives into a small arena.
 */
import { breathe, createStage, DOT, GLOW, play, RING } from "./engine";
import { BLOCK, blockOutline, ledGlass, ledInside, resistor, RINGS } from "./parts";
import { robotParts, robotShapes, WHEEL } from "./robot";
import { clamp, curve, ease, light, mix, path, place, round, Shape } from "./shape";

const LENGTH = 13, STILL = 11, FLAT = -Math.PI / 2;
const LED_AT = [-1.75, 0.42, -2.35], STACK = [2.55, 0, -2.75], DOCK = [-3.55, 2.35], ARENA = [1.75, 2.05], RING_R = 2.45;

const LOOKS = {
  dark: { bench: "#0c1a3c", side: "#0a1230", line: "#1b2d5e", lamp: [0.98, 1.08, 1.32], sky: [0.2, 0.26, 0.42], floor: [0.05, 0.07, 0.14], exposure: 1.02, studio: 0.9, track: [0.16, 0.8, 1], shade: 0.5 },
  light: { bench: "#e6ecf7", side: "#c3cfe4", line: "#d3dcec", lamp: [1.62, 1.55, 1.45], sky: [0.42, 0.48, 0.6], floor: [0.25, 0.27, 0.34], exposure: 0.92, studio: 1, track: [0.05, 0.5, 0.95], shade: 0.42 },
};

const lift = (points, y) => points.map(([x, z]) => [x, y, z]);
const WIRE_PLUS = curve([[-4.0, 0.5, -3.05], [-3.55, 0.75, -2.6], [-3.05, 0.62, -2.1], [-2.78, 0.44, -2.02]], 10);
const WIRE_MINUS = curve([[LED_AT[0] + 0.22, 0.44, -1.75], [-2.3, 0.62, -1.35], [-3.4, 0.34, -1.35], [-4.35, 0.6, -2.05], [-4.35, 0.5, -2.5]], 10);
const TRACK_A = path(curve(lift([[LED_AT[0], -1.62], [LED_AT[0], -1.2], [-1.3, -0.98], [0, -0.98], [1.6, -0.98], [2.55, -1.2], [STACK[0], -1.75]], 0.045), 12));
const TRACK_B = path(curve(lift([[STACK[0] + 0.5, -1.75], [STACK[0] + 0.5, -1.0], [2.5, -0.62], [1.4, -0.52], [-1, -0.52], [-2.9, -0.5], [DOCK[0], -0.1], [DOCK[0], 0.6], [DOCK[0], 1.2]], 0.045), 12));
const DRIVE = path(curve([[DOCK[0], DOCK[1]], [-2.6, DOCK[1]], [-1.6, 2.2], [-0.4, 2.05], [0.8, 2.02], ARENA].map(([x, z]) => [x, 0, z]), 12));

const WORDS = [["when start", BLOCK.start, 2.9], ["repeat 4 times", BLOCK.control, 3.3], ["move forward 40 cm", BLOCK.move, 3.9], ["turn right 90 °", BLOCK.move, 3.2]];
const HIGH = 0.72;

async function build(stage, font) {
  const robot = robotShapes();
  await breathe();
  const bench = new Shape(), things = new Shape(), glass = new Shape(), rim = new Shape(), gate = new Shape();
  // The bench, with a dark groove for the light. Group 3 is its top, group 7 its side.
  const plan = (w, d, r) => round([[-w, -d], [w, -d], [w, d], [-w, d]], r, 8);
  bench.use("#ffffff", { rough: 0.5, group: 3 }).at(0, -0.17, 0, 0, FLAT).plate(plan(5.55, 4.75, 0.9), 0.34, 0.1);
  bench.use("#ffffff", { rough: 0.45, group: 7 }).at(0, -0.5, 0, 0, FLAT).plate(plan(5.42, 4.62, 0.85), 0.36, 0.12);
  bench.use("#ffffff", { rough: 0.6, group: 2 });
  for (let i = -5; i <= 5; i++) bench.at(i, 0.006, 0).strip(0.034, 8.7);
  for (let i = -4; i <= 4; i++) bench.at(0, 0.006, i).strip(10.3, 0.034);
  for (const { at, length } of [TRACK_A, TRACK_B]) {
    const steps = Math.ceil(length * 5);
    const line = Array.from({ length: steps + 1 }, (_, i) => { const { p } = at(i / steps); return [p[0], 0, p[2]]; });
    bench.use("#0a1330", { rough: 0.35 }).at().tube(line, 0.062, 8);
  }

  await breathe();

  // Battery box with two cells
  things.use("#141c33", { rough: 0.45 }).at(-4.15, 0.24, -2.95).box(1.5, 0.44, 1.35, 0.1);
  for (const z of [-3.25, -2.66]) {
    things.use("#17275e", { rough: 0.3 }).at(-4.62, 0.5, z, 0, 0, FLAT).rod(0.25, 0.62, 0.02);
    things.use("#ff7a2e", { rough: 0.3 }).at(-4.0, 0.5, z, 0, 0, FLAT).rod(0.25, 0.4, 0.02);
    things.use("#d6dde8", { rough: 0.2, metal: 1 }).at(-3.62, 0.5, z, 0, 0, FLAT).rod(0.09, 0.09, 0.02, 16);
  }
  // Breadboard
  things.use("#f6f8fc", { rough: 0.5 }).at(-2.05, 0.2, -2.35).box(2.5, 0.36, 1.7, 0.06);
  things.use("#cfd8e6", { rough: 0.6 }).at(-2.05, 0.385, -2.35).box(2.3, 0.02, 0.09, 0.01, 1);
  things.use("#2a3350", { rough: 0.8 });
  for (let i = 0; i < 13; i++) for (const z of [-0.7, -0.52, -0.34, -0.17, 0.17, 0.34, 0.52, 0.7]) things.at(-3.13 + i * 0.18, 0.378, -2.35 + z).box(0.062, 0.012, 0.062, 0.004, 1);
  things.on([-2.62, 0.62, -2.35, 0, 0, 0, 0.72], (s) => resistor(s, RINGS[100], { long: 0.2 }));
  // Cables
  things.use("#d9271c", { rough: 0.35 }).at().tube(WIRE_PLUS, 0.06, 12);
  things.use("#1a2136", { rough: 0.35 }).at().tube(WIRE_MINUS, 0.06, 12);
  things.on([...LED_AT, 0, 0, 0, 0.82], ledInside);
  ledGlass(glass.at(...LED_AT, 0, 0, 0, 0.82));
  // A stand for the blocks
  things.use("#dfe6f2", { rough: 0.35 }).at(STACK[0] + 0.1, 0.1, STACK[2] + 0.35).box(3.6, 0.2, 1.1, 0.09);
  things.use("#ff5a1f", { rough: 0.35 }).at(STACK[0] + 0.1, 0.17, STACK[2] + 0.88).box(3.2, 0.05, 0.05, 0.02, 1);
  things.use("#aebbd2", { rough: 0.25, metal: 0.8 });
  for (const x of [-0.9, 1.1]) things.at(STACK[0] + x, 0.1, STACK[2] - 0.12, 0, -0.2).rod(0.07, 3.1, 0.03, 14);
  await breathe();
  // The robot's dock
  things.use("#1b2850", { rough: 0.4 }).at(DOCK[0], 0, DOCK[1]).rod(1.42, 0.05, 0.03, 56);
  things.use("#5c79c9", { rough: 0.4 }).at(DOCK[0], 0.051, DOCK[1]).lathe([[1.2, 0.004], [1.16, 0.004]], 56);
  // The arena: dark floor, round wall with a light on top, open on the left
  things.use("#101a3e", { rough: 0.62 }).at(ARENA[0], 0, ARENA[1]).rod(RING_R, 0.045, 0.02, 64);
  things.use("#ff5a1f", { rough: 0.4 }).at(ARENA[0], 0.046, ARENA[1]).lathe([[1.12, 0.004], [1.05, 0.004]], 56);
  things.use("#e8eefb", { rough: 0.4 }).at(ARENA[0], 0.046, ARENA[1]).lathe([[0.2, 0.004], [0, 0.004]], 24);
  const wall = 44, open = (a) => Math.abs(a - Math.PI) < 0.42;
  for (let i = 0; i < wall; i++) {
    const a = ((i + 0.5) / wall) * Math.PI * 2, x = ARENA[0] + Math.cos(a) * RING_R, z = ARENA[1] + Math.sin(a) * RING_R;
    if (open(a)) continue;
    things.use("#24366f", { rough: 0.35 }).at(x, 0.2, z, -a).box(0.12, 0.4, 0.365, 0.02);
    rim.use("#8fe9ff", { rough: 0.4, glow: 1, group: 1 }).at(x, 0.42, z, -a).box(0.07, 0.05, 0.355, 0.012, 1);
  }
  for (const s of [-1, 1]) {
    const a = Math.PI + s * 0.47;
    things.use("#e8eefb", { rough: 0.3 }).at(ARENA[0] + Math.cos(a) * RING_R, 0, ARENA[1] + Math.sin(a) * RING_R).rod(0.13, 0.72, 0.04, 20);
    rim.use("#ff7a33", { rough: 0.4, glow: 1, group: 2 }).at(ARENA[0] + Math.cos(a) * RING_R, 0.72, ARENA[1] + Math.sin(a) * RING_R).rod(0.1, 0.1, 0.04, 20);
  }
  gate.use("#ff7a33", { rough: 0.35, glow: 0.3 }).at(0, 0, 0.98).box(0.09, 0.11, 1.98, 0.04);
  gate.use("#ffffff", { rough: 0.35 });
  for (let i = 0; i < 4; i++) gate.at(0, 0, 0.35 + i * 0.44).box(0.095, 0.115, 0.17, 0.04);

  await breathe();

  const blocks = WORDS.map(([words, color, w], i) => {
    const shape = new Shape().use(color, { rough: 0.3 }).plate(blockOutline(w, HIGH, { notch: i > 0, tongue: i < 3, r: 0.12 }), 0.42, 0.06);
    const frame = new Shape().use(BLOCK.run, { rough: 0.4, glow: 1.3 }).plate(blockOutline(w + 0.18, HIGH + 0.18, { notch: false, tongue: false, r: 0.18 }), 0.3, 0.05);
    const label = stage.picture(640, 96, (pen) => {
      pen.font = `600 56px ${font}`;
      pen.textBaseline = "middle";
      pen.fillStyle = "#fff";
      const [, before, number, after] = /^(.*?)(\d+)?( .*)?$/.exec(words).map((t) => t || "");
      let x = 6;
      if (!number) { pen.fillText(words, x, 52); return; }
      pen.fillText(before, x, 52);
      x += pen.measureText(before).width;
      const wide = pen.measureText(number).width + 40;
      pen.beginPath();
      pen.roundRect(x, 14, wide, 70, 35);
      pen.fill();
      pen.fillStyle = "#0b1640";
      pen.fillText(number, x + 20, 52);
      pen.fillStyle = "#fff";
      pen.fillText(after, x + wide, 52);
    });
    label.update();
    return { mesh: stage.mesh(shape), frame: stage.mesh(frame), label, w };
  });
  return {
    robot: { body: stage.mesh(robot.body), wheel: stage.mesh(robot.wheel) },
    bench: stage.mesh(bench), things: stage.mesh(things), glass: stage.mesh(glass), rim: stage.mesh(rim), gate: stage.mesh(gate),
    card: stage.mesh(new Shape().use("#fff", { rough: 0.4, glow: 0.12 }).card(3.6, 0.54)), blocks,
  };
}

/** Everything that depends on the time. Used by the moving scene and by the still picture. */
function picture(meshes, t, theme, tilt) {
  const look = LOOKS[theme], glows = [], lights = [];
  const glow = (p, size, color, kind = GLOW, axis = [0, 0, 0], cover = 0) => glows.push(...p, size, ...color, cover, ...axis, kind);
  const night = 1 - ease(t, 11.7, 12.9); // the lights go down before it begins again

  // 1. The battery, the cables and the LED
  const flow = ease(t, 0.3, 0.9) * night;
  for (const [line, from] of [[path(WIRE_PLUS), 0], [path(WIRE_MINUS), 0.9]]) for (let i = 0; i < 6; i++) {
    const k = (i / 6 + t * 0.42) % 1;
    if (t > 0.3 + from + k * 0.7) { const { p } = line.at(k); glow([p[0], p[1] + 0.05, p[2]], 0.12, [1 * flow, 0.95 * flow, 0.75 * flow], GLOW); glow([p[0], p[1] + 0.06, p[2]], 0.035, [flow, flow, flow], DOT); }
  }
  const led = ease(t, 1.1, 1.7) * night;
  const at = [LED_AT[0], LED_AT[1] + 0.66, LED_AT[2]];
  if (led > 0) {
    // On a light page the glow has to colour what is behind it: light alone would only turn it white.
    glow(at, 1.9, [0.95 * led, 0.16 * led, 0.08 * led], GLOW, [0, 0, 0], theme === "dark" ? 0 : led);
    glow(at, 0.5, [1 * led, 0.6 * led, 0.42 * led]); lights.push({ p: at, color: [3.2 * led, 0.35 * led, 0.18 * led], reach: 3.6 });
  }

  // 2. The light in its track
  const run = (track, a, b) => {
    const head = ease(t, a, b), steps = Math.round(track.length * 7);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      if (k > head) break;
      const { p, d } = track.at(k), pulse = 0.72 + 0.28 * Math.sin(k * track.length * 2.2 - t * 5), s = pulse * night;
      const over = [p[0], 0.085, p[2]];
      glow(over, 0.05, look.track.map((c) => c * s * 0.62), DOT, d.map((x) => x * 0.34), theme === "dark" ? 0 : s * 0.62);
      if (i % 2 === 0) glow(over, 0.42, look.track.map((c) => c * s * (theme === "dark" ? 0.36 : 0.22)));
    }
    if (head > 0 && head < 1) { const { p } = track.at(head); glow([p[0], 0.12, p[2]], 0.55, [0.7, 0.95, 1]); lights.push({ p: [p[0], 0.4, p[2]], color: look.track.map((c) => c * 1.6), reach: 2.4 }); }
  };
  run(TRACK_A, 1.7, 3.1);
  run(TRACK_B, 5.2, 6.6);

  // 3. The blocks
  const parts = [];
  const frameAt = Math.floor((t - 4.95) / 0.38);
  meshes.blocks.forEach(({ mesh, frame, label, w }, i) => {
    const fall = clamp((t - 2.35 - i * 0.62) / 0.5), away = ease(t, 11.9 + (3 - i) * 0.12, 12.6 + (3 - i) * 0.12);
    if (!fall || away === 1) return;
    const drop = (1 - (1 - fall) ** 3) - 1, snap = Math.sin(Math.max(0, t - 2.85 - i * 0.62) * 22) * Math.exp(-Math.max(0, t - 2.85 - i * 0.62) * 9) * 0.05;
    const y = 2.92 - i * (HIGH + 0.012) - drop * 1.7 + snap + away * 1.6;
    const left = STACK[0] - 1.45 + (i > 1 ? 0.42 : i > 0 ? 0.2 : 0);
    const m = place(left + w / 2, y + 0.18, STACK[2] + 0.16 - (y - 1) * 0.2, 0.0, -0.2, (1 - fall) * (i % 2 ? 0.22 : -0.22));
    const alpha = Math.min(1, fall * 2.4) * (1 - away);
    const on = (p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
    const moved = (x, yy, z) => { const p = on([x, yy, z]); const o = [...m]; o[12] = p[0]; o[13] = p[1]; o[14] = p[2]; return o; };
    parts.push({ mesh, m, alpha }, { mesh: meshes.card, m: moved(-w / 2 + 0.24 + 1.8, -0.02, 0.216), picture: label, alpha });
    if (frameAt === i) parts.push({ mesh: frame, m: moved(0, 0, -0.03), noShadow: true });
    const hit = t - 2.85 - i * 0.62;
    if (i && hit > 0 && hit < 0.35) glow(on([-w / 2 + 0.55, HIGH / 2, 0.3]), 0.3 + hit * 2.4, [0.9 * (1 - hit / 0.35), 0.95 * (1 - hit / 0.35), 1 - hit / 0.35], RING);
  });

  // 4. The robot wakes and drives
  const wake = ease(t, 6.5, 7) * night, out = ease(t, 7.15, 9.35), back = ease(t, 11.6, 12.9), k = out - back;
  const { p, d } = DRIVE.at(clamp(k, 0.0001, 0.9999));
  const spin = ease(t, 9.35, 10.85) * Math.PI * 2 + 0.95 * (ease(t, 9.35, 10.85) - ease(t, 11.3, 11.9)), heading = Math.atan2(d[2], d[0]) + spin;
  const speed = (ease(t + 0.05, 7.15, 9.35) - ease(t - 0.05, 7.15, 9.35)) * 10;
  const roll = (k * DRIVE.length) / WHEEL.r, extra = (spin * WHEEL.z) / WHEEL.r, scale = 0.86;
  const hop = Math.sin(clamp((t - 6.5) / 0.45) * Math.PI) * 0.09;
  parts.push(...robotParts(meshes.robot, {
    m: place(p[0], 0.04, p[2], -heading, 0, 0, scale), turn: [roll / scale + extra, roll / scale - extra], bounce: hop, nod: (t < 8.2 ? 1 : -1) * Math.min(0.05, speed * 0.02),
    groups: { 1: [1, 1, 1, wake * 1.7], 2: [1, 1, 1, wake * (t % 3.1 > 3 ? 0.1 : 1.5)] },
  }));
  if (wake > 0) {
    const nose = (far, y, side = 0) => [p[0] + Math.cos(heading) * far - Math.sin(heading) * side, y, p[2] + Math.sin(heading) * far + Math.cos(heading) * side];
    for (const s of [-0.45, 0.45]) glow(nose(0.95, 0.58, s), 0.42, [0.8 * wake, 0.9 * wake, 1 * wake]);
    lights.push({ p: nose(1.6, 1), color: [1.7 * wake, 1.9 * wake, 2.2 * wake], reach: 3.2 });
    // the ring of light under the robot while it stands in its dock
    const ring = wake * (1 - ease(t, 7.6, 8.4) + ease(t, 12.6, 12.9));
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; glow([DOCK[0] + Math.cos(a) * 1.28, 0.07, DOCK[1] + Math.sin(a) * 1.28], 0.03, look.track.map((c) => c * ring), DOT, [-Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2]); }
  }

  // 5. The arena answers
  const show = ease(t, 8.3, 9.2) * night;
  if (show > 0) {
    lights.push({ p: [ARENA[0] + 1.4, 1.5, ARENA[1] - 1.5], color: [0.5 * show, 1.5 * show, 2.2 * show], reach: 4.2 }, { p: [ARENA[0] - 1.2, 1.3, ARENA[1] + 1.7], color: [2.3 * show, 0.8 * show, 0.25 * show], reach: 3.6 });
    for (let i = 0; i < 26; i++) { const a = ((i + 0.5) / 26) * Math.PI * 2; if (Math.abs(a - Math.PI) > 0.42) glow([ARENA[0] + Math.cos(a) * RING_R, 0.45, ARENA[1] + Math.sin(a) * RING_R], 0.42, look.track.map((c) => c * show * (theme === "dark" ? 0.3 : 0.16))); }
    for (let i = 0; i < 22; i++) { // small lights rise when the robot turns
      const born = 9.3 + (i % 11) * 0.09, life = (t - born) / 1.5, a = i * 2.4;
      if (life > 0 && life < 1) glow([ARENA[0] + Math.cos(a) * (1.2 + life * 0.7), 0.3 + life * (1.2 + (i % 5) * 0.22), ARENA[1] + Math.sin(a) * (1.2 + life * 0.7)], 0.06, (i % 2 ? [1, 0.5, 0.15] : [0.3, 0.85, 1]).map((c) => c * (1 - life) * night), DOT);
    }
  }
  const lifted = ease(t, 7.2, 7.8) - ease(t, 12.6, 12.95), ga = Math.PI - 0.47;
  const post = [ARENA[0] + Math.cos(ga) * RING_R, 0.5, ARENA[1] - Math.sin(ga) * RING_R];
  parts.push({ mesh: meshes.gate, m: place(...post, 0, -lifted * 1.25) });

  const on = [show * 1.5, wake * 1.4];
  parts.push(
    { mesh: meshes.things, m: place(), groups: { 4: [1, 1, 1, led * 5], 6: [1, 1, 1, 0] } },
    { mesh: meshes.rim, m: place(), groups: { 1: [1, 1, 1, 0.08 + on[0]], 2: [1, 1, 1, 0.1 + on[1]] }, noShadow: true },
    { mesh: meshes.glass, m: place(), glass: true, see: 0.42, groups: { 5: [1, 1, 1, led * 1.5] } },
  );
  // Placed so that the whole bench stays in the picture, also when the pointer turns it.
  const eye = [-3.04 + tilt[0] * 1.3, 11.06 - tilt[1] * 0.9, 12.91];
  return {
    eye, target: [0.48, -0.24, 0.61], fit: [13.5, 11.5], exposure: look.exposure, studio: look.studio,
    lamp: { from: [-0.55, 1, 0.3], color: look.lamp, reach: 7.6, soft: 6, center: [0, 0, 0] }, sky: look.sky, floor: look.floor,
    groups: { 2: [...light(look.line), 1], 3: [...light(look.bench), 1], 7: [...light(look.side), 1] },
    floorPart: { mesh: meshes.bench, m: place() }, parts, lights, glows,
    spots: [[p[0], p[2], 1.05, 0.62], [LED_AT[0] - 0.3, LED_AT[2], 1.5, look.shade], [-4.15, -2.95, 1.1, look.shade], [STACK[0], STACK[2] + 0.3, 1.7, look.shade]],
  };
}

const themeNow = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** Starts the scene on a canvas. Gives back { pause, resume, stop }, or null when the device cannot draw it. */
export async function mountHero(canvas, { font = "sans-serif", still = false, theme = null, time = STILL } = {}) {
  const stage = createStage(canvas);
  if (!stage) return null;
  await stage.ready();
  const meshes = await build(stage, font);
  const tilt = [0, 0], want = [0, 0];
  if (still) { stage.draw(picture(meshes, time, theme || themeNow(), tilt)); return { stop: stage.dispose }; }

  if (!(await stage.fast(() => stage.draw(picture(meshes, 0, themeNow(), tilt))))) { stage.dispose(); return null; }

  let t = 0, held = false;
  const onPointer = (e) => { want[0] = (e.clientX / window.innerWidth) * 2 - 1; want[1] = (e.clientY / window.innerHeight) * 2 - 1; };
  if (window.matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", onPointer, { passive: true });
  const run = play(canvas, stage, (step) => {
    if (!held) t = (t + step) % LENGTH;
    for (const i of [0, 1]) tilt[i] = mix(tilt[i], want[i], Math.min(1, step * 3));
    stage.draw(picture(meshes, t, themeNow(), tilt));
    // While it is paused only the pointer can still move the bench.
    return !held || Math.abs(tilt[0] - want[0]) + Math.abs(tilt[1] - want[1]) > 0.004;
  });
  const wake = () => run.wake();
  window.addEventListener("pointermove", wake, { passive: true });
  const themes = new MutationObserver(wake);
  themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return {
    pause() { held = true; },
    resume() { held = false; run.wake(); },
    stop() { run.stop(); themes.disconnect(); window.removeEventListener("pointermove", onPointer); window.removeEventListener("pointermove", wake); stage.dispose(); },
  };
}
