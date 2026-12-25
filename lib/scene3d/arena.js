/**
 * "Take the controls" on /products: a robot arena at night, with floodlights in the
 * haze, a crowd of small lights and a floor like a mirror. The rules and the movement
 * come from lib/arenaGame.js; this file shows them and adds sparks, smoke and joy.
 */
import { BEAM, breathe, createStage, DOT, GLOW, play, SMOKE, WAVE } from "./engine";
import { robotParts, robotShapes, WHEEL } from "./robot";
import { clamp, ease, mix, mul, place, Shape } from "./shape";
import { begin, COURSE, createGame, FIELD, GATES, step } from "../arenaGame";

const FLAT = -Math.PI / 2, SIZE = 0.74, RING_TOP = 0.32, WALL = 0.44;
/** Light in the air is shown as it is, without the changes a surface goes through. */
const air = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const BLUE = air("#2f86ff"), ORANGE = air("#ff6420"), WHITE = [1, 1, 1];
const PARTY = ["#3d9bff", "#ff6a1f", "#ffffff", "#ffc83d", "#7ee0ff"].map(air);
/** The same two colours on things that shine by themselves. */
const BLUE_LAMP = "#1b63ff", ORANGE_LAMP = "#ff4a06";
const dim = (color, k) => color.map((c) => c * k);
const mixed = (a, b, k) => a.map((n, i) => mix(n, b[i], clamp(k)));
const any = (a, b) => a + Math.random() * (b - a);
/** The same "random" numbers on every visit, for the crowd. */
const fixed = (i) => { const n = Math.sin(i * 127.1 + 311.7) * 43758.5; return n - Math.floor(n); };

/** The line of the wall from one place to the next, round the corners, clockwise from above. */
function edges() {
  const { w, h, corner: c, goal } = FIELD;
  const arc = (x, z, from) => Array.from({ length: 9 }, (_, i) => { const a = from + (i / 8) * (Math.PI / 2); return [x + Math.cos(a) * c, z + Math.sin(a) * c]; });
  return {
    right: [[0, -h], ...arc(w - c, c - h, -Math.PI / 2), [w, -goal]],
    gate: [[w, -goal], [w, goal]],
    right2: [[w, goal], ...arc(w - c, h - c, 0), [0, h]],
    left: [[0, h], ...arc(c - w, h - c, Math.PI / 2), ...arc(c - w, c - h, Math.PI), [0, -h]],
  };
}

/** A low wall with a line of light on top. `group` lights the line. */
function fence(shape, line, color, group) {
  const out = line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  });
  const side = (use, from, to, normal) => {
    shape.use(...use).at();
    shape.grid(line.length - 1, 1, (u, v) => {
      const [far, y] = v ? to : from, [ox, oz] = out[u];
      return [[line[u][0] + ox * far, y, line[u][1] + oz * far], normal(ox, oz)];
    });
  };
  side(["#16235a", { rough: 0.4 }], [0, 0], [0, WALL], (x, z) => [-x, 0, -z]);
  side([color, { rough: 0.4, glow: 1, group }], [0, WALL], [0.1, WALL + 0.03], () => [0, 1, 0]);
  side(["#0d1740", { rough: 0.5 }], [0.1, WALL + 0.03], [0.3, WALL], () => [0, 1, 0]);
  side(["#0d1740", { rough: 0.6 }], [0.3, WALL], [0.3, 0], (x, z) => [x, 0, z]);
}

function ballShape() {
  const ball = new Shape().use("#f6f8fd", { rough: 0.3 }).at().ball(0.5, 30);
  const cap = [[0, 0]];
  const up = Math.atan(0.5);
  for (let i = 0; i < 5; i++) cap.push([up, (i / 5) * Math.PI * 2], [-up, ((i + 0.5) / 5) * Math.PI * 2]);
  ball.use("#14265c", { rough: 0.35 });
  const spot = [0.36, 0.25, 0.12, 0].map((a) => [Math.sin(a) * 0.506, Math.cos(a) * 0.506]);
  cap.slice(1).forEach(([lift, turn]) => ball.at(0, 0, 0, turn, Math.PI / 2 - lift).lathe(spot, 20));
  return ball.at().lathe(spot, 20).at(0, 0, 0, 0, Math.PI).lathe(spot, 20);
}

