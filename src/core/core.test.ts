import { describe, expect, it } from "vitest";
import { RANKS, rankFor, rankProgress, unlockedKinds } from "./career";
import { AWAY_LIMIT, Game } from "./game";
import { Pipeline, QUEUE_LIMIT } from "./pipeline";
import { FALLOFF, Review, TOLERANCE, type Question } from "./review";
import { load, save } from "./save";
import { KINDS, type Kind } from "./scripts";

// Builds a straight line of Scripts and returns its output per second.
function chain(...kinds: Kind[]) {
  const board = new Pipeline();
  const nodes = kinds.map((kind) => board.add(kind, 0.5, 0.5));
  for (let i = 1; i < nodes.length; i++) {
    expect(board.link(nodes[i - 1].id, 0, nodes[i].id)).toBe("linked");
  }
  return { board, nodes, rate: board.rate() };
}

describe("career", () => {
  it("promotes on the threshold", () => {
    expect(rankFor(4.99)).toBe(0);
    expect(rankFor(5)).toBe(1);
    expect(rankProgress(0)).toBe(0);
    expect(rankProgress(1e9)).toBe(1);
  });

  it("puts ranks between Trainee and Manager, in rising order", () => {
    const titles = RANKS.map((r) => r.title);
    expect(titles.indexOf("Manager") - titles.indexOf("Trainee")).toBeGreaterThan(2);
    for (let i = 1; i < RANKS.length; i++) expect(RANKS[i].merit).toBeGreaterThan(RANKS[i - 1].merit);
  });

  it("unlocks every Script exactly once", () => {
    expect(unlockedKinds(1e9).sort()).toEqual([...KINDS].sort());
  });
});

describe("pipeline", () => {
  it("pays nothing for unlabelled items", () => {
    const { rate } = chain("intake", "file");
    expect(rate.filed).toBeGreaterThan(0);
    expect(rate.credits).toBe(0);
  });

  it("gives different results for the same Scripts in a different order", () => {
    const good = chain("intake", "steady", "label", "file").rate;
    const bad = chain("intake", "label", "steady", "file").rate;
    expect(good.credits).toBeGreaterThan(bad.credits * 1.5);
  });

  it("runs only as fast as its slowest Script", () => {
    expect(chain("intake", "steady", "label", "file").rate.filed).toBeCloseTo(1 / 2, 1);
    expect(chain("intake", "label", "file").rate.filed).toBeCloseTo(1 / 1.5, 1);
  });

  it("speeds up when slow work is split", () => {
    const board = new Pipeline();
    const [intake, split, a, b, label, file] = (
      ["intake", "split", "steady", "steady", "label", "file"] as Kind[]
    ).map((kind) => board.add(kind, 0.5, 0.5).id);
    board.link(intake, 0, split);
    board.link(split, 0, a);
    board.link(split, 1, b);
    board.link(a, 0, label);
    board.link(b, 0, label);
    board.link(label, 0, file);
    expect(board.rate().credits).toBeGreaterThan(chain("intake", "steady", "label", "file").rate.credits * 1.25);
  });

  it("makes folding early a trade of clarity for speed", () => {
    const plain = chain("intake", "steady", "label", "file").rate;
    const folded = chain("intake", "fold", "steady", "label", "file").rate;
    expect(folded.filed).toBeGreaterThan(plain.filed);
    expect(folded.credits / folded.filed).toBeLessThan(plain.credits / plain.filed);
  });

  it("does not let Enlarge or Fold stack", () => {
    const once = chain("intake", "enlarge", "steady", "label", "file").rate;
    const twice = chain("intake", "enlarge", "enlarge", "steady", "label", "file").rate;
    expect(twice.credits).toBeCloseTo(once.credits, 1);
    const fold = chain("intake", "fold", "steady", "label", "file").rate;
    const folds = chain("intake", "fold", "fold", "steady", "label", "file").rate;
    expect(folds.credits).toBeCloseTo(fold.credits, 1);
  });

  it("refuses loops and links into Intake", () => {
    const { board, nodes } = chain("intake", "steady", "label");
    expect(board.link(nodes[2].id, 0, nodes[1].id)).toBe("loop");
    expect(board.link(nodes[1].id, 0, nodes[1].id)).toBe("loop");
    expect(board.link(nodes[2].id, 0, nodes[0].id)).toBe("no-input");
  });

  it("backs up without losing or overfilling when a link is missing", () => {
    const { board, nodes } = chain("intake", "steady");
    board.advance(120);
    expect(nodes[1].queue.length).toBe(QUEUE_LIMIT);
    expect(board.isStuck(nodes[1])).toBe(true);
  });

  it("drops links and moving items when a Script is removed", () => {
    const { board, nodes } = chain("intake", "steady", "label", "file");
    board.advance(10.1);
    board.remove(nodes[1].id);
    expect(nodes[0].outs).toEqual([null]);
    expect(() => board.advance(10)).not.toThrow();
  });
});

