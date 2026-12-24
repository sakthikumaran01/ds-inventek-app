/**
 * The small game behind "Take the controls" on /products: two robots in an arena
 * and four events. Only rules and movement: nothing here draws or knows the time,
 * so tests can play every event. lib/scene3d/arena.js shows it.
 *
 * The floor is seen from above: x to the right, y towards the visitor, middle at 0.
 * `input`: { x, y, boost }, the direction of the stick (length 0 to 1).
 */

/** Half the width and height of the arena, the radius of its corners, and half the goal. */
export const FIELD = { w: 8, h: 4.5, corner: 1.7, goal: 2.1, ring: 3.7 };
export const SECONDS = { soccer: 30, race: 30, sumo: 25, war: 30 };
export const COUNT = 1.65; // three short beats before it starts
const AFTER = 1.5; // the picture goes on a little after the end

const STEP = 1 / 120;
const DRIVE = { push: 14, drag: 2.2, grip: 4.4, turn: 8, lively: 11, radius: 0.8, kick: 2.6, boost: 0.36, rest: 1.4 };
const BALL = { radius: 0.5, mass: 0.2, drag: 0.6, most: 13 };

/** Where the gates of the race stand; `a` is the driving direction. One lap and a half, then the middle. */
export const GATES = [[-2.5, 2.85, 0], [2.6, 2.85, 0], [6.1, 0, -90], [2.6, -2.85, 180], [-2.5, -2.85, 180], [-6.1, 0, 90], [0, 0, 0]].map(([x, y, a]) => ({ x, y, a: (a * Math.PI) / 180, half: 1.2 }));
export const COURSE = [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5, 6];
const POST = 0.13;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const turnTo = (from, to) => ((to - from + Math.PI * 3) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;

const robot = (x, y, a, power = 1) => ({ x, y, a, power, vx: 0, vy: 0, w: 0, boost: 0, rest: 0, held: false, health: 100, spin: 1, gone: 0, drive: 0, slip: 0, plan: 0 });

/** A new game, standing still until `begin`. */
export function createGame(mode, seed = 7) {
  const places = { soccer: [[-5, 0, 0], [6.3, 0, Math.PI / 2]], race: [[-6.3, 2.5, 0], [-6.5, 3.5, 0]], sumo: [[-2.1, 0, 0], [2.1, 0, Math.PI]], war: [[-5, 1.2, 0], [5, -1.2, Math.PI]] }[mode];
  return {
    mode, phase: "ready", clock: 0, left: SECONDS[mode], over: 0, seed, late: 0,
    you: robot(...places[0]), rival: robot(...places[1], { soccer: 0.44, race: 0.66, sumo: 0.66, war: 0.7 }[mode]),
    ball: mode === "soccer" ? { x: -1.2, y: 0, vx: 0, vy: 0, roll: 0, wait: 0 } : null,
    gate: 0, rivalGate: 0, goals: 0, result: null, events: [],
  };
}

export const begin = (game) => { game.phase = "count"; game.clock = 0; };

function chance(game) { game.seed = (game.seed * 16807) % 2147483647; return game.seed / 2147483647; }
const tell = (game, type, data) => game.events.push({ type, ...data });

/** Turns towards the stick, pushes along its nose, and slides a little sideways. */
function driveRobot(r, input, dt, { both = false } = {}) {
  let wish = Math.min(1, Math.hypot(input.x, input.y)), away = 0, way = 1;
  if (wish < 0.12) wish = 0;
  if (wish) {
    away = turnTo(r.a, Math.atan2(input.y, input.x));
    // The keeper also drives backwards instead of turning round.
    if (both && Math.abs(away) > 1.7) { away = turnTo(0, away + Math.PI); way = -1; }
  }
  const want = wish ? clamp(away * 9, -DRIVE.turn, DRIVE.turn) * (0.55 + 0.45 * wish) : 0;
  r.w += (want - r.w) * Math.min(1, DRIVE.lively * dt);
  r.a += r.w * dt;
  const nose = [Math.cos(r.a), Math.sin(r.a)];
  r.rest = Math.max(0, r.rest - dt);
  if (input.boost && !r.held && !r.rest) {
    r.boost = DRIVE.boost;
    r.rest = DRIVE.rest;
    r.vx += nose[0] * DRIVE.kick;
    r.vy += nose[1] * DRIVE.kick;
  }
  r.held = Boolean(input.boost);
  r.boost = Math.max(0, r.boost - dt);
  let along = r.vx * nose[0] + r.vy * nose[1], aside = -r.vx * nose[1] + r.vy * nose[0];
  const push = (wish * Math.max(0, Math.cos(away)) ** 1.5 + (r.boost ? 1.1 : 0)) * way * r.power;
  along += push * DRIVE.push * dt;
  along *= Math.exp(-(wish || r.boost ? DRIVE.drag : DRIVE.drag * 1.5) * dt);
  aside *= Math.exp(-DRIVE.grip * dt);
  r.vx = nose[0] * along - nose[1] * aside;
  r.vy = nose[1] * along + nose[0] * aside;
  r.x += r.vx * dt;
  r.y += r.vy * dt;
  r.drive += along * dt;
  r.slip = Math.abs(aside);
}

/** Keeps a round thing inside the arena. Gives back how hard it hit the wall. */
function wall(o, radius, bounce) {
  const c = FIELD.corner, qx = clamp(o.x, c - FIELD.w, FIELD.w - c), qy = clamp(o.y, c - FIELD.h, FIELD.h - c);
  const dx = o.x - qx, dy = o.y - qy, far = Math.hypot(dx, dy);
  if (far <= c - radius) return 0;
  const nx = dx / far, ny = dy / far, speed = o.vx * nx + o.vy * ny;
  o.x = qx + nx * (c - radius);
  o.y = qy + ny * (c - radius);
  if (speed <= 0) return 0;
  o.vx -= nx * speed * (1 + bounce);
  o.vy -= ny * speed * (1 + bounce);
  return speed;
}

/** Two round things push each other. Gives back { speed, nx, ny } of a hit, or null. */
function meet(a, ra, ma, b, rb, mb, bounce) {
  const dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy) || 0.001, deep = ra + rb - far;
  if (deep <= 0) return null;
  const nx = dx / far, ny = dy / far, all = 1 / ma + 1 / mb;
  a.x -= (nx * deep) / ma / all; a.y -= (ny * deep) / ma / all;
  b.x += (nx * deep) / mb / all; b.y += (ny * deep) / mb / all;
  const speed = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (speed <= 0) return { speed: 0, nx, ny };
  const j = (speed * (1 + bounce)) / all;
  a.vx -= (nx * j) / ma; a.vy -= (ny * j) / ma;
  b.vx += (nx * j) / mb; b.vy += (ny * j) / mb;
  return { speed, nx, ny };
}