async function build(stage) {
  const you = robotShapes({ shell: "#1f6cf0", trim: "#0b1f57", accent: "#ffffff", pcb: "#0f3f96" });
  const rival = robotShapes({ shell: "#ff5010", trim: "#4d1a02", accent: "#ffd9bf", pcb: "#8f2f05" });
  await breathe();
  const meshes = { you: { body: stage.mesh(you.body), wheel: stage.mesh(you.wheel) }, rival: { body: stage.mesh(rival.body), wheel: stage.mesh(rival.wheel) } };
  await breathe();
  const line = edges(), house = new Shape(), stands = new Shape(), door = new Shape(), goal = new Shape(), gate = new Shape(), ring = new Shape(), saw = new Shape(), arrows = new Shape();
  fence(house, line.left, BLUE_LAMP, 1);
  fence(house, line.right, ORANGE_LAMP, 2);
  fence(house, line.right2, ORANGE_LAMP, 2);
  fence(door, line.gate, ORANGE_LAMP, 2);
  // The stands: dark steps behind and beside the floor
  stands.use("#070c22", { rough: 0.9 });
  for (let i = 0; i < 5; i++) stands.at(0, 0.24 + i * 0.27, -7.1 - i * 0.95).box(26 + i * 1.5, 0.5 + i * 0.54, 0.9, 0.04, 1);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) stands.at(s * (10.9 + i * 0.95), 0.24 + i * 0.27, -0.6).box(0.9, 0.5 + i * 0.54, 9.4, 0.04, 1);
  for (const [s, group] of [[-1, 1], [1, 2]]) house.use(s < 0 ? BLUE_LAMP : ORANGE_LAMP, { glow: 1, group }).at(s * 6.4, 0.46, -6.63).box(12, 0.05, 0.04, 0.01, 1);

  // Soccer: the orange goal with its net
  const { w, goal: half } = FIELD, tall = 1.45, back = 1.15;
  goal.use(ORANGE_LAMP, { rough: 0.3, glow: 1, group: 3 });
  for (const s of [-1, 1]) goal.at(w, 0, s * half).rod(0.09, tall, 0.03, 16);
  goal.at(w, tall, 0).box(0.17, 0.17, half * 2 + 0.17, 0.07);
  goal.use("#c8d6f0", { rough: 0.6 });
  const thread = (from, to) => { const [dx, dy, dz] = to.map((n, i) => n - from[i]), l = Math.hypot(dx, dy, dz); goal.at(...from.map((n, i) => (n + to[i]) / 2), Math.atan2(-dz, dx), 0, Math.asin(dy / l)).box(l, 0.022, 0.022, 0.006, 1); };
  for (let i = 0; i <= 10; i++) { const z = mix(-half, half, i / 10); thread([w, tall, z], [w + 0.45, tall, z]); thread([w + 0.45, tall, z], [w + back, 0, z]); }
  for (const [x, y] of [[0.45, tall], [0.62, 1.08], [0.8, 0.72], [0.97, 0.36], [back, 0.02]]) {
    thread([w + x, y, -half], [w + x, y, half]);
    for (const s of [-1, 1]) thread([w, y, s * half], [w + x, y, s * half]);
  }
  await breathe();
  // Race: one gate, drawn seven times
  for (const s of [-1, 1]) {
    gate.use("#56649c", { rough: 0.35 }).at(0, 0, s * 1.2).rod(0.13, 1.5, 0.04, 18);
    gate.use("#ffffff", { rough: 0.4, glow: 1, group: 1 }).at(0, 0.02, s * 1.2).rod(0.2, 0.1, 0.03, 20).at(0, 1.42, s * 1.2).rod(0.18, 0.16, 0.05, 20);
  }
  gate.use("#ffffff", { rough: 0.4, glow: 1, group: 1 }).at(0, 1.56, 0).box(0.14, 0.12, 2.5, 0.05);
  for (let i = 0; i < 3; i++) arrows.use("#ffffff", { rough: 0.5, glow: 1, group: i + 1 }).at(-1.9 + i * 0.6, 0.012, 0, 0, FLAT).plate([[-0.16, -0.5], [0.02, -0.5], [0.3, 0], [0.02, 0.5], [-0.16, 0.5], [0.12, 0]], 0.02, 0.005);
  // Sumo: a round stage
  ring.use("#0b1436", { rough: 0.5 }).at().lathe([[FIELD.ring + 0.12, 0], [FIELD.ring + 0.12, RING_TOP - 0.05], [FIELD.ring + 0.08, RING_TOP - 0.01]], 72);
  ring.use("#ffffff", { rough: 0.4, glow: 1, group: 1 }).at().lathe([[FIELD.ring + 0.08, RING_TOP - 0.01], [FIELD.ring, RING_TOP], [FIELD.ring - 0.2, RING_TOP]], 72);
  ring.use("#0e1a52", { rough: 0.42 }).at().lathe([[FIELD.ring - 0.2, RING_TOP], [0, RING_TOP]], 72);
  for (const r of [1.3, 2.4]) ring.use("#33489c", { rough: 0.5 }).at(0, 0.004, 0).lathe([[r + 0.025, RING_TOP], [r - 0.025, RING_TOP]], 60);
  ring.use(BLUE_LAMP, { glow: 1, group: 2 }).at(-0.75, RING_TOP + 0.005, 0).strip(0.1, 1.5);
  ring.use(ORANGE_LAMP, { glow: 1, group: 2 }).at(0.75, RING_TOP + 0.005, 0).strip(0.1, 1.5);
  // War: the spinner at the nose
  saw.use("#cfd8e8", { rough: 0.2, metal: 0.9 }).at().rod(0.3, 0.1, 0.03, 24);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; saw.use("#ffffff", { rough: 0.2, metal: 0.7 }).at(Math.cos(a) * 0.31, 0.05, -Math.sin(a) * 0.31, a).box(0.22, 0.16, 0.12, 0.02, 1); }
  saw.use("#141d44", { rough: 0.4 }).at(0, 0.06, 0).rod(0.11, 0.1, 0.03, 16);

  // What is painted on the floor, new for every event
  const DOTS = 72, paint = stage.picture(16 * DOTS, 9 * DOTS, (pen, mode) => {
    const line = (color, wide, ...points) => { pen.strokeStyle = color; pen.lineWidth = wide; pen.beginPath(); points.forEach(([x, z], i) => pen[i ? "lineTo" : "moveTo"]((x + 8) * DOTS, (z + 4.5) * DOTS)); pen.stroke(); };
    const circle = (color, wide, x, z, r, from = 0, to = 7) => { pen.strokeStyle = color; pen.lineWidth = wide; pen.beginPath(); pen.arc((x + 8) * DOTS, (z + 4.5) * DOTS, r * DOTS, from, to); pen.stroke(); };
    const fine = "rgba(116,160,255,.17)", bold = "rgba(178,208,255,.75)";
    for (let i = -7; i <= 7; i++) line(fine, 2, [i, -4.4], [i, 4.4]);
    for (let i = -4; i <= 4; i++) line(fine, 2, [-7.9, i], [7.9, i]);
    if (mode === "soccer") {
      line(bold, 5, [0, -4.4], [0, 4.4]);
      circle(bold, 5, 0, 0, 1.4);
      circle(bold, 12, 0, 0, 0.06);
      line("rgba(255,122,51,.95)", 6, [7.95, -2.6], [5.6, -2.6], [5.6, 2.6], [7.95, 2.6]);
      line(bold, 5, [-7.95, -2.6], [-5.6, -2.6], [-5.6, 2.6], [-7.95, 2.6]);
    } else if (mode === "race") {
      for (const [color, wide, dash] of [["rgba(52,96,196,.34)", 150, []], ["rgba(190,214,255,.6)", 5, [26, 26]]]) {
        pen.setLineDash(dash);
        pen.strokeStyle = color; pen.lineWidth = wide; pen.beginPath();
        pen.roundRect(1.9 * DOTS, 1.65 * DOTS, 12.2 * DOTS, 5.7 * DOTS, 2.6 * DOTS);
        pen.stroke();
      }
      pen.setLineDash([]);
      for (let i = 0; i < 12; i++) { pen.fillStyle = i % 2 ? "rgba(255,255,255,.75)" : "rgba(255,255,255,.12)"; pen.fillRect((3.2 + (i % 2 ? 0 : 0.16)) * DOTS, (6.6 + (i >> 1) * 0.25) * DOTS, 0.16 * DOTS, 0.125 * DOTS); pen.fillRect((3.2 + (i % 2 ? 0.16 : 0)) * DOTS, (6.725 + (i >> 1) * 0.25) * DOTS, 0.16 * DOTS, 0.125 * DOTS); }
    } else if (mode === "war") {
      circle(bold, 5, 0, 0, 2.2);
      circle("rgba(255,122,51,.9)", 8, 0, 0, 1.9, -1.2, 1.2);
      circle("rgba(61,155,255,.9)", 8, 0, 0, 1.9, Math.PI - 1.2, Math.PI + 1.2);
      for (const [x, z, color] of [[-1, -1, "61,155,255"], [-1, 1, "61,155,255"], [1, -1, "255,122,51"], [1, 1, "255,122,51"]]) for (let i = 0; i < 5; i++) line(`rgba(${color},${0.75 - i * 0.12})`, 12, [x * (7.4 - i * 0.42), z * 2.6], [x * (6 - i * 0.42), z * 4]);
    }
  });
  await breathe();
  Object.assign(meshes, { house, stands, door, goal, gate, ring, saw, arrows, ball: ballShape(), ground: new Shape().use("#0b1539", { rough: 0.16 }).strip(60, 44), sheet: new Shape().use("#fff", { rough: 0.3, glow: 0.35 }).card(16, 9) });
  for (const name in meshes) if (meshes[name] instanceof Shape) meshes[name] = stage.mesh(meshes[name]);
  return { ...meshes, paint };
}

