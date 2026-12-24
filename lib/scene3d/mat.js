/**
 * The mat of the DS Block Code demo on /products: the app's white mat with its fine
 * grid, dotted path and orange target, by day and seen from a corner. The page tells
 * it with `show` where the robot is; all of that comes from lib/blockProgram.js.
 */
import { breathe, createStage, DOT, GLOW, play, WAVE } from "./engine";
import { robotParts, robotShapes, WHEEL } from "./robot";
import { clamp, ease, mix, path, place, round, Shape } from "./shape";
import { MAT } from "../blockProgram";

const FLAT = -Math.PI / 2, SIZE = 0.8, W = MAT.width / 10, D = MAT.height / 10;
/** From cm on the mat to the scene: 10 cm are 1. */
const X = (x) => (x - MAT.width / 2) / 10, Z = (y) => (y - MAT.height / 2) / 10;
const GOAL = [X(MAT.target.x), Z(MAT.target.y)];
const PARTY = [[0.48, 0.27, 0.87], [0.06, 0.38, 0.73], [0.62, 0.09, 0.58], [0.04, 0.5, 0.53], [0.13, 0.52, 0.1], [1, 0.48, 0.2]];

const LOOKS = {
  light: { lamp: [2.05, 2, 1.92], sky: [0.62, 0.68, 0.8], floor: [0.34, 0.37, 0.44], exposure: 1, studio: 0.9 },
  dark: { lamp: [1.4, 1.42, 1.5], sky: [0.36, 0.41, 0.55], floor: [0.18, 0.2, 0.3], exposure: 0.84, studio: 0.8 },
};

async function build(stage, font) {
  const robot = robotShapes(), mat = new Shape(), things = new Shape();
  await breathe();
  const plan = (w, d, r) => round([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], r, 8);
  mat.use("#b9cdea", { rough: 0.45 }).at(0, -0.2, 0, 0, FLAT).plate(plan(W + 0.24, D + 0.24, 0.62), 0.3, 0.1);
  mat.use("#ffffff", { rough: 0.62 }).at(0, -0.09, 0, 0, FLAT).plate(plan(W, D, 0.5), 0.18, 0.05);
  // What is printed on the mat: the grid, the place where the robot begins, and the app's "20 cm"
  const DOTS = 128, print = stage.picture(W * DOTS, D * DOTS, (pen) => {
    pen.lineWidth = 3;
    for (const [size, line] of [[W, (i) => [i, 0, i, D]], [D, (i) => [0, i, W, i]]]) for (let i = 1; i < size; i++) {
      const [a, b, c, d] = line(i).map((n) => n * DOTS);
      pen.strokeStyle = i % 5 ? "#dbe7f3" : "#a9c9de";
      pen.beginPath(); pen.moveTo(a, b); pen.lineTo(c, d); pen.stroke();
    }
    pen.strokeStyle = "#7fb0e4";
    pen.lineWidth = 7;
    pen.beginPath(); pen.arc((MAT.start.x / 10) * DOTS, (MAT.start.y / 10) * DOTS, 1.02 * DOTS, 0, 7); pen.stroke();
    pen.strokeStyle = pen.fillStyle = "#1d3270";
    pen.lineWidth = 5;
    const [x, y] = [0.45 * DOTS, 8.5 * DOTS];
    pen.beginPath(); pen.moveTo(x, y - 14); pen.lineTo(x, y + 14); pen.moveTo(x, y); pen.lineTo(x + 2 * DOTS, y); pen.moveTo(x + 2 * DOTS, y - 14); pen.lineTo(x + 2 * DOTS, y + 14); pen.stroke();
    pen.font = `600 46px ${font}`;
    pen.fillText("20 cm", x + 2.15 * DOTS, y + 16);
  });
  print.update();
  // The target: a big soft button. Group 1 lights up.
  const [x, z] = GOAL;
  things.use("#ff6a24", { rough: 0.32 }).at(x, 0, z).rod(0.8, 0.09, 0.04, 56);
  things.use("#ffffff", { rough: 0.35 }).at(x, 0.05, z).rod(0.68, 0.1, 0.04, 56);
  things.use("#ff5a14", { rough: 0.28, glow: 1, group: 1 }).at(x, 0.08, z).rod(0.52, 0.16, 0.07, 48);
  things.use("#c43d06", { rough: 0.35, glow: 1, group: 1 }).at(x, 0.12, z).rod(0.25, 0.14, 0.05, 36);
  await breathe();
  return { robot: { body: stage.mesh(robot.body), wheel: stage.mesh(robot.wheel) }, mat: stage.mesh(mat), things: stage.mesh(things), print, sheet: stage.mesh(new Shape().use("#fff", { rough: 0.62 }).card(W, D)) };
}

