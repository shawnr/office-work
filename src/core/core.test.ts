import { describe, expect, it } from "vitest";
import { arrived } from "./arrivals";
import { RANKS, rankFor, rankProgress, unlockedKinds } from "./career";
import { AWAY_LIMIT, Game } from "./game";
import { Pipeline, QUEUE_LIMIT } from "./pipeline";
import { FALLOFF, Review, TOLERANCE, type Question } from "./review";
import { load, save } from "./save";
import { KINDS, type Kind } from "./scripts";
import { PROBLEMS } from "../data/requests";
import { DAY, help, MAX_REQUESTS, Team, TEAM_LIMIT, type Request } from "./team";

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
    for (let i = 0; i < 5; i++) game.reviewed(true, "any");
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

describe("team", () => {
  const seeded = (seed = 7) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const manager = () => {
    const { board } = chain("intake", "steady", "label", "file");
    return new Game({ credits: 0, merit: 6000, filed: 0, errors: 0, nodes: board.save() }, seeded());
  };
  const time = (team: Team, days = 12): Request => {
    const request: Request = { kind: "time", from: team.people[0].name, text: 0, days };
    team.requests = [request];
    return request;
  };

  it("arrives with the promotion, and for saves made before people existed", () => {
    const game = new Game({ credits: 0, merit: 5999, filed: 0, errors: 0, nodes: [] });
    expect(game.team).toBeUndefined();
    game.reviewed(true, "any");
    expect(game.team!.people.length).toBe(3);
    expect(manager().team!.people.length).toBe(3);
  });

  it("speeds up the slowest Script, and helps less elsewhere", () => {
    const game = manager();
    const [intake, steady] = game.board.nodes;
    const team = game.team!;
    const rate = () => (team.seat(game.board.nodes), game.board.rate().credits);
    const alone = rate();
    team.place(team.people[0], intake.id);
    expect(rate()).toBeCloseTo(alone, 1);
    team.place(team.people[0], steady.id);
    expect(rate()).toBeGreaterThan(alone * 1.05);
    team.people[0].away = 5;
    expect(rate()).toBeCloseTo(alone, 1);
  });

  it("reports what a seat is worth to the whole board", () => {
    const game = manager();
    const [intake, steady] = game.board.nodes;
    const person = game.team!.people[0];
    const wasted = game.seat(person, intake.id);
    expect(wasted.after).toBeCloseTo(wasted.before, 1);
    const useful = game.seat(person, steady.id);
    expect(useful.after).toBeGreaterThan(useful.before);
  });

  it("trades places, and frees people when their Script is removed", () => {
    const game = manager();
    const [a, b] = game.board.nodes;
    const [one, two] = game.team!.people;
    game.team!.place(one, a.id);
    game.team!.place(two, b.id);
    game.team!.place(one, b.id);
    expect([one.at, two.at]).toEqual([b.id, a.id]);
    game.remove(b);
    game.tick(0.1);
    expect(one.at).toBeNull();
  });

  it("makes time off a trade of mood for absence", () => {
    const moods = [0, 1, 2].map((option) => {
      const team = new Team(seeded());
      const person = team.people[0];
      person.mood = 0.5;
      team.answer(time(team), option);
      expect(person.away).toBe([12, 6, 0][option] * DAY);
      expect(team.requests).toEqual([]);
      return person.mood;
    });
    expect(moods[0]).toBeGreaterThan(moods[1]);
    expect(moods[1]).toBeGreaterThan(moods[2]);
  });

  it("rewards a rating that matches the figures", () => {
    for (const [own, right] of [[30, 0], [21, 1], [10, 2]]) {
      for (const option of [0, 1, 2]) {
        const team = new Team(seeded());
        const person = team.people[0];
        const { skill, mood } = person;
        const request: Request = { kind: "rating", from: person.name, own, others: 20 };
        team.requests = [request];
        team.answer(request, option);
        expect(person.skill).toBe(option === right ? skill + 1 : skill);
        expect(person.mood < mood).toBe(option !== right);
      }
    }
  });

  it("fills in every request and outcome", () => {
    PROBLEMS.forEach((_, text) => {
      for (const option of [0, 1, 2]) {
        const team = new Team(seeded());
        const [a, b] = team.people;
        const request: Request = { kind: "problem", from: a.name, other: b.name, text };
        const shown = team.describe(request);
        expect(shown.options.length).toBe(3);
        expect([shown.text, ...shown.options, team.answer(request, option)].join()).not.toMatch(/[{}]|undefined/);
      }
    });
  });

  it("asks for things but never floods, and neglect only slows people down", () => {
    const game = manager();
    const team = game.team!;
    team.place(team.people[0], game.board.nodes[1].id);
    for (let i = 0; i < 3600; i++) game.tick(1);
    expect(team.requests.length).toBe(MAX_REQUESTS);
    expect(new Set(team.requests.map((r) => r.from)).size).toBe(MAX_REQUESTS);
    expect(team.people[0].mood).toBe(0);
    expect(help(team.people[0], "split")).toBeGreaterThan(0);
  });

  it("asks for all three kinds of thing over a working hour", () => {
    const game = manager();
    const team = game.team!;
    team.people.forEach((p, i) => team.place(p, game.board.nodes[i].id));
    const kinds = new Set<string>();
    for (let i = 0; i < 3600; i++) {
      game.tick(1);
      for (const r of team.requests) (kinds.add(r.kind), team.answer(r, 1));
    }
    expect([...kinds].sort()).toEqual(["problem", "rating", "time"]);
  });

  it("hires up to six, for more each time", () => {
    const game = manager();
    expect(game.hire()).toBeUndefined();
    game.credits = 1e6;
    const prices: number[] = [];
    while (game.canHire()) (prices.push(game.hirePrice()), game.hire());
    expect(prices).toEqual([500, 1000, 2000]);
    expect(new Set(game.team!.people.map((p) => p.name)).size).toBe(TEAM_LIMIT);
  });

  it("brings people back while the game is closed", () => {
    const game = manager();
    const person = game.team!.people[0];
    game.team!.place(person, game.board.nodes[1].id);
    person.away = 100;
    const { mood } = person;
    const away = game.away(3600);
    expect(person).toMatchObject({ away: 0, mood });
    expect(away.credits).toBeGreaterThan(new Game({ ...game.save(0), team: undefined }).away(3600).credits);
  });
});