/** Everybody in the stands: place, colour of the head, and one in three with a small light. */
const CROWD = [
  ...Array.from({ length: 5 }, (_, row) => 4 - row).flatMap((row) => Array.from({ length: 58 }, (_, i) => [(i - 28.5) * 0.5 + fixed(i + row * 50) * 0.26, 0.78 + row * 0.54 + fixed(i + row * 31) * 0.14, -7.1 - row * 0.95])),
  ...[-1, 1].flatMap((s) => [2, 1, 0].flatMap((row) => Array.from({ length: 13 }, (_, i) => [s * (10.9 + row * 0.95), 0.72 + row * 0.54, (i - 6) * 0.68 - 0.6 + fixed(i * 3 + row) * 0.2]))),
].map((p, i) => ({ p, beat: fixed(i + 7) * 6, skin: mixed(air("#3c4f8c"), air("#7d7aa6"), fixed(i + 90)), shirt: [air("#1c2f74"), air("#23306a"), air("#5a2c2a"), air("#1a2350")][Math.floor(fixed(i + 170) * 4)], lamp: fixed(i + 400) > 0.7 ? [WHITE, air("#9fd0ff"), air("#ffb27a")][i % 3] : null }));

const LAMPS = CROWD.filter(({ lamp }) => lamp);

