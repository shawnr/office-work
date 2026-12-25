// Ranks from Sr. Manager up: policies, projects, buyers and new technology.

import { expect, it, vi } from "vitest";
import { PROJECTS, TECHS } from "../data/projects";
import { TALKS } from "../data/talk";
import { CTO, DIRECTOR, RANKS, SR_DIRECTOR, SR_MANAGER, SVP, VP } from "./career";
import { Game, type Saved } from "./game";
import { Market } from "./market";
import { PROJECT_LIMIT, Projects } from "./projects";
import { sampleOffice } from "./sample";
import { load, save } from "./save";

const at = (rank: number, more: Partial<Saved> = {}) => {
  const game = new Game({ credits: 1e7, merit: RANKS[rank].merit, filed: 0, errors: 0, nodes: [], ...more }, () => 0.4);
  const [intake, file] = game.board.nodes;
  const label = game.board.add("label", 0.5, 0.9);
  game.link(intake.id, 0, label.id);
  game.link(label.id, 0, file.id);
  return game;
};

// Saves and loads the way the browser does.
function again(game: Game, change: (data: any) => void = () => {}): Game {
  let text = "";
  save(() => ({ getItem: () => null, setItem: (_, value) => (text = value) }), game.save(0));
  const data = JSON.parse(text);
  change(data);
  return new Game(load(() => ({ getItem: () => JSON.stringify(data), setItem: () => {} })), () => 0.4);
}

it("answers requests by policy, and leaves the rest to the player", () => {
  const game = at(SR_MANAGER);
  const { team } = game;
  team!.requests = [{ kind: "problem", from: team!.people[0].name, text: 0 }, { kind: "time", from: team!.people[1].name, text: 0, days: 3 }] as any;
  const news = vi.fn();
  game.onNews = news;
  const before = game.credits;
  expect(game.setPolicy("time", 2)).toBe(true);
  expect(game.credits).toBeLessThan(before);
  const after = game.credits;
  game.setPolicy("time", 2); // changing one is free
  expect(game.credits).toBe(after);
  for (let i = 0; i < 8; i++) game.tick(1);
  expect(team!.requests.map((r) => r.kind)).toEqual(["problem"]);
  expect(news).toHaveBeenCalledTimes(1);
});

it("shares filed items between the first three projects", () => {
  const projects = new Projects(() => 0.4);
  projects.tick(1, 6);
  expect(projects.list.map((p) => p.done)).toEqual([3, 2, 1]);
  projects.move(2, -2);
  projects.tick(1, 6);
  expect(projects.list.map((p) => p.done)).toEqual([4, 5, 3]);
});

it("finishes projects, drops late ones, and never runs out or piles up", () => {
  const idle = new Projects(() => 0.4);
  const late = Array.from({ length: 600 }, () => idle.tick(1, 0)).flat();
  expect(late.length).toBeGreaterThan(0);
  expect(late.every((n) => n.kind === "late")).toBe(true);
  const busy = new Projects(() => 0.4);
  for (let i = 0; i < 600; i++) {
    busy.tick(1, i < 300 ? 5 : 0);
    expect(busy.list.length).toBeGreaterThan(0);
    expect(busy.list.length).toBeLessThanOrEqual(PROJECT_LIMIT);
    expect(new Set(busy.list.map((p) => p.brief)).size).toBe(busy.list.length);
  }
  expect(busy.finished.length).toBeGreaterThan(2);
});

it("lets a finished project improve the board", () => {
  const game = at(DIRECTOR);
  const before = game.board.rate().credits;
  const pays = PROJECTS.findIndex((p) => p.perk === "pay");
  game.projects!.list = [{ brief: pays, size: 1, done: 1, due: 60 }];
  game.tick(1);
  game.tick(1);
  expect(game.board.rate().credits).toBeCloseTo(before * 1.1, 5);
});

