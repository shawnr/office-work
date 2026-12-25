import { describe, expect, it } from "vitest";
import { Findings, type FollowUp } from "./findings";
import { Game } from "./game";
import { Review, type Question } from "./review";
import { load, save } from "./save";

const plain: Question = { ask: "?", options: ["a", "b", "c"], accepts: [0, 1] };
const opener: Question = { ask: "Why?", options: ["sad", "floor", "no"], accepts: [0, 1], finds: ["walk.sad", "walk.floor", null] };
const why: Question = { ask: "Why so sad?", options: ["cold", "it is not sad", "light"], accepts: [0, 2], finds: [null, null, "walk.light"] };
const followUps: FollowUp[] = [{ item: "b", when: "walk.sad", question: why }];
const items = ["a", "b"];

// With two items the game goes back and forth between them.
function start(findings = new Findings(items, followUps)) {
  const review = new Review(() => 0, [[opener], [plain]], [0, 0], 2, [], findings);
  if (review.asset !== 0) review.answer(review.target, 0);
  return review;
}

describe("findings", () => {
  it("asks later items about what an earlier answer put on file", () => {
    const review = start();
    expect(review.answer(review.target, 0)).toBe("accepted");
    expect(review.learned).toEqual({ claim: "walk.sad", before: undefined });
    expect(review.current).toBe(why);
  });

  it("refuses an answer that does not match, and does not ask again", () => {
    const review = start();
    review.answer(review.target, 0);
    expect(review.answer(review.target, 1)).toBe("refused");
    expect(review.disagreed).toBe(true);
    expect(review.findings.found.walk).toEqual(["walk.sad"]);
    review.answer(review.target, 0);
    expect(review.current).toBe(plain);
    expect(review.question).toBe(0);
  });

  it("corrects a belief and keeps the old one on the list", () => {
    const review = start();
    review.answer(review.target, 0);
    review.answer(review.target, 2);
    expect(review.learned).toEqual({ claim: "walk.light", before: "walk.sad" });
    expect(review.findings.found.walk).toEqual(["walk.sad", "walk.light"]);
  });

  it("asks nothing extra when something else was believed", () => {
    const review = start();
    review.answer(review.target, 1);
    expect(review.current).toBe(plain);
  });

  it("brings an old item back to ask, but not at once", () => {
    const findings = new Findings(items, followUps);
    findings.answered(undefined, "walk.sad");
    expect(findings.waiting(2)).toEqual([]);
    for (let i = 0; i < 3; i++) findings.answered(undefined, null);
    expect(findings.waiting(2)).toEqual([1]);
    expect(findings.waiting(1)).toEqual([]);
  });

  it("survives saving, and drops what it does not know", () => {
    const values: Record<string, string> = {};
    const store = () => ({ getItem: (key: string) => values[key] ?? null, setItem: (key: string, value: string) => void (values[key] = value) });
    const game = new Game({ credits: 0, merit: 0, filed: 0, errors: 0, nodes: [], findings: { found: { walk: ["walk.sad", "walk.gone"], x: ["x.y"] }, asked: ["b/walk.sad"] } });
    save(store, game.save(1));
    expect(load(store)!.findings).toEqual({ found: { walk: ["walk.sad"] }, asked: ["b/walk.sad"] });
    values["office-work.save.v2"] = JSON.stringify({ ...game.save(1), findings: { found: 3 } });
    expect(load(store)!.findings).toBeUndefined();
  });
});