const BEAMS = [[-8.2, BLUE, -4.6], [-3, air("#b9d2ff"), 0.4], [3, air("#b9d2ff"), -0.4], [8.2, air("#ff8a45"), 4.6]];

/** Turns a rolling ball: `m` turned by `angle` around the level axis across (dx, dz). */
function roll(m, dx, dz, angle) {
  const l = Math.hypot(dx, dz) || 1, [x, z] = [dz / l, -dx / l], c = Math.cos(angle), s = Math.sin(angle), t = 1 - c;
  return mul([t * x * x + c, s * z, t * x * z, 0, -s * z, c, s * x, 0, t * x * z, -s * x, t * z * z + c, 0, 0, 0, 0, 1], m);
}

/** One picture. `v` holds what only the show needs: lights, crowd, sparks, camera. */
function picture(meshes, game, v, wide) {
  const { mode, you, rival, ball } = game, glows = [], lights = [], on = v.on, floor = mode === "sumo" ? RING_TOP : 0;
  const glow = (p, size, color, kind = GLOW, cover = 0, axis = [0, 0, 0]) => glows.push(...p, size, ...color, cover, ...axis, kind);

  // The crowd jumps when something great happens. Otherwise only its small lights change.
  if (v.joy || on < 1 || !v.crowd) {
    const seats = [];
    for (const { p: [x, y, z], beat, skin, shirt } of CROWD) {
      const jump = v.joy * Math.abs(Math.sin(v.time * 7 + beat)) * 0.34, k = (0.2 + 0.36 * on) * clamp(1.1 + (z + 7) * 0.1, 0.45, 1) + v.joy * 0.14;
      seats.push(x, y - 0.24 + jump, z, 0.27, shirt[0] * k, shirt[1] * k, shirt[2] * k, 1, 0, 0, 0, DOT, x, y + jump, z, 0.145, skin[0] * k, skin[1] * k, skin[2] * k, 1, 0, 0, 0, DOT);
    }
    v.crowd = seats;
  }
  for (const n of v.crowd) glows.push(n);
  for (const { p: [x, y, z], beat, lamp } of LAMPS) {
    const b = (0.55 + 0.45 * Math.sin(v.time * 1.7 + beat)) * on * (0.7 + v.joy), p = [x + 0.16, y + 0.12 + v.joy * Math.abs(Math.sin(v.time * 7 + beat)) * 0.48, z + 0.1];
    glow(p, 0.2, dim(lamp, b));
    glow(p, 0.045, dim(lamp, b), DOT);
  }
  // Floodlights through the haze, one after the other
  BEAMS.forEach(([x, color, to], i) => {
    const k = ease(v.lamps, i * 0.6, i * 0.6 + 0.35) * (1 + v.flash * 0.5), top = [x, 6.6, -11.4], end = [to, 0, 0.4];
    glow(top.map((n, a) => (n + end[a]) / 2), 3.1, dim(color, 0.62 * k), BEAM, 0, top.map((n, a) => n - end[a]));
  });

  const parts = [{ mesh: meshes.stands, m: place(), noShadow: true, noMirror: true }, { mesh: meshes.house, m: place(), noShadow: true, groups: { 1: [1, 1, 1, on * (1 + v.joy)], 2: [1, 1, 1, on * (1 + v.joy + v.goal * 2)] } }];
  if (mode === "soccer") parts.push({ mesh: meshes.goal, m: place(), groups: { 3: [1, 1, 1, on * (0.7 + v.goal * 2)] } }, { mesh: meshes.ball, m: mul(place(ball.x, ball.wait ? 0.5 : 0.5 + v.hop, ball.y), v.ball) });
  else parts.push({ mesh: meshes.door, m: place(), noShadow: true, groups: { 2: [1, 1, 1, on * (1 + v.joy)] } });
  if (mode === "sumo") parts.push({ mesh: meshes.ring, m: place(), groups: { 1: [0.75, 0.82, 1, 0.1 + on * 0.25], 2: [1, 1, 1, on * 0.8] } });
  if (mode === "race") {
    const next = COURSE[game.gate], after = COURSE[game.gate + 1];
    GATES.forEach((g, i) => {
      const pop = v.gates[i] || 0, color = i === next ? [1, 0.13, 0.01] : i === after ? [0.06, 0.24, 1] : [0.12, 0.17, 0.42], k = i === next ? 1.5 + 0.5 * Math.sin(v.time * 6) : i === after ? 0.8 : 0.2;
      if (i === 6 && COURSE.length - game.gate > 2) return; // the last gate rises for the finish
      parts.push({ mesh: meshes.gate, m: place(g.x, 0, g.y, -g.a), groups: { 1: [...mixed(color, [0.05, 1, 0.25], pop), (k + pop * 2) * on] } });
      const shine = i === next ? mixed(ORANGE, air("#4dff8f"), pop) : pop ? air("#4dff8f") : null;
      if (shine) for (let n = -2; n <= 2; n++) glow([g.x - Math.sin(g.a) * n * 0.55, 1.56, g.y + Math.cos(g.a) * n * 0.55], 0.8, dim(shine, (i === next ? 0.24 : 0) + pop * 0.5));
      if (i === next) parts.push({ mesh: meshes.arrows, m: place(g.x, 0, g.y, -g.a), noShadow: true, groups: Object.fromEntries([0, 1, 2].map((n) => [n + 1, [1, 0.13, 0.01, on * (0.35 + 1.4 * Math.max(0, Math.sin(v.time * 7 - n * 0.9)))]])) });
    });
  }

  for (const [r, mesh, color, s] of [[you, meshes.you, BLUE, v.you], [rival, meshes.rival, ORANGE, v.rival]]) {
    const live = r.health > 0 && !r.gone, x = r.x - (1 - v.come) * (r === you ? 6 : -6) * (mode === "race" ? 0.4 : 1), z = r.y, turn = -r.a;
    const fall = r.gone ? Math.min(1, r.gone * 2.4) : 0, y = floor * (1 - fall * fall), tip = Math.sin(fall * Math.PI) * 0.35;
    const m = place(x, y + s.lift, z, turn, 0, -tip, SIZE), wheels = r.drive / (WHEEL.r * SIZE), extra = (r.a * WHEEL.z) / WHEEL.r;
    parts.push(...robotParts(mesh, { m, turn: [wheels + extra, wheels - extra], nod: s.nod, groups: { 1: [1, 1, 1, live ? on * 1.4 : 0.02], 2: [1, 1, 1, live ? 0.5 + on : 0.03] } }));
    if (mode === "war") {
      parts.push({ mesh: meshes.saw, m: mul(m, place(1.14, 0.34, 0, -s.saw)) });
      if (r.spin > 0.5 && live) glow([x + Math.cos(r.a) * 0.84, y + 0.34, z + Math.sin(r.a) * 0.84], 0.4, dim(color, (r.spin - 0.4) * 1.1), WAVE);
    }
    const nose = (far, up) => [x + Math.cos(r.a) * far, y + up, z + Math.sin(r.a) * far];
    if (live) {
      glow(nose(0.85, 0.46), 0.42, dim(WHITE, 0.4 * on));
      lights.push({ p: nose(1.15, 0.8), color: dim([1.5, 1.6, 1.9], on * 0.28), reach: 3.4 });
      if (!r.gone) { const k = on * (r === you ? 0.95 : 0.6); glow([x, y + 0.03, z], 1.18, dim(color, k), WAVE, k * 0.8); }
    }
    if (r.boost) glow(nose(-1.35, 0.34), 0.42, dim(color, 1.3), BEAM, 0, [Math.cos(r.a) * 1.5, 0, Math.sin(r.a) * 1.5]);
    glow([x, y + 0.02, z], 1.9, dim(color, 0.13 * on));
  }

  for (const p of v.bits) {
    const k = 1 - p.age / p.life;
    if (p.kind === SMOKE) glow([p.x, p.y, p.z], p.size * (1.6 - k), dim(p.color, k * 0.5), SMOKE, k * 0.42);
    else if (p.streak) glow([p.x, p.y, p.z], p.size, dim(p.color, k * 1.5), DOT, 0, [p.vx * 0.035, p.vy * 0.035, p.vz * 0.035]);
    else glow([p.x, p.y, p.z], p.size * (0.55 + 0.45 * Math.abs(Math.sin(p.age * 9 + p.spin))), p.color, DOT, 1);
  }
  if (v.flash > 0.02) {
    lights.unshift({ p: [v.hit[0], 0.9, v.hit[1]], color: dim(v.heat, 9 * v.flash), reach: 7 });
    glow([v.hit[0], floor + 0.5, v.hit[1]], 1.1 + (1 - v.flash) * 1.2, dim(v.heat, v.flash * 1.2));
    glow([v.hit[0], floor + 0.04, v.hit[1]], 0.6 + (1 - v.flash) * 2.6, dim(v.heat, v.flash), WAVE);
  }

  const shake = [Math.sin(v.time * 61) * v.shake, Math.sin(v.time * 47 + 1) * v.shake, 0];
  return {
    eye: [v.cam[0] * 0.9 + shake[0], 9.9 + shake[1], 15.2 + v.cam[1]].map((n, i) => n + (1 - v.come) * [0, 1.4, 2.4][i]),
    target: [v.cam[0] + shake[0], 0.75 + shake[1], -0.75 + v.cam[1]],
    fit: wide ? [19.6 - v.zoom, 9.9 - v.zoom * 0.5] : [11.6, 9.4], exposure: mix(0.5, 1.02, on) + v.flash * 0.12, studio: 0.55 * on,
    lamp: { from: [-0.28, 1, 0.3], color: dim([1.62, 1.72, 2.05], 0.25 + 0.75 * on), reach: 10.5, soft: 5, center: [0, 0, 0] }, sky: [0.12, 0.16, 0.34], floor: [0.05, 0.06, 0.15],
    floorPart: { mesh: meshes.ground, m: place(), fade: 21 }, mirror: 0.34, glows, lights,
    parts: [...parts, { mesh: meshes.sheet, m: place(0, 0.004, 0, 0, FLAT), picture: meshes.paint, alpha: 0.35 + 0.65 * on }],
    spots: [[you.x, you.y, 0.95, 0.6], [rival.x, rival.y, 0.95, 0.6], ...(ball ? [[ball.x, ball.y, 0.5, 0.6]] : [])].filter(() => mode !== "sumo"),
  };
}