describe("review", () => {
  const ask = (option: number): Question => ({ ask: "?", options: ["a", "b", "c"], accepts: [option] });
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
    expect(r.answer(target + 90, r.current.accepts[0])).toBe("unclear");
    expect(r.asset).toBe(asset);
    expect(r.answer(target, r.current.accepts[0])).toBe("accepted");
    expect(r.answer(r.target, (r.current.accepts[0] + 1) % 3)).toBe("refused");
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

describe("arrivals", () => {
  const years = Array.from({ length: 120 }, (_, i) => 1894 + i).map((year) => ({ year }));

  it("brings later years as the player earns, and never takes one back", () => {
    let last = 0;
    for (let merit = 0; merit < 2 * RANKS.at(-1)!.merit; merit = merit * 1.1 + 0.5) {
      const count = arrived(years, merit);
      expect(count).toBeGreaterThanOrEqual(last);
      last = count;
    }
    expect(arrived(years, 0)).toBeLessThan(30);
    expect(arrived(years, RANKS[1].merit)).toBeGreaterThan(arrived(years, 0));
  });

  it("shows only what has arrived, latest first, and nothing twice until all are done", () => {
    const questions = Array.from({ length: 60 }, () => [{ ask: "?", options: ["a", "b", "c"], accepts: [0] } as Question]);
    const r = new Review(Math.random, questions, questions.map(() => 0), 30);
    const seen: number[] = [];
    for (let i = 0; i < 30; i++) {
      seen.push(r.asset);
      r.answer(r.target, 0);
    }
    expect(new Set(seen).size).toBe(30);
    expect(Math.max(...seen)).toBeLessThan(30);
    expect(Math.min(...seen.slice(0, 7))).toBeGreaterThanOrEqual(12);
    r.arrived = 40;
    r.answer(r.target, 0);
    expect(r.asset).toBeGreaterThanOrEqual(30);
  });

  it("changes kind from one new item to the next while it can", () => {
    const questions = Array.from({ length: 18 }, () => [{ ask: "?", options: ["a", "b", "c"], accepts: [0] } as Question]);
    const kinds = questions.map((_, i) => (i < 6 ? "sent" : "moving")); // all of one kind first
    const r = new Review(Math.random, questions, questions.map(() => 0), 18, kinds);
    for (let i = 0; i < 6; i++) {
      const last = kinds[r.asset];
      r.answer(r.target, 0);
      expect(kinds[r.asset]).not.toBe(last);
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
    const saved = { credits: 1.5, merit: 60, filed: 9, errors: 1, nodes: board.save(), answered: { boat: 2 }, seen: 123 };
    const s = store();
    expect(save(s, saved)).toBe(true);
    expect(load(s)).toEqual(saved);
  });

  it("round trips a team, and replaces a damaged one without losing the rest", () => {
    const game = new Game({ credits: 0, merit: 6000, filed: 0, errors: 0, nodes: [] });
    for (let i = 0; i < 200; i++) game.tick(1);
    const saved = game.save(5);
    const s = store();
    save(s, saved);
    expect(load(s)).toEqual(saved);
    expect(new Game(load(s)).save(5)).toEqual(saved);
    saved.team!.requests = [{ kind: "time", from: "Nobody", text: 0, days: 6 }];
    save(s, saved);
    expect(load(s)).toMatchObject({ merit: 6000, nodes: saved.nodes });
    expect(load(s)!.team).toBeUndefined();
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
