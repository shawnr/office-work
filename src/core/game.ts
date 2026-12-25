// Everything the player owns: credits, rank and the Script board.

import { PERK_WORDS, PROJECTS, TECH_UNIT, TECHS, type Tech } from "../data/projects";
import { TALKS, type Talk } from "../data/talk";
import type { SavedFindings } from "./findings";
import { CTO, DIRECTOR, MANAGER, RANKS, rankFor, unlockedKinds, VP } from "./career";
import { tidy } from "./layout";
import { Market, type SavedMarket } from "./market";
import { Pipeline, type LinkResult, type Node, type SavedNode } from "./pipeline";
import { Projects, type SavedProjects } from "./projects";
import { MAX_LEVEL, SCRIPTS, type Kind } from "./scripts";
import { Team, TEAM_LIMIT, TEAM_START, type Person, type Policies, type SavedTeam } from "./team";

export const AWAY_LIMIT = 8 * 60 * 60;
const LONG_AWAY_LIMIT = 24 * 60 * 60; // with a better jar
const MAX_NODES = 36;
const HIRE_COST = 500;
export const POLICY_COST: Record<keyof Policies, number> = { time: 2500, problem: 4000, rating: 6000 };
const VISIT_AFTER = 100; // seconds of peace between two visitors
export const PLANNER_COST = 25_000;

export type Saved = {
  credits: number;
  merit: number;
  filed: number;
  errors: number;
  nodes: SavedNode[];
  team?: SavedTeam; // from Manager up
  projects?: SavedProjects; // from Director
  market?: SavedMarket; // from VP
  techs?: string[]; // from SVP
  talks?: Record<string, number>; // what the player said to each visitor, by the talk's id
  ended?: number; // the last choice, once the ending has been played
  answered?: Record<string, number>; // times each item was answered by hand, by id
  findings?: SavedFindings; // what the office believes, from the player's answers
  roomy?: boolean; // places are on the large board. Older saves are laid out again
  seen: number; // when the save was made, in milliseconds
};

export type Away = { seconds: number; credits: number; filed: number };

export class Game {
  credits = 0;
  merit = 0;
  filed = 0;
  errors = 0;
  board: Pipeline;
  team?: Team;
  projects?: Projects;
  market?: Market;
  techs: string[] = [];
  talks: Record<string, number> = {};
  private peace = 0; // seconds since the last visitor
  ended?: number;
  answered: Record<string, number> = {};
  findings?: SavedFindings;
  onPromotion: (rank: number) => void = () => {};
  onNews: (text: string) => void = () => {}; // things that happen without the player

  constructor(saved?: Omit<Saved, "seen">, private random: () => number = Math.random) {
    this.board = new Pipeline(saved?.nodes);
    if (saved) {
      this.credits = saved.credits;
      this.merit = saved.merit;
      this.filed = saved.filed;
      this.errors = saved.errors;
      this.answered = { ...saved.answered };
      this.findings = saved.findings;
    }
    if (saved && !saved.roomy) tidy(this.board.nodes, true);
    if (this.rank >= 1 && this.board.nodes.length === 0) this.welcomeBoard();
    if (this.rank >= MANAGER) this.team = new Team(this.random, saved?.team);
    if (this.rank >= DIRECTOR) this.projects = new Projects(this.random, saved?.projects);
    if (this.rank >= VP) this.market = new Market(saved?.market);
    this.techs = [...(saved?.techs ?? [])];
    this.talks = { ...saved?.talks };
    this.ended = saved?.ended;
    this.team?.seat(this.board.nodes);
    this.tune();
  }

  get rank(): number {
    return rankFor(this.merit);
  }

  private welcomeBoard() {
    this.board.add("intake", 0.44, 0.44);
    this.board.add("file", 0.56, 0.56);
  }

