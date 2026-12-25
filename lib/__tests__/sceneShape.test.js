import { describe, expect, it, vi } from "vitest";
import { pace } from "@/lib/scene3d/engine";
import { robotShapes } from "@/lib/scene3d/robot";
import { Shape } from "@/lib/scene3d/shape";

const build = (shape) => { let steps = 0; for (const _ of shape.steps()) steps++; return steps; };
const range = (shape, axis) => { const all = shape.data.filter((_, i) => i % 13 === axis); return [Math.min(...all), Math.max(...all)]; };

describe("shapes of the 3D scenes", () => {
  it("only notes the work, and does it in small steps later", () => {
    const shape = new Shape().box(2, 1, 1).at(4).rod(0.5, 1).at(8).strip(1, 1);
    expect(shape.count).toBe(0);
    expect(build(shape)).toBe(3);
    expect(shape.data).toHaveLength(shape.count * 13);
    expect(Math.max(...shape.index)).toBe(shape.count - 1);
    // Nothing is left, so nothing is built twice.
    const points = shape.count;
    expect(build(shape)).toBe(0);
    expect(shape.count).toBe(points);
  });

  it("keeps the place and the colour each part had when it was noted", () => {
    const shape = new Shape().use("#ffffff").at(-10).box(2, 2, 2);
    shape.use("#000000", { rough: 0.9, group: 4 }).at(10).box(2, 2, 2);
    build(shape);
    expect(range(shape, 0)).toEqual([-11, 11]);
    const half = shape.data.length / 2;
    expect(shape.data.slice(6, 13)).toEqual([1, 1, 1, 0.55, 0, 0, 0]);
    expect(shape.data.slice(half + 6, half + 13)).toEqual([0, 0, 0, 0.9, 0, 0, 4]);
  });

  it("puts everything drawn with `on` onto its place", () => {
    const shape = new Shape();
    shape.on([0, 5, 0], (s) => s.at(0, 1, 0).box(1, 1, 1)).at().box(1, 1, 1);
    build(shape);
    expect(range(shape, 1)).toEqual([-0.5, 6.5]);
  });

  it("builds the whole robot without a broken number", () => {
    for (const shape of Object.values(robotShapes())) {
      expect(build(shape)).toBeGreaterThan(10);
      expect(shape.data.every(Number.isFinite)).toBe(true);
    }
  });
});

describe("rests between the steps", () => {
  it("rests only when some milliseconds of work are over", async () => {
    vi.useFakeTimers();
    try {
      const soon = pace(5);
      let rested = false;
      await soon(); // no time has passed: this must not wait
      vi.setSystemTime(Date.now() + 6);
      vi.advanceTimersByTime(6);
      const rest = soon().then(() => { rested = true; });
      await Promise.resolve();
      expect(rested).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      await rest;
      expect(rested).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});