/** `s`: what the page shows; `v`: moving values of the scene itself. */
function picture(meshes, s, v, theme) {
  const look = LOOKS[theme], glows = [], lights = [];
  const glow = (p, size, color, kind = GLOW, cover = 0) => glows.push(...p, size, ...color, cover, 0, 0, 0, kind);
  const [x, z] = [X(v.x), Z(v.y)], turn = (v.angle * Math.PI) / 180;

  // The dotted path behind the robot
  if (s.trail.length > 1) {
    const line = path(s.trail.map(([px, py]) => [X(px), 0.07, Z(py)])), dots = Math.floor(line.length / 0.2);
    for (let i = 0; i <= dots; i++) glow(line.at((i * 0.2) / (line.length || 1)).p, 0.055, [0.06, 0.38, 0.73], DOT, 1);
  }
  // "light on": the bar on its back and its headlights shine on the mat
  const lit = v.light, nose = (far, y, side = 0) => [x + (Math.cos(turn) * far - Math.sin(turn) * side) * SIZE, y, z + (Math.sin(turn) * far + Math.cos(turn) * side) * SIZE];
  if (lit > 0.01) {
    glow([x, 0.12, z], 2.5, [0.56 * lit, 0.46 * lit, 0.1 * lit], GLOW, 0.56 * lit);
    for (const side of [-0.45, 0.45]) glow(nose(1, 0.5, side), 0.34, [lit, 0.9 * lit, 0.6 * lit]);
    glow(nose(-0.03, 0.78, -0.46), 0.42, [lit, 0.92 * lit, 0.6 * lit]);
    lights.push({ p: nose(1.7, 0.7), color: [2.4 * lit, 1.9 * lit, 0.7 * lit], reach: 3.2 }, { p: [x, 1.7, z], color: [1.3 * lit, 1.05 * lit, 0.4 * lit], reach: 3 });
  }
  // The joy at the target: two rings and a handful of confetti in the colours of the blocks
  const joy = v.joy;
  if (joy >= 0 && joy < 2.2) {
    for (const late of [0, 0.22]) { const k = (joy - late) / 0.8; if (k > 0 && k < 1) glow([GOAL[0], 0.05, GOAL[1]], 0.8 + k * 2.4, [1 - k, 0.42 * (1 - k), 0.08 * (1 - k)], WAVE, 1 - k); }
    for (let i = 0; i < 44; i++) {
      const a = i * 2.4, speed = 1.1 + (i % 7) * 0.24, up = 4.4 + (i % 5) * 0.5, t = joy - (i % 4) * 0.03, y = 0.4 + up * t - 4.9 * t * t;
      if (t > 0 && y > 0.05) glow([GOAL[0] + Math.cos(a) * speed * t, y, GOAL[1] + Math.sin(a) * speed * t], 0.085 * (0.6 + 0.4 * Math.abs(Math.sin(t * 9 + i))), PARTY[i % 6], DOT, 1);
    }
  }
  const happy = joy >= 0 ? Math.max(0, 1 - joy / 2.2) : 0;
  const roll = v.far / 10 / (WHEEL.r * SIZE), extra = (turn * WHEEL.z) / WHEEL.r;
  const hop = Math.sin(clamp(v.hop) * Math.PI) * 1.3 + Math.abs(Math.sin(joy * 7)) * 0.16 * happy * (joy >= 0 ? 1 : 0);
  return {
    // Worked out so that the mat just fills the picture.
    eye: [-2.75, 15.21, 12.74], target: [0.41, -0.58, 0.89], fit: [14.2, 9.95], exposure: look.exposure, studio: look.studio,
    lamp: { from: [-0.45, 1, -0.25], color: look.lamp, reach: 7.6, soft: 7, center: [0, 0, 0] }, sky: look.sky, floor: look.floor,
    floorPart: { mesh: meshes.mat, m: place() }, glows, lights,
    parts: [
      { mesh: meshes.sheet, m: place(0, 0.006, 0, 0, FLAT), picture: meshes.print },
      { mesh: meshes.things, m: place(), groups: { 1: [1, 1, 1, happy * 0.9 + 0.06] } },
      ...robotParts(meshes.robot, { m: place(x, hop, z, -turn, 0, 0, SIZE), turn: [roll + extra, roll - extra], nod: v.nod, groups: { 1: [1, 0.96, 0.8, lit * 2], 2: [1, 1, 1, v.awake * 1.5] } }),
    ],
    spots: [[x, z, 0.95, 0.6 * (1 - clamp(hop))], [GOAL[0], GOAL[1], 0.95, 0.3]],
  };
}

