import { describe, it, expect } from "vitest";
import { addBlock, arduinoLines, drive, firstProgram, KINDS, MAT, MOST_BLOCKS, poseAt, pythonLines, removeBlock, setRepeat, setValue, trail } from "../blockProgram";

const text = (lines) => lines.map((l) => l.text).join("\n");
const make = (repeat, ...blocks) => ({ repeat, blocks: blocks.map(([kind, value], i) => ({ id: i + 1, kind, ...(value && { value }) })) });
const round = (p) => [p.x, p.y].map((v) => Math.round(v * 100) / 100);

/** Drives the numbers written in the code, without looking at the blocks. */
function driveCode(lines) {
  const all = text(lines);
  const repeat = Number(/range\((\d+)\)|robotRepeatCount\((\d+)\)/.exec(all).slice(1).find(Boolean));
  const calls = [...all.matchAll(/(forward|backward|turn_right|turn_left|moveForward|moveBackward|turnRight|turnLeft)\((\d+)\)/g)].map((m) => [m[1], Number(m[2])]);
  let { x, y, angle } = MAT.start;
  for (let i = 0; i < repeat; i++) for (const [name, n] of calls) {
    if (/right/i.test(name)) angle += n;
    else if (/left/i.test(name)) angle -= n;
    else { const way = /forward/i.test(name) ? n : -n; x += Math.cos((angle * Math.PI) / 180) * way; y += Math.sin((angle * Math.PI) / 180) * way; }
  }
  return { x, y };
}

describe("the DS Block Code demo", () => {
  it("writes the square exactly as the app does", () => {
    // Copied from the app's own files (blockcode-facts.md, Square.py and Square.ino).
    expect(text(pythonLines(firstProgram()))).toBe("def main():\n  for count in range(4):\n    robot.forward(40)\n    robot.turn_right(90)\n\nmain()");
    expect(text(arduinoLines(firstProgram()))).toBe("void program() {\n  for (long i_0 = 0, n_0 = robotRepeatCount(4); i_0 < n_0; i_0++) {\n    moveForward(40);\n    turnRight(90);\n  }\n}");
  });

  it("marks one line of code for every block", () => {
    const program = addBlock(addBlock(firstProgram(), "light"), "left");
    for (const lines of [pythonLines(program), arduinoLines(program)]) expect(lines.filter((l) => l.id).map((l) => l.id)).toEqual([1, 2, 3, 4]);
    expect(text(pythonLines(program))).toContain("robot.led_on()");
    expect(text(pythonLines({ repeat: 2, blocks: [] }))).toContain("    pass"); // Python needs a word in an empty loop
  });

  it("drives the square: over the target, and back to its start", () => {
    const run = drive(firstProgram());
    expect(run.steps).toHaveLength(8);
    expect(run.steps.filter((s) => s.kind === "forward").map((s) => round(s.to))).toEqual([[72, 24], [72, 64], [32, 64], [32, 24]]);
    expect(round(run.end)).toEqual([MAT.start.x, MAT.start.y]);
    expect(run.ending).toBe("finished");
    const at = poseAt(run, run.reached);
    expect(Math.hypot(at.x - MAT.target.x, at.y - MAT.target.y)).toBeLessThan(MAT.target.reach + 8);
    expect(run.reached).toBeLessThan(run.seconds / 2);
  });

  it("has blocks, path and both codes that agree", () => {
    const programs = [
      firstProgram(), make(1, ["forward", 30], ["left", 45], ["back", 20]), make(3, ["right", 120], ["forward", 20], ["light"]),
      make(2, ["forward", 10], ["right", 90], ["forward", 20], ["left", 90]), make(6, ["forward", 20], ["right", 60]),
    ];
    for (const program of programs) {
      const run = drive(program);
      expect(run.ending, text(pythonLines(program))).toBe("finished");
      expect(run.steps).toHaveLength(program.repeat * program.blocks.length);
      for (const lines of [pythonLines(program), arduinoLines(program)]) expect(round(driveCode(lines))).toEqual(round(run.end));
      const line = trail(run, poseAt(run, run.seconds + 1));
      expect(line.at(-1).map((v) => Math.round(v))).toEqual(round(run.end).map((v) => Math.round(v)));
    }
  });

  it("stops at the edge of the mat, and the program stops too", () => {
    for (const program of [make(4, ["forward", 100], ["right", 90]), make(10, ["back", 50]), make(2, ["right", 90], ["forward", 90])]) {
      const run = drive(program);
      expect(run.ending).toBe("edge");
      for (const { to } of run.steps) {
        expect(to.x).toBeGreaterThanOrEqual(MAT.edge - 0.01);
        expect(to.x).toBeLessThanOrEqual(MAT.width - MAT.edge + 0.01);
        expect(to.y).toBeGreaterThanOrEqual(MAT.edge - 0.01);
        expect(to.y).toBeLessThanOrEqual(MAT.height - MAT.edge + 0.01);
      }
    }
  });

  it("reaches the target only when the robot really comes there", () => {
    expect(drive(make(1, ["forward", 40])).reached).toBeNull();
    expect(drive(make(1, ["forward", 40], ["right", 90], ["forward", 30])).reached).toBeNull();
    expect(drive(make(1, ["forward", 40], ["right", 90], ["forward", 40])).reached).toBeGreaterThan(0);
    expect(drive(make(1, ["right", 45], ["forward", 60])).reached).toBeGreaterThan(0);
  });

  it("says at every moment which block is running, and leaves the light on", () => {
    const run = drive(make(2, ["forward", 20], ["light"], ["right", 90]));
    const seen = [];
    for (let t = 0; t < run.seconds; t += 0.02) { const { index } = poseAt(run, t); if (index >= 0 && seen.at(-1) !== index) seen.push(index); }
    expect(seen).toEqual([0, 1, 2, 3, 4, 5]);
    expect(poseAt(run, -0.2)).toMatchObject({ ...MAT.start, index: -1, done: false });
    expect(trail(run, poseAt(run, -0.2))).toEqual([[MAT.start.x, MAT.start.y]]);
    expect(poseAt(run, 0.1).light).toBe(false);
    expect(poseAt(run, run.seconds + 1)).toMatchObject({ light: true, done: true, index: -1 });
    expect(poseAt(drive({ repeat: 4, blocks: [] }), 0).done).toBe(true);
  });

  it("keeps numbers inside their limits, and at most six blocks", () => {
    let program = setValue(setRepeat(firstProgram(), 99), 1, 1000);
    expect([program.repeat, program.blocks[0].value]).toEqual([10, KINDS.forward.max]);
    program = setValue(setRepeat(program, 0), 2, -5);
    expect([program.repeat, program.blocks[1].value]).toEqual([1, KINDS.right.min]);
    for (let i = 0; i < 9; i++) program = addBlock(program, "forward");
    expect(program.blocks).toHaveLength(MOST_BLOCKS);
    expect(new Set(program.blocks.map((b) => b.id)).size).toBe(MOST_BLOCKS);
    expect(removeBlock(program, 1).blocks.map((b) => b.id)).not.toContain(1);
  });
});
