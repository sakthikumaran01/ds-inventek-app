/**
 * The program behind the DS Block Code demo on /products: when start, repeat n
 * times, and a list of blocks inside the loop. From the same list come the steps
 * the robot drives, the Python code and the Arduino code, so they always agree.
 * No drawing here: the page and lib/scene3d/mat.js show it.
 */

/** What each block can be set to. `light` has no number. The colours are the groups of the app. */
export const KINDS = {
  forward: { group: "move", value: 40, min: 10, max: 100, step: 10, python: "forward", arduino: "moveForward" },
  back: { group: "move", value: 10, min: 10, max: 100, step: 10, python: "backward", arduino: "moveBackward" },
  right: { group: "move", value: 90, min: 15, max: 180, step: 15, python: "turn_right", arduino: "turnRight" },
  left: { group: "move", value: 90, min: 15, max: 180, step: 15, python: "turn_left", arduino: "turnLeft" },
  light: { group: "light" },
};
export const REPEAT = { min: 1, max: 10, step: 1 };
export const MOST_BLOCKS = 6;

/** The mat in cm, seen from above: x to the right, y down. The robot starts at `start` and looks right. */
export const MAT = { width: 120, height: 90, edge: 10, start: { x: 32, y: 24, angle: 0 }, target: { x: 72, y: 64, reach: 7 } };

const SPEED = { cm: 52, degrees: 170, light: 0.45, between: 0.1 }; // per second; `light` and `between` in seconds

/** The program of a square, as in the app: it passes over the target. */
export const firstProgram = () => ({ repeat: 4, blocks: [{ id: 1, kind: "forward", value: 40 }, { id: 2, kind: "right", value: 90 }] });

const within = (value, { min, max, step }) => Math.min(max, Math.max(min, Math.round(value / step) * step));

export const setRepeat = (program, value) => ({ ...program, repeat: within(value, REPEAT) });
export const setValue = (program, id, value) => ({ ...program, blocks: program.blocks.map((b) => (b.id === id ? { ...b, value: within(value, KINDS[b.kind]) } : b)) });
export const removeBlock = (program, id) => ({ ...program, blocks: program.blocks.filter((b) => b.id !== id) });
export function addBlock(program, kind) {
  if (program.blocks.length >= MOST_BLOCKS) return program;
  const { value } = KINDS[kind];
  return { ...program, blocks: [...program.blocks, { id: Math.max(0, ...program.blocks.map((b) => b.id)) + 1, kind, ...(value && { value }) }] };
}

/**
 * The code of a program, line by line: { text, id }. `id` is the block of that line,
 * so that the running line can be marked. The form is exactly the one the app makes.
 */
export function pythonLines({ repeat, blocks }) {
  const inside = blocks.map(({ id, kind, value }) => ({ id, text: `    robot.${kind === "light" ? "led_on()" : `${KINDS[kind].python}(${value})`}` }));
  return [{ text: "def main():" }, { text: `  for count in range(${repeat}):` }, ...(inside.length ? inside : [{ text: "    pass" }]), { text: "" }, { text: "main()" }];
}

export function arduinoLines({ repeat, blocks }) {
  return [
    { text: "void program() {" },
    { text: `  for (long i_0 = 0, n_0 = robotRepeatCount(${repeat}); i_0 < n_0; i_0++) {` },
    ...blocks.map(({ id, kind, value }) => ({ id, text: `    ${kind === "light" ? "digitalWrite(LED_PWM_PIN, HIGH);" : `${KINDS[kind].arduino}(${value});`}` })),
    { text: "  }" },
    { text: "}" },
  ];
}

/** How far a robot can go from `from` in a direction before it stands at the edge of the mat. */
function roomTo({ x, y }, dx, dy) {
  const room = (at, by, size) => (Math.abs(by) < 1e-9 ? Infinity : ((by > 0 ? size - MAT.edge : MAT.edge) - at) / by);
  return Math.max(0, Math.min(room(x, dx, MAT.width), room(y, dy, MAT.height)));
}

/** Where on a straight step (0 to 1) the robot first touches the target, or null. */
function meets(from, to) {
  const [dx, dy] = [to.x - from.x, to.y - from.y], length = Math.hypot(dx, dy);
  const [fx, fy] = [MAT.target.x - from.x, MAT.target.y - from.y];
  if (Math.hypot(fx, fy) <= MAT.target.reach) return 0;
  if (!length) return null;
  const along = (fx * dx + fy * dy) / length, aside = Math.abs(fx * dy - fy * dx) / length;
  if (aside > MAT.target.reach) return null;
  const at = (along - Math.sqrt(MAT.target.reach ** 2 - aside ** 2)) / length;
  return at >= 0 && at <= 1 ? at : null;
}

/**
 * Drives the program and writes down every step: which block, from where to where,
 * and when. A robot that comes to the edge stops there, and so does the program.
 * `reached`: the second in which it touches the target, or null.
 */
export function drive({ repeat, blocks }) {
  const steps = [];
  let at = { ...MAT.start }, light = false, time = 0, far = 0, reached = null, edge = false;
  for (let round = 0; round < repeat && !edge; round++) {
    for (const { id, kind, value } of blocks) {
      const from = at, wasLit = light;
      let seconds = SPEED.light;
      if (kind === "light") light = true;
      else if (kind === "right" || kind === "left") {
        at = { ...from, angle: from.angle + (kind === "right" ? value : -value) };
        seconds = value / SPEED.degrees;
      } else {
        const way = kind === "forward" ? 1 : -1, a = (from.angle * Math.PI) / 180;
        const [dx, dy] = [Math.cos(a) * way, Math.sin(a) * way], room = roomTo(from, dx, dy);
        const cm = Math.min(value, room);
        edge = room < value - 1e-6;
        at = { ...from, x: from.x + dx * cm, y: from.y + dy * cm };
        seconds = cm / SPEED.cm;
        const touch = reached === null ? meets(from, at) : null;
        if (touch !== null) reached = time + touch * seconds;
        far += cm * way;
      }
      steps.push({ id, kind, from, to: at, start: time, seconds, wasLit, light, far });
      time += seconds + SPEED.between;
      if (edge) break;
    }
  }
  return { steps, seconds: time, reached, ending: edge ? "edge" : "finished", end: at };
}

const soft = (k) => k * k * (3 - 2 * k);

/** Where the robot is `time` seconds after Run, and which step is running (-1 before and after the program). */
export function poseAt({ steps, seconds }, time) {
  if (time < 0 || !steps.length) return { ...MAT.start, index: -1, light: false, far: 0, done: time >= 0 };
  let index = steps.findIndex((s) => time < s.start + s.seconds + SPEED.between);
  if (index < 0) index = steps.length - 1;
  const step = steps[index];
  const k = soft(Math.min(1, Math.max(0, (time - step.start) / (step.seconds || 1))));
  const between = (key) => step.from[key] + (step.to[key] - step.from[key]) * k;
  const before = index ? steps[index - 1].far : 0;
  const done = time >= seconds;
  return { x: between("x"), y: between("y"), angle: between("angle"), index: done ? -1 : index, light: k > 0.4 ? step.light : step.wasLit, far: before + (step.far - before) * k, done };
}

/** The line behind the robot, as corners: the start, each finished step, and where it is now. */
export function trail({ steps }, pose) {
  const until = pose.done ? steps.length : Math.max(0, pose.index);
  const points = [MAT.start, ...steps.slice(0, until).map((s) => s.to), ...(pose.index < 0 ? [] : [pose])];
  return points.filter((p, i) => !i || Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) > 0.01).map(({ x, y }) => [x, y]);
}