  private earn(credits: number, filed: number) {
    const before = this.rank;
    this.credits += credits;
    this.merit += credits;
    this.filed += filed;
    for (let rank = before + 1; rank <= this.rank; rank++) {
      if (rank === 1 && this.board.nodes.length === 0) this.welcomeBoard();
      if (rank === MANAGER) this.team = new Team(this.random);
      if (rank === DIRECTOR) this.projects = new Projects(this.random);
      if (rank === VP) this.market = new Market();
      this.onPromotion(rank);
    }
  }

  // Also pays a few seconds of what the board earns, so that reviewing by hand
  // stays worth doing at every rank.
  manualPay(): number {
    return this.rank + 1 + Math.floor(this.board.rate().credits * 5);
  }

  reviewed(accepted: boolean, id: string) {
    this.answered[id] = (this.answered[id] ?? 0) + 1;
    if (accepted) this.earn(this.manualPay(), 1);
    else this.errors += 1;
  }

  // Who is standing by the desk, if anyone, and for how long.
  get visitor(): { talk: Talk; waited: number } | undefined {
    const talk = TALKS.find((t) => !(t.id in this.talks));
    if (!talk || this.rank < talk.rank || this.peace < VISIT_AFTER) return undefined;
    return { talk, waited: this.peace - VISIT_AFTER };
  }

  // Some visitors remember what the player said to them before.
  line({ says }: Talk): string {
    if (typeof says === "string") return says;
    return says.lines[this.talks[says.recall] ?? 0];
  }

  reply(choice: number): string {
    const { talk } = this.visitor!;
    this.talks[talk.id] = choice;
    this.peace = 0;
    return talk.replies[choice][1];
  }

  tick(seconds: number) {
    this.peace += seconds;
    const said = this.team?.tick(seconds, this.board.nodes);
    if (said) this.onNews(said);
    this.team?.seat(this.board.nodes);
    this.market?.tick(seconds);
    if (this.market && this.has("broker")) this.market.buyer = this.market.best();
    this.tune();
    const { credits, filed } = this.board.advance(seconds);
    if (filed > 0) this.earn(credits, filed);
    for (const { kind, project } of this.projects?.tick(seconds, filed) ?? []) {
      const { name, result, perk } = PROJECTS[project.brief];
      if (kind === "late") {
        this.onNews(`"${name}" was late, and has been put in a drawer.`);
        continue;
      }
      if (perk === "mood") this.team?.cheerAll(0.3);
      if (perk === "bonus") this.earn(this.board.rate().credits * 90, 0);
      this.onNews(`${result} ${PERK_WORDS[perk]}.`);
    }
  }

  has(tech: string): boolean {
    return this.techs.includes(tech);
  }

  // Adds up what projects, buyers and new technology do to the board.
  private tune() {
    const done = (perk: "pay" | "speed" | "clarity") => this.projects?.count(perk) ?? 0;
    this.board.tuning = {
      pay: (1 + 0.1 * done("pay")) * (this.market ? this.market.price(this.market.buyer) : 1) * (this.has("opinion") ? 1.5 : 1),
      speed: (1 + 0.06 * done("speed")) * (this.has("walls") ? 4 / 3 : 1),
      clarity: Math.min(0.3, 0.02 * done("clarity")) + (this.has("ear") ? 0.12 : 0),
    };
  }

  setPolicy(kind: keyof Policies, answer: number): boolean {
    const { policies } = this.team!;
    if (policies[kind] === null) {
      if (this.credits < POLICY_COST[kind]) return false;
      this.credits -= POLICY_COST[kind];
    }
    policies[kind] = answer;
    return true;
  }

  hirePlanner(): boolean {
    if (this.credits < PLANNER_COST) return false;
    this.credits -= PLANNER_COST;
    this.projects!.planner = true;
    this.projects!.rule = 0;
    this.projects!.plan();
    return true;
  }

  techPrice(tech: Tech): number {
    return tech.cost * TECH_UNIT;
  }