const towards = (r, x, y, strength = 1) => { const dx = x - r.x, dy = y - r.y, far = Math.hypot(dx, dy) || 1; return { x: (dx / far) * strength, y: (dy / far) * strength }; };

function finish(game, key, ...values) {
  if (game.result) return;
  game.result = { key, values };
  game.phase = "over";
  game.over = 0;
  tell(game, "end", { won: key === "won" || key === "one" || key === "many" });
}

const RULES = {
  soccer(game, dt, input) {
    const { you, rival, ball } = game;
    // The keeper walks up and down its line. When the ball comes near it follows, but late: aim for the free side.
    const near = clamp((ball.x - 0.5) / 4, 0, 1), aim = clamp(ball.y * near + Math.sin(game.clock * 1.5) * 1.15 * (1 - near), -1.35, 1.35);
    rival.plan += (aim - rival.plan) * Math.min(1, 4.5 * dt);
    const gap = rival.plan - rival.y;
    driveRobot(rival, { x: clamp((6.4 - rival.x) * 0.4, -0.3, 0.3), y: Math.abs(gap) > 0.12 ? clamp(gap * 1.6, -1, 1) : 0 }, dt, { both: true });
    if (ball.wait > 0) {
      ball.wait -= dt;
      ball.vx *= 0.96; ball.vy *= 0.96;
      ball.x = Math.min(ball.x + ball.vx * dt, FIELD.w + 0.75);
      if (ball.wait <= 0) Object.assign(ball, { x: -1.2, y: 0, vx: 0, vy: 0 });
      return;
    }
    const slow = Math.exp(-BALL.drag * dt);
    ball.vx *= slow; ball.vy *= slow;
    // The floor rises a little at the edge, so the ball never stays at the wall.
    if (Math.abs(ball.x) > FIELD.w - 2) ball.vx -= Math.sign(ball.x) * 2.4 * dt;
    if (Math.abs(ball.y) > FIELD.h - 2) ball.vy -= Math.sign(ball.y) * 2.4 * dt;
    const fast = Math.hypot(ball.vx, ball.vy);
    if (fast > BALL.most) { ball.vx *= BALL.most / fast; ball.vy *= BALL.most / fast; }
    ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.roll += fast * dt;
    // A robot that pushes the ball keeps it in front of its nose, like two small arms would.
    const nose = [Math.cos(you.a), Math.sin(you.a)], dx = ball.x - you.x, dy = ball.y - you.y, ahead = dx * nose[0] + dy * nose[1], aside = -dx * nose[1] + dy * nose[0];
    if (ahead > 0.5 && ahead < 1.75 && Math.abs(aside) < 0.85 && Math.hypot(input.x, input.y) > 0.2) {
      const slide = -ball.vx * nose[1] + ball.vy * nose[0] - (-you.vx * nose[1] + you.vy * nose[0]), pull = (-aside * 46 - slide * 7) * dt;
      ball.vx += -nose[1] * pull; ball.vy += nose[0] * pull;
    }
    for (const r of [you, rival]) {
      const hit = meet(r, DRIVE.radius * 0.92, 1, ball, BALL.radius, BALL.mass, r === you ? 0.25 : 0.75);
      if (hit && hit.speed > 2) tell(game, "kick", { x: ball.x, y: ball.y, power: Math.min(1, hit.speed / 9) });
    }
    if (Math.abs(ball.y) < FIELD.goal - 0.25 && ball.x > FIELD.w - 1) {
      if (ball.x > FIELD.w + 0.15) { game.goals++; ball.wait = 1; tell(game, "goal", { x: FIELD.w, y: ball.y }); }
    } else if (wall(ball, BALL.radius, 0.78) > 2.5) tell(game, "bounce", { x: ball.x, y: ball.y, power: 0.3 });
  },

  race(game, dt) {
    const { you, rival } = game;
    // The rival drives the same course, a little slower.
    const goal = GATES[COURSE[game.rivalGate % COURSE.length]];
    driveRobot(rival, towards(rival, goal.x + Math.cos(goal.a) * 0.5, goal.y + Math.sin(goal.a) * 0.5), dt);
    if (Math.hypot(goal.x - rival.x, goal.y - rival.y) < 1) game.rivalGate = Math.min(game.rivalGate + 1, COURSE.length - 1);
    for (const g of GATES) for (const s of [-1, 1]) {
      const post = { x: g.x - Math.sin(g.a) * g.half * s, y: g.y + Math.cos(g.a) * g.half * s, vx: 0, vy: 0 };
      for (const r of [you, rival]) { const hit = meet(r, DRIVE.radius * 0.7, 1, post, POST, 1e6, 0.35); if (hit && hit.speed > 2.5 && r === you) tell(game, "bump", { x: post.x, y: post.y, power: 0.3 }); }
    }
  },

  sumo(game, dt) {
    const { you, rival } = game, far = Math.hypot(rival.x, rival.y);
    rival.plan -= dt;
    if (rival.plan <= -0.55) rival.plan = 1 + chance(game) * 1.1;
    let input = towards(rival, you.x + you.vx * 0.12, you.y + you.vy * 0.12);
    if (rival.plan < 0) input = towards(rival, rival.y * 0.9, -rival.x * 0.9, 0.8); // takes a new run
    if (far > FIELD.ring * 0.68) input = towards(rival, 0, 0);
    driveRobot(rival, input, dt);
    for (const r of [you, rival]) if (Math.hypot(r.x, r.y) > FIELD.ring + 0.3 && !r.gone) {
      r.gone = 0.001;
      tell(game, "out", { x: r.x, y: r.y });
      finish(game, r === you ? "lost" : "won");
    }
  },

  war(game, dt) {
    const { you, rival } = game;
    rival.plan -= dt;
    const near = Math.hypot(you.x - rival.x, you.y - rival.y);
    let input = towards(rival, you.x + you.vx * 0.15, you.y + you.vy * 0.15);
    // With a slow spinner it drives away and comes back.
    if (rival.spin < 0.55 && near < 4.5) input = towards(rival, rival.x * 2 - you.x - rival.y * 0.6, rival.y * 2 - you.y + rival.x * 0.3, 0.9);
    driveRobot(rival, { ...input, boost: rival.plan < 0 && near < 3.5 && rival.spin > 0.9 }, dt);
    if (rival.held) rival.plan = 2.5 + chance(game) * 2;
    you.spin = Math.min(1, you.spin + dt / 0.95);
    rival.spin = Math.min(1, rival.spin + dt / 1.7);
  },
};