describe("game", () => {
  it("lays out a starter board on the first promotion", () => {
    const game = new Game();
    const promotions: number[] = [];
    game.onPromotion = (rank) => promotions.push(rank);
    for (let i = 0; i < 5; i++) game.reviewed(true);
    expect(promotions).toEqual([1]);
    expect(game.board.nodes.map((n) => n.kind)).toEqual(["intake", "file"]);
  });

  it("charges for Scripts and does not sell locked ones", () => {
    const game = new Game();
    game.credits = 1000;
    expect(game.buy("label", 0, 0)).toBeUndefined();
    game.merit = 5;
    const price = game.price("label");
    expect(game.buy("label", 0, 0)).toBeDefined();
    expect(game.credits).toBe(1000 - price);
    expect(game.price("label")).toBeGreaterThan(price);
  });

  it("never profits from buying and removing", () => {
    const game = new Game();
    game.credits = 1000;
    game.merit = 1e6;
    for (const kind of KINDS) game.remove(game.buy(kind, 0, 0)!);
    expect(game.credits).toBeLessThan(1000);
  });

  it("caps time away", () => {
    const { board } = chain("intake", "label", "file");
    const saved = { credits: 0, merit: 5, filed: 0, errors: 0, nodes: board.save() };
    const long = new Game(saved).away(AWAY_LIMIT * 10);
    const full = new Game(saved).away(AWAY_LIMIT);
    expect(long).toEqual(full);
    expect(full.credits).toBeGreaterThan(0);
    expect(new Game(saved).away(-50).credits).toBe(0);
  });
});

describe("review", () => {
  const ask = (answer: number): Question => ({ ask: "?", options: ["a", "b", "c"], answer });
  const review = (count = 4) => {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    return new Review(random, Array.from({ length: count }, (_, i) => [ask(i % 3)]));
  };

  it("goes from noise to clear as the ring nears the target", () => {
    const r = review();
    expect(r.clarity(r.target + TOLERANCE)).toBe(1);
    expect(r.clarity(r.target + 360)).toBe(1);
    expect(r.clarity(r.target + FALLOFF)).toBe(0);
  });

  it("only takes answers to clear items", () => {
    const r = review();
    const { asset, target } = r;
    expect(r.answer(target + 90, r.current.answer)).toBe("unclear");
    expect(r.asset).toBe(asset);
    expect(r.answer(target, r.current.answer)).toBe("right");
    expect(r.answer(r.target, (r.current.answer + 1) % 3)).toBe("wrong");
  });

  it("never repeats an item back to back or starts one already clear", () => {
    const r = review();
    for (let i = 0; i < 300; i++) {
      const { asset, target } = r;
      r.answer(target, 0);
      expect(r.asset).not.toBe(asset);
      expect(r.clarity(target)).toBeLessThan(1);
    }
  });
});

describe("save", () => {
  const store = (values: Record<string, string> = {}) => () => ({
    getItem: (key: string) => values[key] ?? null,
    setItem: (key: string, value: string) => void (values[key] = value),
  });

  it("round trips a board with links", () => {
    const { board } = chain("intake", "steady", "label", "file");
    const saved = { credits: 1.5, merit: 60, filed: 9, errors: 1, nodes: board.save(), seen: 123 };
    const s = store();
    expect(save(s, saved)).toBe(true);
    expect(load(s)).toEqual(saved);
  });

  it("still loads a version 1 save", () => {
    const s = store({ "office-work.save.v1": '{"reviews":12,"errors":3}' });
    expect(load(s)).toMatchObject({ credits: 12, merit: 12, errors: 3 });
  });

  it("starts fresh on a missing or damaged save", () => {
    const good = new Game({ credits: 0, merit: 5, filed: 0, errors: 0, nodes: [] }).save(1);
    const badLink = structuredClone(good);
    badLink.nodes[0].outs = [99];
    for (const bad of ["{", "[]", "{}", JSON.stringify(badLink)]) {
      expect(load(store({ "office-work.save.v2": bad }))).toBeUndefined();
    }
    expect(load(store())).toBeUndefined();
  });

  it("survives blocked storage", () => {
    const blocked = () => { throw new Error("blocked"); };
    expect(load(blocked)).toBeUndefined();
    expect(save(blocked, new Game().save(0))).toBe(false);
  });
});
