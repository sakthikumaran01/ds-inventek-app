import { afterEach, describe, expect, it, vi } from "vitest";
import { createControls, findPad } from "@/lib/arenaControls";

const pad = ({ axes = [0, 0], down = [] } = {}) => ({ connected: true, axes, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: down.includes(i) })) });
const connect = (...pads) => vi.stubGlobal("navigator", { getGamepads: () => pads });

describe("the controls of the preview", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("knows its keys and leaves all others to the page", () => {
    connect();
    const controls = createControls();
    expect(["ArrowUp", "KeyW", "KeyA", "KeyS", "KeyD", "Space"].every((k) => controls.key(k, true))).toBe(true);
    expect(["Tab", "Enter", "Escape", "KeyR", "PageDown"].some((k) => controls.key(k, true))).toBe(false);
    controls.clear();
    expect(controls.read()).toEqual({ x: 0, y: 0, boost: false });
  });

  it("two keys together drive diagonally, but not faster", () => {
    connect();
    const controls = createControls();
    controls.key("ArrowRight", true);
    controls.key("KeyS", true);
    const { x, y } = controls.read();
    expect(Math.hypot(x, y)).toBeCloseTo(1);
    expect([x > 0, y > 0]).toEqual([true, true]);
    controls.key("KeyS", false);
    expect(controls.read()).toMatchObject({ x: 1, y: 0 });
  });

  it("the drawn stick stops at its edge, and its button gives a boost", () => {
    connect();
    const controls = createControls();
    controls.stick(3, -4);
    controls.button(true);
    expect(controls.read()).toEqual({ x: 0.6, y: -0.8, boost: true });
  });

  it("reads a real controller: stick, cross and buttons", () => {
    const controls = createControls();
    connect(null, pad({ axes: [0.08, -0.1] }));
    expect(controls.read()).toEqual({ x: 0, y: 0, boost: false }); // a stick is never exactly at rest
    connect(pad({ axes: [-1, 0], down: [0] }));
    expect(controls.read()).toMatchObject({ x: -1, boost: true });
    connect(pad({ down: [12, 7] }));
    expect(controls.read()).toMatchObject({ x: 0, y: -1, boost: true });
  });

  it("works without any controller, and with browsers that do not know them", () => {
    connect(null, null);
    expect(findPad()).toBeNull();
    vi.stubGlobal("navigator", {});
    expect(findPad()).toBeNull();
    expect(createControls().read()).toEqual({ x: 0, y: 0, boost: false });
  });
});