/** What happens in the game becomes light, sparks and movement. */
function react(v, game, calm) {
  const many = calm ? 0.35 : 1;
  const throwBits = (n, make) => { for (let i = 0; i < n * many && v.bits.length < 220; i++) v.bits.push({ age: 0, size: 0.05, color: WHITE, vx: 0, vy: 0, vz: 0, fall: 9.8, spin: Math.random() * 6, ...make(i) }); };
  const sparks = (x, y, z, n, power, color) => throwBits(n, () => { const a = any(0, 6.28), s = any(2, 9) * power; return { x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: any(1, 6.5) * power, life: any(0.25, 0.75), size: any(0.025, 0.055), color: Math.random() > 0.4 ? color : WHITE, streak: true }; });
  const smoke = (x, y, z, n, k = 1) => throwBits(n, () => ({ x: x + any(-0.2, 0.2), y, z: z + any(-0.2, 0.2), vx: any(-0.7, 0.7) * k, vz: any(-0.7, 0.7) * k, vy: any(0.4, 1.3) * k, life: any(0.6, 1.3), size: any(0.24, 0.5), color: [0.1, 0.12, 0.2], kind: SMOKE, fall: 0 }));
  const party = (x, z, n) => throwBits(n, (i) => { const a = any(0, 6.28), s = any(0.6, 4.4); return { x, y: 0.6, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: any(4.5, 9), life: any(1.3, 2.2), size: any(0.06, 0.11), color: PARTY[i % PARTY.length], fall: 7, drag: 1.1 }; });
  const flash = (x, z, k, color) => { v.flash = Math.max(v.flash, k); v.hit = [x, z]; v.heat = color; };
  const shake = (k) => { if (!calm) v.shake = Math.max(v.shake, k); };
  const floor = game.mode === "sumo" ? RING_TOP : 0;
  for (const e of game.events) {
    if (e.type === "kick") { flash(e.x, e.y, 0.22 * e.power, air("#9fd0ff")); if (e.power > 0.45) { sparks(e.x, 0.3, e.y, 5, 0.5, air("#cfe4ff")); if (!calm) v.jump = Math.max(v.jump, e.power * 1.9); } }
    else if (e.type === "bump") { flash(e.x, e.y, 0.42 * e.power, air("#ffd9a8")); shake(0.05 * e.power); sparks(e.x, floor + 0.35, e.y, 5 + 12 * e.power, 0.55, air("#ffb060")); }
    else if (e.type === "hit") { flash(e.x, e.y, 0.6 + 0.4 * e.power, air("#ffc27a")); shake(0.16 * e.power); sparks(e.x, 0.45, e.y, 26 + 34 * e.power, 0.7 + 0.5 * e.power, air("#ff9a30")); smoke(e.x, 0.4, e.y, 5); v.hold = calm ? 0 : 0.07; v.joy = Math.max(v.joy, 0.4); if (!calm) v[e.on].jump = 2.2 * e.power; }
    else if (e.type === "goal") { v.goal = 1; v.joy = 1; flash(e.x, e.y, 0.9, ORANGE); shake(0.07); party(7.4, e.y, 70); }
    else if (e.type === "gate") { v.gates[COURSE[e.number - 1]] = 1; flash(e.x, e.y, 0.3, air("#7dffb0")); v.joy = Math.max(v.joy, 0.3); }
    else if (e.type === "out") { smoke(e.x, 0.2, e.y, 12, 1.6); shake(0.08); }
    else if (e.type === "stop") { smoke(e.x, 0.6, e.y, 22, 1.2); flash(e.x, e.y, 1, ORANGE); }
    else if (e.type === "end") { if (!calm) v.slow = 0.7; if (e.won) { v.joy = 1.4; for (const x of [-4.5, 0, 4.5]) party(x, any(-2, 1), 45); } }
  }
  // Tyres that slide smoke a little; so does a robot that has been hit hard
  if (game.phase === "play") for (const r of [game.you, game.rival]) {
    if (r.slip > 2.1 && Math.random() < 0.4) smoke(r.x - Math.cos(r.a) * 0.5, floor + 0.12, r.y - Math.sin(r.a) * 0.5, 1, 0.5);
    if (game.mode === "war" && r.health < 45 && Math.random() < 0.12) smoke(r.x, 0.7, r.y, 1, 0.7);
  }
}

