// The player's people. Each one can sit with a Script and speed it up. They
// ask for things, and the answers change their mood, skill and time away.
// Nobody is ever fired, and a neglected team only slows down.

import { NAMES, PROBLEMS, RATINGS, TIME_OFF, TIME_RESULTS } from "../data/requests";
import type { Node } from "./pipeline";
import { KINDS, MAX_LEVEL, type Kind } from "./scripts";

export const TEAM_START = 3;
export const TEAM_LIMIT = 6;
export const DAY = 10; // seconds
export const MAX_REQUESTS = 3;
const FIRST_REQUEST = 12;
const REQUEST_EVERY = 45;
const TIRING = 0.03 / 60; // mood lost per second at a Script
const RESTING = 0.1 / 60; // mood gained per second without one
const WAITING = 0.06 / 60; // mood lost per second with an unanswered request
const REVIEW_AFTER = 60; // seconds at a Script before a rating is due
export const SAME = 5; // points either way that count as about the same

export type Person = {
  name: string;
  skill: number; // 1 to 6
  mood: number; // 0 to 1
  suits: Kind; // the Script they are best with
  at: number | null; // id of the Script they sit with
  away: number; // seconds until they are back
  worked: number; // seconds at a Script since the last rating
  helped: number; // `help` added up over those seconds
};

// `text` is an index into TIME_OFF or PROBLEMS.
export type Request =
  | { kind: "time"; from: string; text: number; days: number }
  | { kind: "problem"; from: string; other: string; text: number }
  | { kind: "rating"; from: string; own: number; others: number; text?: number }; // no text in older saves

// From Sr. Manager up, a policy gives one kind of request the same answer
// every time. `null` means nobody has written it.
export type Policies = Record<Request["kind"], number | null>;
const POLICY_DELAY = 5; // seconds before a policy speaks

export type SavedTeam = { people: Person[]; requests: Request[]; next: number; policies?: Policies };

const fill = (text: string, words: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, word: string) => String(words[word]));

// How much faster a Script runs with this person, as a share. 0.3 is 30%.
export function help(person: Person, kind: Kind): number {
  const base = (0.15 + 0.15 * person.skill) * (0.1 + 0.9 * person.mood);
  return person.suits === kind ? base * 1.5 : base;
}

export class Team {
  people: Person[] = [];
  requests: Request[] = [];
  policies: Policies = { time: null, problem: null, rating: null };
  private waited = 0;
  private next = FIRST_REQUEST;

  constructor(private random: () => number = Math.random, saved?: SavedTeam) {
    if (saved) {
      this.people = structuredClone(saved.people);
      this.requests = structuredClone(saved.requests);
      this.next = saved.next;
      if (saved.policies) this.policies = { ...saved.policies };
    } else {
      for (let i = 0; i < TEAM_START; i++) this.join();
    }
  }

  private pick<T>(list: readonly T[]): T {
    return list[Math.min(list.length - 1, Math.floor(this.random() * list.length))];
  }

  get(name: string): Person | undefined {
    return this.people.find((p) => p.name === name);
  }

  join(): Person | undefined {
    if (this.people.length >= TEAM_LIMIT) return undefined;
    const person: Person = {
      name: this.pick(NAMES.filter((name) => !this.get(name))),
      skill: 1 + Math.floor(this.random() * 2),
      mood: 0.8,
      // Split is too quick to be worth sitting with.
      suits: this.pick(KINDS.filter((kind) => kind !== "split" && !this.people.some((p) => p.suits === kind))),
      at: null, away: 0, worked: 0, helped: 0,
    };
    this.people.push(person);
    return person;
  }

  sitting(node: number): Person | undefined {
    return this.people.find((p) => p.at === node);
  }

  // Someone already there trades places.
  place(person: Person, node: number | null) {
    const there = node === null ? undefined : this.sitting(node);
    if (there && there !== person) there.at = person.at;
    person.at = node;
  }

  // Sets how much each Script is sped up.
  seat(nodes: Node[]) {
    for (const node of nodes) node.boost = 1;
    for (const person of this.people) {
      const node = nodes.find((n) => n.id === person.at);
      if (!node) person.at = null;
      else if (person.away === 0) node.boost = 1 + help(person, node.kind);
    }
  }

  // Time with the game closed. People come back from leave, and nothing else changes.
  rest(seconds: number) {
    for (const person of this.people) person.away = Math.max(0, person.away - seconds);
  }

  // Answers the first request that has a policy. Returns what happened.
  private follow(seconds: number): string | undefined {
    const request = this.requests.find((r) => this.policies[r.kind] !== null);
    this.waited = request ? this.waited + seconds : 0;
    if (!request || this.waited < POLICY_DELAY) return undefined;
    this.waited = 0;
    return this.answer(request, this.policies[request.kind]!);
  }

  tick(seconds: number, nodes: Node[]): string | undefined {
    this.rest(seconds);
    const said = this.follow(seconds);
    for (const person of this.people) {
      if (person.away > 0) continue;
      const node = nodes.find((n) => n.id === person.at);
      let change = node ? -TIRING : RESTING;
      if (this.requests.some((r) => r.from === person.name)) change -= WAITING;
      this.cheer(person, change * seconds);
      if (node) {
        person.worked += seconds;
        person.helped += help(person, node.kind) * seconds;
      }
    }
    this.next -= seconds;
    if (this.next > 0) return said;
    this.next = REQUEST_EVERY * (0.7 + 0.6 * this.random());
    if (this.requests.length < MAX_REQUESTS) this.ask();
    return said;
  }