/** The two robots touch: a push, or in the war event a hit with the spinner. */
function clash(game) {
  const { you, rival, mode } = game;
  if (you.gone || rival.gone) return;
  const before = [you, rival].map((r) => [r.vx, r.vy]);
  const hit = meet(you, DRIVE.radius, 1, rival, DRIVE.radius, mode === "race" ? 0.6 : 1, 0.3);
  if (!hit) return;
  const x = (you.x + rival.x) / 2, y = (you.y + rival.y) / 2;
  if (mode === "war") {
    for (const [a, b, sign, hurts] of [[you, rival, 1, 17], [rival, you, -1, 13]]) {
      const facing = (Math.cos(a.a) * hit.nx + Math.sin(a.a) * hit.ny) * sign;
      if (facing < 0.62 || a.spin < 0.4 || b.health <= 0) continue;
      // A hit needs speed: a robot that only stands there does little.
      const [vx, vy] = before[a === you ? 0 : 1], speed = Math.max(0, (vx * hit.nx + vy * hit.ny) * sign), power = a.spin * clamp(0.3 + speed / 4, 0.3, 1), damage = Math.round(hurts * power * (0.8 + chance(game) * 0.4));
      b.health = Math.max(0, b.health - damage);
      b.vx += hit.nx * sign * 6.5 * power; b.vy += hit.ny * sign * 6.5 * power;
      b.w += (chance(game) > 0.5 ? 1 : -1) * 13 * power;
      a.vx -= hit.nx * sign * 2.6; a.vy -= hit.ny * sign * 2.6;
      a.spin = 0.12;
      tell(game, "hit", { x: x + hit.nx * sign * 0.2, y: y + hit.ny * sign * 0.2, power, on: b === you ? "you" : "rival", damage });
      if (!b.health) { tell(game, "stop", { x: b.x, y: b.y }); finish(game, b === you ? "lost" : "won"); return; }
    }
  } else if (hit.speed > 2.2) tell(game, "bump", { x, y, power: Math.min(1, hit.speed / 9) });
}