const newShow = () => ({ time: 0, on: 0, lamps: 0, come: 0, joy: 0, goal: 0, flash: 0, hit: [0, 0], heat: WHITE, shake: 0, hold: 0, slow: 0, jump: 0, hop: 0, gates: {}, bits: [], crowd: null, ball: place(), cam: [0, 0], zoom: 0, you: { nod: 0, lift: 0, jump: 0, saw: 0, speed: 0 }, rival: { nod: 0, lift: 0, jump: 0, saw: 0, speed: 0 } });

/**
 * Starts the arena on a canvas. `controls.read()` says where the visitor steers;
 * `onFrame(game, input)` is called for every picture while a game is running.
 * Gives back { choose(mode), start(), leave(), stop() }. While nobody plays, the
 * lights go on once and then nothing moves and nothing is drawn.
 */
export async function mountArena(canvas, { calm = false, still = null, mode = "soccer", controls = null, onFrame = () => {} } = {}) {
  const stage = createStage(canvas, { maxSharp: 1.6, minSharp: 0.75 });
  if (!stage) return null;
  await stage.ready();
  const meshes = await build(stage);
  let game = createGame(mode), v = newShow();
  meshes.paint.update(mode);
  const wide = () => canvas.clientWidth / canvas.clientHeight > 1.5;
  const draw = () => stage.draw(picture(meshes, game, v, wide()));
  const lit = () => Object.assign(v, { on: 1, lamps: 3, come: 1 });
  if (calm || still) lit();
  if (still) { draw(); return { stop: stage.dispose }; }
  if (!(await stage.fast(draw))) { stage.dispose(); return null; }

  /** Moves everything that is only show. */
  function show(dt) {
    v.time += dt;
    v.on = Math.min(1, v.on + dt / 1.5);
    v.lamps = Math.min(3, v.lamps + dt * 1.3);
    v.come = calm ? 1 : mix(v.come, 1, 1 - Math.exp(-dt * 3.2));
    v.joy = Math.max(0, v.joy - dt * 0.55);
    v.goal = Math.max(0, v.goal - dt * 0.8);
    v.flash *= Math.exp(-dt * 7);
    v.shake *= Math.exp(-dt * 6);
    for (const i in v.gates) v.gates[i] = Math.max(0, v.gates[i] - dt * 1.6);
    v.jump -= dt * 11;
    v.hop = Math.max(0, v.hop + v.jump * dt);
    if (!v.hop && v.jump < 0) v.jump = 0;
    for (const [r, s] of [[game.you, v.you], [game.rival, v.rival]]) {
      const speed = r.vx * Math.cos(r.a) + r.vy * Math.sin(r.a);
      s.nod = calm ? 0 : mix(s.nod, clamp((speed - s.speed) * 0.02 / Math.max(dt, 0.004), -0.09, 0.09), Math.min(1, dt * 10));
      s.speed = speed;
      s.jump -= dt * 11;
      s.lift = Math.max(0, s.lift + s.jump * dt);
      if (!s.lift) s.jump = Math.max(0, s.jump);
      s.saw += dt * r.spin * 26;
    }
    const { ball } = game;
    if (ball) { const fast = Math.hypot(ball.vx, ball.vy); if (fast > 0.02) v.ball = roll(v.ball, ball.vx, ball.vy, (fast * dt) / 0.5); }
    for (const p of v.bits) {
      p.age += dt;
      p.vy -= p.fall * dt;
      if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vz *= k; p.vy = Math.max(p.vy, -2.4); }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < 0.03) { p.y = 0.03; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; }
    }
    v.bits = v.bits.filter((p) => p.age < p.life);
    // The camera follows a little; on a narrow screen it goes along with the visitor's robot.
    const { you, rival } = game, other = ball && !ball.wait ? ball : game.mode === "race" ? GATES[COURSE[game.gate]] || you : rival;
    const to = wide() ? [you.x * 0.07, 0] : [clamp(you.x * 0.62 + clamp(other.x - you.x, -5, 5) * 0.4, -3.6, 3.6), clamp(you.y * 0.12, -0.5, 0.5)];
    const k = calm ? 1 : 1 - Math.exp(-dt * 3.6);
    v.cam = v.cam.map((n, i) => mix(n, to[i], k));
    v.zoom = mix(v.zoom, !calm && game.phase !== "ready" && wide() ? 1.1 : 0, 1 - Math.exp(-dt * 1.6));
  }

  let rest = 0;
  const run = play(canvas, stage, (dt, passed) => {
    const playing = game.phase !== "ready" && game.phase !== "done";
    if (playing) {
      const input = controls.read();
      v.hold = Math.max(0, v.hold - passed);
      v.slow = Math.max(0, v.slow - passed);
      // The game goes by the real clock: also on a slow device 25 seconds are 25 seconds.
      step(game, input, v.hold ? 0 : v.slow ? passed * 0.35 : passed);
      react(v, game, calm);
      onFrame(game, input);
      rest = 0;
    }
    show(v.hold ? 0 : v.slow ? dt * 0.45 : dt);
    draw();
    rest += dt;
    return playing || (!calm && rest < 3.6) || v.bits.length > 0;
  }, () => game.phase === "play");
  const reset = (next) => {
    const before = v;
    if (next !== game.mode) meshes.paint.update(next);
    game = createGame(next, 1 + Math.floor(Math.random() * 1e6));
    v = newShow();
    // The lamps stay on between two games.
    if (calm) lit(); else Object.assign(v, { on: Math.max(0.35, before.on * 0.6), lamps: before.lamps, time: before.time });
    v.cam = before.cam;
    rest = 0;
    run.wake();
  };
  return {
    choose: reset,
    start() { reset(game.mode); begin(game); run.wake(); },
    leave() { reset(game.mode); },
    stop() { run.stop(); stage.dispose(); },
  };
}