  // Used when a project has done everyone good.
  cheerAll(change: number) {
    for (const person of this.people) this.cheer(person, change);
  }

  private cheer(person: Person, change: number) {
    person.mood = Math.min(1, Math.max(0, person.mood + change));
  }

  private score(person: Person): number {
    return Math.round((100 * person.helped) / person.worked);
  }

  private ask() {
    const free = this.people.filter((p) => p.away === 0 && !this.requests.some((r) => r.from === p.name));
    if (free.length === 0) return;
    const person = this.pick(free);
    const from = person.name;
    const others = this.people.filter((p) => p !== person);
    const rated = others.filter((p) => p.worked > 0);
    const roll = this.random();
    if (roll < 0.3 && person.worked >= REVIEW_AFTER && rated.length > 0) {
      const average = Math.round(rated.reduce((sum, p) => sum + this.score(p), 0) / rated.length);
      this.requests.push({ kind: "rating", from, own: this.score(person), others: average, text: this.pick([...RATINGS.keys()]) });
    } else if (roll < 0.65) {
      this.requests.push({ kind: "problem", from, other: this.pick(others).name, text: this.pick([...PROBLEMS.keys()]) });
    } else {
      this.requests.push({ kind: "time", from, text: this.pick([...TIME_OFF.keys()]), days: this.pick([6, 12, 18]) });
    }
  }

  // The words for a request, with its three answers.
  describe(request: Request): { title: string; text: string; options: string[] } {
    const name = request.from;
    if (request.kind === "time") {
      const { days } = request;
      return {
        title: "Time off",
        text: fill(TIME_OFF[request.text], { days }),
        options: [`Approve ${days} days`, `Approve ${days / 2} days`, "Decline"],
      };
    }
    if (request.kind === "rating") {
      return {
        title: `Rating. Within ${SAME} is the same`,
        text: `${fill(RATINGS[request.text ?? 0].text, { name })} ${name} helps by ${request.own}%, and the others by ${request.others}%.`,
        options: RATINGS[request.text ?? 0].options,
      };
    }
    const problem = PROBLEMS[request.text];
    const words = { name, other: request.other };
    return {
      title: "Problem",
      text: fill(problem.text, words),
      options: problem.choices.map((choice) => fill(choice.text, words)),
    };
  }

  // Applies answer 0, 1 or 2 and returns what happened.
  answer(request: Request, option: number): string {
    this.requests = this.requests.filter((r) => r !== request);
    const person = this.get(request.from)!;
    const words = { name: person.name, other: "", days: 0 };
    if (request.kind === "time") {
      words.days = option === 0 ? request.days : request.days / 2;
      if (option < 2) person.away = words.days * DAY;
      this.cheer(person, [1, 0.3, -0.3][option]);
      return fill(TIME_RESULTS[option], words);
    }
    if (request.kind === "rating") {
      const gap = request.own - request.others;
      const right = gap > SAME ? 0 : gap < -SAME ? 2 : 1;
      person.worked = person.helped = 0;
      if (option !== right) {
        this.cheer(person, -0.25);
        return fill(RATINGS[request.text ?? 0].wrong, words);
      }
      person.skill = Math.min(MAX_LEVEL, person.skill + 1);
      this.cheer(person, 0.1);
      return fill(RATINGS[request.text ?? 0].right, words);
    }
    words.other = request.other;
    const choice = PROBLEMS[request.text].choices[option];
    this.cheer(person, choice.mood ?? 0);
    person.skill = Math.min(MAX_LEVEL, person.skill + (choice.skill ?? 0));
    person.away = (choice.days ?? 0) * DAY;
    this.cheer(this.get(request.other)!, choice.other ?? 0);
    return fill(choice.result, words);
  }

  save(): SavedTeam {
    return structuredClone({ people: this.people, requests: this.requests, next: this.next, policies: this.policies });
  }
}

const isAmount = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n >= 0;

export function isTeam(data: any): data is SavedTeam {
  if (!isAmount(data?.next) || !Array.isArray(data.people) || !Array.isArray(data.requests)) return false;
  const { policies } = data;
  if (policies && !["time", "problem", "rating"].every((k) => policies[k] === null || [0, 1, 2].includes(policies[k]))) return false;
  const names = new Set(data.people.map((p: any) => p?.name));
  return (
    data.people.length >= TEAM_START && data.people.length <= TEAM_LIMIT &&
    names.size === data.people.length &&
    data.people.every((p: any) =>
      typeof p?.name === "string" && KINDS.includes(p.suits) &&
      Number.isInteger(p.skill) && p.skill >= 1 && p.skill <= MAX_LEVEL &&
      isAmount(p.mood) && p.mood <= 1 &&
      (p.at === null || Number.isSafeInteger(p.at)) &&
      [p.away, p.worked, p.helped].every(isAmount)) &&
    data.requests.every((r: any) => names.has(r?.from) && (
      (r.kind === "time" && r.text in TIME_OFF && isAmount(r.days)) ||
      (r.kind === "problem" && r.text in PROBLEMS && names.has(r.other)) ||
      (r.kind === "rating" && isAmount(r.own) && isAmount(r.others) && (r.text === undefined || r.text in RATINGS))))
  );
}
