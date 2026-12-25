import { expect, it } from "vitest";
import { BOARD_SIZE, openPlace, tidy } from "./layout";
import { Pipeline } from "./pipeline";
import type { Kind } from "./scripts";

const apart = (nodes: { x: number; y: number }[]) => {
  let least = Infinity;
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => (least = Math.min(least, Math.hypot(a.x - b.x, a.y - b.y)))));
  return least * BOARD_SIZE;
};

it("lays a full board out in order of flow without overlaps", () => {
  for (const tall of [true, false]) {
    const board = new Pipeline();
    for (let lane = 0; lane < 5; lane++) {
      const ids = (["intake", "fold", "steady", "label", "check", "file"] as Kind[]).map((kind) => board.add(kind, 0.5, 0.5).id);
      ids.slice(1).forEach((id, i) => board.link(ids[i], 0, id));
    }
    for (let i = 0; i < 6; i++) board.add("skim", 0.5, 0.5); // nothing linked
    tidy(board.nodes, tall);
    expect(apart(board.nodes)).toBeGreaterThan(90);
    for (const node of board.nodes) {
      expect(Math.min(node.x, node.y)).toBeGreaterThanOrEqual(0);
      expect(Math.max(node.x, node.y)).toBeLessThanOrEqual(1);
      for (const out of node.outs) {
        if (out === null) continue;
        const next = board.get(out)!;
        expect(tall ? next.y : next.x).toBeGreaterThan(tall ? node.y : node.x);
      }
    }
  }
});

it("finds an open place for each new Script, near where the player is looking", () => {
  const places: { x: number; y: number }[] = [];
  for (let i = 0; i < 36; i++) places.push(openPlace(places, { x: 0.5, y: 0.5 }));
  expect(apart(places)).toBeGreaterThan(120);
  for (const p of places) expect(Math.hypot(p.x - 0.5, p.y - 0.5)).toBeLessThan(0.45);
});
