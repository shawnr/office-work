// What the office has come to believe from the player's answers. An answer can
// put a claim on file, and a later item then asks about it as if it were true.

import type { Question } from "./review";

export type FollowUp = { item: string; when: string; question: Question };
export type SavedFindings = {
  found: Record<string, string[]>; // by topic, every claim that was on file, the current one last
  asked: string[]; // follow-ups that were answered, as "item/claim"
};
export type Learned = { claim: string; before?: string };

const REST = 3; // answers before an old item may come back to ask about a new claim

export class Findings {
  readonly found: Record<string, string[]>;
  readonly asked: Set<string>;
  private age: Record<string, number> = {}; // answers since each topic last changed

  constructor(private items: string[] = [], private followUps: FollowUp[] = [], saved?: SavedFindings) {
    this.found = Object.fromEntries(Object.entries(saved?.found ?? {}).map(([topic, claims]) => [topic, [...claims]]));
    this.asked = new Set(saved?.asked);
  }

  private believes(claim: string): boolean {
    return this.found[claim.split(".")[0]]?.at(-1) === claim;
  }

  private open(followUp: FollowUp): boolean {
    return this.believes(followUp.when) && !this.asked.has(`${followUp.item}/${followUp.when}`);
  }

  // What this item would ask because of something already on file.
  next(asset: number): FollowUp | undefined {
    return this.followUps.find((f) => f.item === this.items[asset] && this.open(f));
  }

  // How many times this item asked about something on file.
  times(asset: number): number {
    return [...this.asked].filter((key) => key.split("/")[0] === this.items[asset]).length;
  }

  // The first `arrived` items that have something to ask and may come back for it.
  waiting(arrived: number): number[] {
    const due = this.followUps.filter((f) => this.open(f) && (this.age[f.when.split(".")[0]] ?? REST) >= REST);
    const items = new Set(due.map((f) => this.items.indexOf(f.item)));
    return [...items].filter((i) => i >= 0 && i < arrived);
  }

  // Called for every accepted or refused answer. Returns what changed on file.
  answered(followUp: FollowUp | undefined, claim: string | null | undefined): Learned | null {
    for (const topic in this.age) this.age[topic] += 1;
    if (followUp) this.asked.add(`${followUp.item}/${followUp.when}`);
    if (!claim || this.believes(claim)) return null;
    const topic = claim.split(".")[0];
    const claims = (this.found[topic] ??= []);
    const before = claims.at(-1);
    claims.push(claim);
    this.age[topic] = 0;
    return { claim, before };
  }

  save(): SavedFindings {
    return { found: this.found, asked: [...this.asked] };
  }
}