  // The last one needs every other one first.
  canResearch(tech: Tech): boolean {
    const ready = tech.id !== "way" || TECHS.every((t) => t.id === "way" || this.has(t.id));
    return ready && !this.has(tech.id) && this.credits >= this.techPrice(tech);
  }

  research(tech: Tech): boolean {
    if (!this.canResearch(tech)) return false;
    this.credits -= this.techPrice(tech);
    this.techs.push(tech.id);
    this.tune();
    if (tech.id === "way") {
      const { rank } = this;
      this.merit = Math.max(this.merit, RANKS[CTO].merit);
      if (rank < CTO) this.onPromotion(CTO);
    }
    return true;
  }

  // Credits the board for time when the page was closed or hidden.
  away(seconds: number): Away {
    const counted = Math.min(Math.max(0, seconds), this.has("jar") ? LONG_AWAY_LIMIT : AWAY_LIMIT);
    this.team?.rest(counted);
    this.team?.seat(this.board.nodes);
    const rate = this.board.rate();
    const result = {
      seconds: counted,
      credits: rate.credits * counted,
      filed: Math.floor(rate.filed * counted),
    };
    this.earn(result.credits, result.filed);
    return result;
  }

  price(kind: Kind): number {
    return Math.ceil(SCRIPTS[kind].cost * 1.6 ** this.board.count(kind));
  }

  canBuy(kind: Kind): boolean {
    return (
      unlockedKinds(this.merit).includes(kind) &&
      this.credits >= this.price(kind) &&
      this.board.nodes.length < MAX_NODES
    );
  }

  buy(kind: Kind, x: number, y: number): Node | undefined {
    if (!this.canBuy(kind)) return undefined;
    this.credits -= this.price(kind);
    return this.board.add(kind, x, y);
  }

  upgradePrice(node: Node): number {
    return Math.ceil(SCRIPTS[node.kind].cost * 1.5 * 2.2 ** (node.level - 1));
  }

  canUpgrade(node: Node): boolean {
    return node.level < MAX_LEVEL && this.credits >= this.upgradePrice(node);
  }

  upgrade(node: Node): boolean {
    if (!this.canUpgrade(node)) return false;
    this.credits -= this.upgradePrice(node);
    node.level += 1;
    return true;
  }

  // Removing gives back half of what the next one would have cost before this one.
  refund(node: Node): number {
    return Math.floor((SCRIPTS[node.kind].cost * 1.6 ** (this.board.count(node.kind) - 1)) / 2);
  }

  remove(node: Node) {
    this.credits += this.refund(node);
    this.board.remove(node.id);
  }

  // Seats someone and returns credits per second before and after, so the
  // player can tell whether that Script was the one holding things up.
  seat(person: Person, node: number | null): { before: number; after: number } {
    const before = this.board.rate().credits;
    this.team!.place(person, node);
    this.team!.seat(this.board.nodes);
    return { before, after: this.board.rate().credits };
  }

  hirePrice(): number {
    return HIRE_COST * 2 ** ((this.team?.people.length ?? TEAM_START) - TEAM_START);
  }

  canHire(): boolean {
    return !!this.team && this.team.people.length < TEAM_LIMIT && this.credits >= this.hirePrice();
  }

  hire(): Person | undefined {
    if (!this.canHire()) return undefined;
    this.credits -= this.hirePrice();
    return this.team!.join();
  }

  link(from: number, output: number, to: number): LinkResult {
    return this.board.link(from, output, to);
  }

  save(now: number): Saved {
    const { credits, merit, filed, errors, answered, findings, techs, talks, ended } = this;
    return {
      credits, merit, filed, errors, answered, findings, nodes: this.board.save(),
      team: this.team?.save(), projects: this.projects?.save(), market: this.market?.save(),
      techs: [...techs], talks: { ...talks }, ended, roomy: true, seen: now,
    };
  }
}