const themeNow = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
export const RESTING = { x: MAT.start.x, y: MAT.start.y, angle: 0, far: 0, light: false };

/**
 * Starts the mat on a canvas. `show({ pose, trail, joy, running })`: where the robot
 * is, the line behind it, the seconds since it reached the target (or -1). When the
 * robot is put back to its start it hops there. Nothing is drawn while nothing moves.
 */
export async function mountMat(canvas, { font = "sans-serif", calm = false, still = null, theme = null } = {}) {
  const stage = createStage(canvas);
  if (!stage) return null;
  await stage.ready();
  const meshes = await build(stage, font);
  let s = { pose: RESTING, trail: [], joy: -1, running: false, ...still }, from = null;
  const v = { ...s.pose, light: s.pose.light ? 1 : 0, joy: s.joy, hop: 1, nod: 0, awake: s.running ? 1 : 0.55, speed: 0 };
  const draw = () => stage.draw(picture(meshes, s, v, theme || themeNow()));
  draw();
  if (still) return { stop: stage.dispose };
  if (!(await stage.fast(draw))) { stage.dispose(); return null; }

  const run = play(canvas, stage, (step) => {
    const { pose } = s, before = v.far;
    if (v.hop < 1) {
      v.hop = Math.min(1, v.hop + step / 0.42);
      const k = ease(v.hop);
      v.x = mix(from.x, pose.x, k); v.y = mix(from.y, pose.y, k); v.angle = mix(from.angle, pose.angle, k); v.far = pose.far;
    } else { v.x = pose.x; v.y = pose.y; v.angle = pose.angle; v.far = pose.far; }
    // It leans back when it starts and forward when it stops.
    const speed = clamp((v.far - before) / Math.max(step, 0.001) / 60, -1, 1);
    v.nod = calm ? 0 : mix(v.nod, clamp((speed - v.speed) * 0.5, -0.07, 0.07), Math.min(1, step * 12));
    v.speed = mix(v.speed, speed, Math.min(1, step * 9));
    v.light = mix(v.light, pose.light ? 1 : 0, calm ? 1 : Math.min(1, step * 12));
    v.awake = mix(v.awake, s.running ? 1 : 0.55, Math.min(1, step * 8));
    if (s.joy < 0) v.joy = -1; else v.joy = v.joy < 0 ? 0 : v.joy + step;
    draw();
    return s.running || v.hop < 1 || (v.joy >= 0 && v.joy < 2.3) || Math.abs(v.light - (pose.light ? 1 : 0)) > 0.01 || Math.abs(v.nod) > 0.001 || Math.abs(v.awake - (s.running ? 1 : 0.55)) > 0.01;
  });
  const themes = new MutationObserver(() => run.wake());
  themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return {
    pose: () => s.pose,
    show(next) {
      const far = Math.hypot(next.pose.x - s.pose.x, next.pose.y - s.pose.y) + Math.abs(next.pose.angle - s.pose.angle) / 6;
      if (!calm && far > 6 && !next.pose.far) {
        from = { x: v.x, y: v.y, angle: ((v.angle % 360) + 540) % 360 - 180 };
        v.hop = 0;
      }
      s = { ...s, ...next };
      if (calm) s.joy = -1;
      run.wake();
    },
    stop() { run.stop(); themes.disconnect(); stage.dispose(); },
  };
}