function gates(game, from) {
  const { you } = game, g = GATES[COURSE[game.gate]];
  if (!g) return;
  const along = (p) => (p.x - g.x) * Math.cos(g.a) + (p.y - g.y) * Math.sin(g.a), aside = -(you.x - g.x) * Math.sin(g.a) + (you.y - g.y) * Math.cos(g.a);
  if (along(from) < 0 !== along(you) < 0 && Math.abs(aside) < g.half) {
    game.gate++;
    tell(game, "gate", { x: g.x, y: g.y, number: game.gate });
    if (game.gate === COURSE.length) finish(game, "won", (SECONDS.race - game.left).toFixed(1));
  }
}

function timeUp(game) {
  if (game.mode === "soccer") finish(game, ["none", "one"][game.goals] || "many", ...(game.goals > 1 ? [game.goals] : []));
  else if (game.mode === "race") finish(game, "some", game.gate, COURSE.length);
  else finish(game, "time", ...(game.mode === "war" ? [100 - game.rival.health] : []));
}

const NOTHING = { x: 0, y: 0, boost: false };

function tick(game, input, dt) {
  game.clock += dt;
  if (game.phase === "ready") return;
  if (game.phase === "count") { if (game.clock >= COUNT) { game.phase = "play"; tell(game, "go"); } return; }
  const { you, rival } = game, playing = game.phase === "play";
  if (!playing) {
    game.over += dt;
    if (game.over > AFTER) game.phase = "done";
  } else if ((game.left = Math.max(0, game.left - dt)) === 0) timeUp(game);
  const from = { x: you.x, y: you.y };
  // After the end the robots roll out.
  if (playing) { driveRobot(you, input, dt); RULES[game.mode](game, dt, input); } else for (const r of [you, rival]) driveRobot(r, NOTHING, dt);
  for (const r of [you, rival]) {
    if (r.gone) { r.gone += dt; continue; }
    if (game.mode === "sumo") continue;
    const speed = wall(r, DRIVE.radius, 0.35);
    if (speed > 3) tell(game, "bump", { x: r.x, y: r.y, power: Math.min(1, speed / 10) });
  }
  clash(game);
  if (playing && game.mode === "race") gates(game, from);
}

/** Moves the game on by `seconds`. New things that happened stand in `game.events` until the next call. */
export function step(game, input, seconds) {
  game.events = [];
  game.late += Math.min(seconds, 0.5);
  while (game.late >= STEP) { game.late -= STEP; tick(game, input || NOTHING, STEP); }
  return game;
}

/** The number on the score board of each event. */
export function score(game) {
  if (game.mode === "soccer") return String(game.goals);
  if (game.mode === "race") return `${game.gate} / ${COURSE.length}`;
  if (game.mode === "war") return `${100 - game.rival.health} %`;
  return game.result?.key === "won" ? "1" : "0";
}
