// Everything the player owns: credits, rank and the Script board.

import { MANAGER, rankFor, unlockedKinds } from "./career";
import { tidy } from "./layout";
import { Pipeline, type LinkResult, type Node, type SavedNode } from "./pipeline";
import { MAX_LEVEL, SCRIPTS, type Kind } from "./scripts";
import { Team, TEAM_LIMIT, TEAM_START, type Person, type SavedTeam } from "./team";

export const AWAY_LIMIT = 8 * 60 * 60;
const MAX_NODES = 36;
const HIRE_COST = 500;

export type Saved = {
  credits: number;
  merit: number;
  filed: number;
  errors: number;
  nodes: SavedNode[];
  team?: SavedTeam; // from Manager up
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
  onPromotion: (rank: number) => void = () => {};

  constructor(saved?: Omit<Saved, "seen">, private random: () => number = Math.random) {
    this.board = new Pipeline(saved?.nodes);
    if (saved) {
      this.credits = saved.credits;
      this.merit = saved.merit;
      this.filed = saved.filed;
      this.errors = saved.errors;
    }
    if (saved && !saved.roomy) tidy(this.board.nodes, true);
    if (this.rank >= 1 && this.board.nodes.length === 0) this.welcomeBoard();
    if (this.rank >= MANAGER) this.team = new Team(this.random, saved?.team);
    this.team?.seat(this.board.nodes);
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
      this.onPromotion(rank);
    }
  }

  manualPay(): number {
    return this.rank + 1;
  }

  reviewed(right: boolean) {
    if (right) this.earn(this.manualPay(), 1);
    else this.errors += 1;
  }

  tick(seconds: number) {
    this.team?.tick(seconds, this.board.nodes);
    this.team?.seat(this.board.nodes);
    const { credits, filed } = this.board.advance(seconds);
    if (filed > 0) this.earn(credits, filed);
  }

  // Credits the board for time when the page was closed or hidden.
  away(seconds: number): Away {
    const counted = Math.min(Math.max(0, seconds), AWAY_LIMIT);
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
    const { credits, merit, filed, errors } = this;
    return { credits, merit, filed, errors, nodes: this.board.save(), team: this.team?.save(), roomy: true, seen: now };
  }
}
