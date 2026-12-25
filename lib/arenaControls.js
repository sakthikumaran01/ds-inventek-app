/**
 * What the visitor drives with in "Take the controls": arrow keys or W A S D with
 * Space, the drawn stick and its button (finger or mouse), or a real game controller.
 * The strongest direction counts. x goes to the right, y towards the visitor.
 */
const MOVES = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
const QUIET = 0.16; // a stick that nobody touches is never exactly at 0

/** The first connected game controller, or null. */
export function findPad(list = globalThis.navigator?.getGamepads?.()) {
  return Array.from(list || []).find((pad) => pad?.connected && pad.axes.length >= 2) || null;
}

const pressed = (pad, i) => Boolean(pad.buttons[i]?.pressed);
/** The lower button, or one of the two big ones at the back. */
export const padBoost = (pad) => pressed(pad, 0) || pressed(pad, 6) || pressed(pad, 7);

function padMove(pad) {
  const [x, y] = pad.axes, far = Math.hypot(x, y);
  if (far > QUIET) { const k = Math.min(1, (far - QUIET) / (0.95 - QUIET)) / far; return [x * k, y * k]; }
  return [pressed(pad, 15) - pressed(pad, 14), pressed(pad, 13) - pressed(pad, 12)];
}

const short = ([x, y]) => { const far = Math.hypot(x, y); return far > 1 ? [x / far, y / far] : [x, y]; };

export function createControls() {
  const down = new Set();
  let stick = [0, 0], button = false;
  return {
    /** True when the key belongs to the game. */
    key(code, isDown) {
      if (!(code in MOVES) && code !== "Space") return false;
      if (isDown) down.add(code); else down.delete(code);
      return true;
    },
    stick(x, y) { stick = short([x, y]); },
    button(isDown) { button = isDown; },
    clear() { down.clear(); stick = [0, 0]; button = false; },
    read() {
      const pad = findPad(), keys = [0, 0];
      for (const code of down) if (MOVES[code]) { keys[0] += MOVES[code][0]; keys[1] += MOVES[code][1]; }
      const [x, y] = [stick, short(keys), pad ? short(padMove(pad)) : [0, 0]].reduce((a, b) => (Math.hypot(...b) > Math.hypot(...a) ? b : a));
      return { x, y, boost: button || down.has("Space") || Boolean(pad && padBoost(pad)) };
    },
  };
}