it("keeps the list in the planner's order", () => {
  const game = at(SR_DIRECTOR);
  expect(game.hirePlanner()).toBe(true);
  const due = game.projects!.list.map((p) => p.due);
  expect(due).toEqual([...due].sort((a, b) => a - b));
});

it("pays less the longer one buyer is sold to", () => {
  const market = new Market();
  for (let i = 0; i < 200; i++) market.tick(1);
  expect(market.full).toEqual([1, 0, 0]);
  market.buyer = market.best();
  expect(market.buyer).not.toBe(0);
  for (let i = 0; i < 200; i++) market.tick(1);
  expect(market.full[0]).toBe(0);
});

it("reaches CTO only by turning on everything, the last thing last", () => {
  const game = at(SVP);
  const promoted = vi.fn();
  game.onPromotion = promoted;
  const way = TECHS.find((t) => t.id === "way")!;
  expect(game.research(way)).toBe(false);
  for (const tech of TECHS) expect(game.research(tech), tech.name).toBe(true);
  expect(game.rank).toBe(CTO);
  expect(promoted).toHaveBeenCalledExactlyOnceWith(CTO);
});

it("saves and loads all of it", () => {
  const game = at(SVP);
  game.setPolicy("rating", 1);
  game.hirePlanner();
  game.research(TECHS[0]);
  game.market!.buyer = 2;
  game.talks = { hello: 0, card: 2 };
  for (let i = 0; i < 100; i++) game.tick(1);
  const loaded = again(game);
  expect(loaded.save(0)).toEqual(game.save(0));
  expect(again(game, (data) => (data.ended = 2)).ended).toBe(2);
});

it("starts later work again when that part of a save is damaged", () => {
  const game = again(at(VP), (data) => {
    data.projects = { list: [{ brief: 999 }] };
    data.market = { buyer: 9 };
    data.techs = ["lasers"];
    data.ended = "yes";
  });
  expect(game.projects!.list.length).toBe(3);
  expect(game.market!.buyer).toBe(0);
  expect(game.techs).toEqual([]);
  expect(game.ended).toBeUndefined();
  expect(game.credits).toBe(1e7);
});

it("sends visitors one at a time, who wait and remember", () => {
  const game = at(2);
  expect(game.visitor).toBeUndefined();
  const met: string[] = [];
  const said: string[] = [];
  for (let i = 0; i < 3000; i++) {
    game.tick(1);
    if (i % 300 || !game.visitor) continue;
    const { talk, waited } = game.visitor;
    expect(waited).toBeGreaterThan(0);
    met.push(talk.id);
    said.push(game.line(talk));
    game.reply(1);
  }
  expect(met).toEqual(TALKS.filter((t) => t.rank <= game.rank).slice(0, met.length).map((t) => t.id));
  const again = met.indexOf("again");
  const { says } = TALKS.find((t) => t.id === "again")!;
  expect(said[again]).toBe(typeof says === "string" ? says : says.lines[1]);
});

it("only recalls talks that came before", () => {
  TALKS.forEach(({ says, replies, rank }, i) => {
    expect(replies.length).toBe(3);
    if (i > 0) expect(rank).toBeGreaterThanOrEqual(TALKS[i - 1].rank);
    if (typeof says !== "string") expect(TALKS.slice(0, i).some((t) => t.id === says.recall)).toBe(true);
  });
});

it("makes a sample office that works at every rank", () => {
  RANKS.forEach((_, rank) => {
    const game = new Game(sampleOffice(rank, 0));
    expect(game.rank).toBe(rank);
    if (rank > 0) expect(game.board.rate().credits).toBeGreaterThan(0);
  });
});

it("keeps what was said in saves from before talks had names", () => {
  const game = again(at(2), (data) => (data.talks = [2, 0, 1]));
  expect(game.talks).toEqual({ hello: 2, card: 0, weekend: 1 });
  expect(game.line(TALKS.find((t) => t.id === "again")!)).toContain("silence");
});
