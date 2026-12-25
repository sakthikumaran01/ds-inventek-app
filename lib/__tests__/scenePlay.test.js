import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { play } from "@/lib/scene3d/engine";

/** The loop that calls for each picture of a 3D scene, with a clock that the test moves on. */
describe("play", () => {
  let next, now, see;
  const picture = (ms) => { const run = next; next = null; now += ms; run?.(now); };

  beforeEach(() => {
    next = null; now = 1000;
    vi.stubGlobal("requestAnimationFrame", (run) => { next = run; return 1; });
    vi.stubGlobal("cancelAnimationFrame", () => { next = null; });
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    vi.stubGlobal("IntersectionObserver", class { constructor(tell) { see = (...changes) => tell(changes.map((isIntersecting) => ({ isIntersecting }))); } observe() {} disconnect() {} });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("draws only while it can be seen, and rests when nothing moves", () => {
    const frame = vi.fn(() => true), run = play(document.createElement("canvas"), { easier() {} }, frame);
    expect(next).toBeNull();
    see(true); picture(16); picture(16);
    expect(frame).toHaveBeenCalledTimes(2);
    see(false);
    expect(next).toBeNull();
    see(true); frame.mockReturnValue(false); picture(16);
    expect(next).toBeNull();
    run.wake();
    expect(next).not.toBeNull();
  });

  it("goes on when a busy browser reports \"out of view\" and \"in view again\" together", () => {
    const frame = vi.fn(() => true);
    play(document.createElement("canvas"), { easier() {} }, frame);
    see(true); picture(16);
    see(false, true); picture(16); picture(16);
    expect(frame).toHaveBeenCalledTimes(3);
    see(true, false);
    expect(next).toBeNull();
  });

  it("moves things in small steps, but says how much time really passed", () => {
    const frame = vi.fn(() => true);
    play(document.createElement("canvas"), { easier() {} }, frame);
    see(true); picture(16); picture(300); picture(9000);
    expect(frame.mock.calls[1]).toEqual([0.05, 0.3]);
    expect(frame.mock.calls[2]).toEqual([0.05, 0.5]);
  });

  it("asks for less sharp pictures when too many are late", () => {
    const stage = { easier: vi.fn() };
    play(document.createElement("canvas"), stage, () => true);
    see(true); for (let i = 0; i < 45; i++) picture(16);
    expect(stage.easier).not.toHaveBeenCalled();
    for (let i = 0; i < 45; i++) picture(40);
    expect(stage.easier).toHaveBeenCalledTimes(1);
  });

  it("keeps that for the next pause while somebody plays, unless the device is really slow", () => {
    const stage = { easier: vi.fn() }, some = (late) => { for (let i = 0; i < 45; i++) picture(i < late ? 33 : 16); };
    let busy = true;
    play(document.createElement("canvas"), stage, () => true, () => busy);
    see(true); some(15); some(0);
    expect(stage.easier).not.toHaveBeenCalled();
    busy = false; some(0);
    expect(stage.easier).toHaveBeenCalledTimes(1);
    busy = true; some(45);
    expect(stage.easier).toHaveBeenCalledTimes(2);
  });
});
