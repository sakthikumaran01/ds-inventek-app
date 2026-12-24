import { describe, expect, it } from "vitest";
import content from "@/data/content.json";
import { begin, COURSE, createGame, FIELD, GATES, score, SECONDS, step } from "@/lib/arenaGame";
import { resultText } from "@/components/products/SportsGame";

const { modes, end, score: words } = content.products.sports.preview;
const to = (r, x, y, boost = false) => { const dx = x - r.x, dy = y - r.y, far = Math.hypot(dx, dy) || 1; return { x: dx / far, y: dy / far, boost }; };

/** Plays one game to its end with a player made of one rule. */
function play(mode, player, seed = 7) {
  const game = createGame(mode, seed), events = [];
  begin(game);
  for (let i = 0; i < 60 * 45 && game.phase !== "done"; i++) {
    step(game, player(game), 1 / 60);
    events.push(...game.events.map((e) => e.type));
    for (const r of [game.you, game.rival]) expect(Number.isFinite(r.x + r.y + r.a)).toBe(true);
  }
  expect(game.phase).toBe("done");
  return { game, events };
}

const nobody = () => ({ x: 0, y: 0, boost: false });
const chase = (g) => to(g.you, g.rival.x, g.rival.y, Math.hypot(g.rival.x - g.you.x, g.rival.y - g.you.y) < 3);
const racer = (g) => {
  const gate = GATES[COURSE[g.gate]] || GATES[6], along = (g.you.x - gate.x) * Math.cos(gate.a) + (g.you.y - gate.y) * Math.sin(gate.a), k = along < -1.4 ? -1 : 0.8;
  return to(g.you, gate.x + Math.cos(gate.a) * k, gate.y + Math.sin(gate.a) * k);
};
/** Gets behind the ball and pushes it to the free side of the goal. */
const striker = ({ you, rival, ball }) => {
  const aim = rival.y > 0 ? -1.2 : 1.2, l = Math.hypot(8.2 - ball.x, aim - ball.y), ux = (8.2 - ball.x) / l, uy = (aim - ball.y) / l;
  const rx = ball.x - you.x, ry = ball.y - you.y, behind = rx * ux + ry * uy, side = -rx * uy + ry * ux;
  if (behind > 0.6 && Math.abs(side) < 0.35 + behind * 0.12) return to(you, ball.x + ux * 1.5, ball.y + uy * 1.5);
  if (behind > 0.9) return to(you, ball.x - ux * 1.5, ball.y - uy * 1.5);
  const s = side > 0 ? 1 : -1;
  return to(you, ball.x - ux * 2.2 - uy * s * 1.5, ball.y - uy * 2.2 + ux * s * 1.5);
};

describe("the four events of the preview", () => {
  it("goes by the clock, not by the number of pictures: also at three pictures a second", () => {
    const secondsUntil = (phase, gap) => {
      const game = createGame("soccer", 7);
      let seconds = 0;
      for (begin(game); game.phase !== phase && seconds < 60; seconds += gap) step(game, nobody(), gap);
      return seconds;
    };
    for (const phase of ["play", "over"]) expect(Math.abs(secondsUntil(phase, 1 / 3) - secondsUntil(phase, 1 / 60))).toBeLessThan(0.7);
  });

  it.each(modes.map((m) => m.id))("%s starts after three beats and always comes to an end", (mode) => {
    const game = createGame(mode);
    step(game, { x: 1, y: 0 }, 1);
    expect([game.phase, game.left]).toEqual(["ready", SECONDS[mode]]);
    const { game: over, events } = play(mode, nobody);
    expect(events.filter((e) => e === "go")).toHaveLength(1);
    expect(events.filter((e) => e === "end")).toHaveLength(1);
    expect(end[mode]).toHaveProperty(over.result.key);
    expect(words[mode]).toBeTruthy();
    // 25 to 30 seconds, as promised in the plan
    expect(SECONDS[mode]).toBeGreaterThanOrEqual(25);
    expect(SECONDS[mode]).toBeLessThanOrEqual(30);
  });

  it("soccer: a good player scores, a player who does nothing does not", () => {
    const { game, events } = play("soccer", striker);
    expect(game.goals).toBeGreaterThan(0);
    expect(events.filter((e) => e === "goal")).toHaveLength(game.goals);
    expect(score(game)).toBe(String(game.goals));
    expect(play("soccer", nobody).game.result.key).toBe("none");
  });

  it("race: all gates in the right order win, with the time", () => {
    const { game } = play("race", racer);
    expect(game.result.key).toBe("won");
    expect(Number(game.result.values[0])).toBeLessThan(SECONDS.race);
    expect(game.gate).toBe(COURSE.length);
    expect(score(play("race", nobody).game)).toBe(`0 / ${COURSE.length}`);
  });

  it("sumo: who stands still is pushed out, who pushes can win", () => {
    expect(play("sumo", nobody).game.result.key).toBe("lost");
    expect([1, 2, 3, 4].map((seed) => play("sumo", chase, seed).game.result.key)).toContain("won");
  });

  it("war: hits take health, and the robot without health stops", () => {
    const { game, events } = play("war", chase);
    expect(events).toContain("hit");
    expect(game.result.key).toBe("won");
    expect([game.rival.health, score(game)]).toEqual([0, "100 %"]);
    expect(play("war", nobody).game.you.health).toBeLessThan(100);
  });

  it("nobody leaves the arena, even with full speed against the wall", () => {
    const { game } = play("war", (g) => ({ x: 1, y: Math.sin(g.clock * 3), boost: Math.floor(g.clock) % 2 === 0 }));
    for (const r of [game.you, game.rival]) {
      expect(Math.abs(r.x)).toBeLessThanOrEqual(FIELD.w);
      expect(Math.abs(r.y)).toBeLessThanOrEqual(FIELD.h);
    }
  });

  it("goes the same way at 30 and at 120 pictures a second", () => {
    const at = (rate) => { const g = createGame("race", 3); begin(g); for (let i = 0; i < rate * 4; i++) step(g, { x: 1, y: 0.1 }, 1 / rate); return g.you.x; };
    expect(at(30)).toBeCloseTo(at(120), 1);
  });

  it("tells the result in a full sentence", () => {
    expect(resultText(end.soccer, { key: "many", values: [3] })).toBe("3 goals. Great driving!");
    expect(resultText(end.race, { key: "some", values: [4, 13] })).toMatch(/^4 of 13 gates\./);
    expect(resultText(end.race, { key: "won", values: ["19.4"] })).toBe("All gates in 19.4 seconds!");
    expect(resultText(end.war, { key: "time", values: [45] })).toBe("Time is up. Damage to your rival: 45 %.");
    expect(resultText(end.sumo, { key: "won", values: [] })).toBe(end.sumo.won);
  });
});
