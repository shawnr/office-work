// The manual job: turn the ring until an item is clear, then answer its question.
// No answer is right or wrong. The office accepts what it finds believable.

import { Findings, type FollowUp, type Learned } from "./findings";

export const TOLERANCE = 9; // degrees either side of the target that count as clear
export const FALLOFF = 100; // degrees from the target at which an item is all noise

export type Question = {
  ask: string;
  options: [string, string, string];
  accepts: number[]; // the options the office will take
  finds?: (string | null)[]; // what each option puts on file, if anything. See data/findings.ts
  // Where the three options sit on the picture, from 0 to 1 across and down it.
  marks?: [Mark, Mark, Mark];
  // Three items whose pictures stand in for the options.
  pictures?: [string, string, string];
};
export type Mark = [x: number, y: number];
export type Answer = "unclear" | "refused" | "accepted";

const NEXT_UP = 12; // a new item is drawn from this many that are waiting
const LATEST = 18; // how many of the most recent arrivals go before older ones
const RETURNS = 1 / 3; // how often an old item comes back early, to ask about something on file

export class Review {
  asset = -1;
  question = 0;
  followUp?: FollowUp; // asked in place of the item's own question
  disagreed = false; // the last answer was refused for not matching what is on file
  learned: Learned | null = null; // what the last answer changed on file
  target = 0;
  // Only the first `arrived` items can be shown. The rest are still on their way.
  arrived: number;
  private bag: number[] = [];

  // `random` returns a number from 0 up to but not including 1.
  // `times` is how often each item was answered before, and is kept up to date.
  constructor(
    private random: () => number,
    private questions: Question[][],
    readonly times: number[] = questions.map(() => 0),
    arrived = questions.length,
    private kinds: string[] = [], // what each item is, so the same kind doesn't come twice in a row
    readonly findings = new Findings(),
  ) {
    this.arrived = arrived;
    this.next(0);
  }

  private pick(count: number): number {
    return Math.floor(this.random() * count);
  }

  // New items come first: the latest arrivals in order, slightly shuffled, then
  // older ones that were missed. When there are none, everything that has
  // arrived comes round again in a random order. New items change kind each time
  // when they can.
  private choose(): number {
    const back = this.findings.waiting(this.arrived).filter((i) => i !== this.asset && this.times[i] > 0);
    if (back.length > 0 && this.random() < RETURNS) return back[this.pick(back.length)];
    const latest = Math.max(0, this.arrived - LATEST);
    const order = Array.from({ length: this.arrived }, (_, i) => (i < this.arrived - latest ? latest + i : this.arrived - 1 - i));
    const fresh = order.filter((i) => this.times[i] === 0 && i !== this.asset).slice(0, NEXT_UP);
    if (fresh.length > 0) {
      const change = fresh.filter((i) => this.kinds[i] !== this.kinds[this.asset]);
      const from = change.length > 0 ? change : fresh;
      return from[this.pick(from.length)];
    }
    if (this.bag.length === 0) {
      this.bag = Array.from({ length: this.arrived }, (_, i) => i);
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = this.pick(i + 1);
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
      const last = this.bag.length - 1;
      if (last > 0 && this.bag[last] === this.asset) {
        [this.bag[0], this.bag[last]] = [this.bag[last], this.bag[0]];
      }
    }
    return this.bag.pop()!;
  }

  private next(dial: number) {
    this.asset = this.choose();
    // An item that comes back asks its next question.
    this.followUp = this.findings.next(this.asset);
    const own = Math.max(0, this.times[this.asset] - this.findings.times(this.asset));
    this.question = own % this.questions[this.asset].length;
    // Always at least 60 degrees of turning.
    this.target = (dial + 60 + this.pick(241)) % 360;
  }

  get current(): Question {
    return this.followUp?.question ?? this.questions[this.asset][this.question];
  }

  // 0 is all noise, 1 is perfectly clear.
  clarity(dial: number): number {
    const around = Math.abs(dial - this.target) % 360;
    const distance = Math.min(around, 360 - around);
    if (distance <= TOLERANCE) return 1;
    return Math.max(0, 1 - (distance - TOLERANCE) / (FALLOFF - TOLERANCE));
  }

  answer(dial: number, option: number): Answer {
    if (this.clarity(dial) < 1) return "unclear";
    const { accepts, finds } = this.current;
    const accepted = accepts.includes(option);
    this.learned = this.findings.answered(this.followUp, accepted ? finds?.[option] : null);
    this.disagreed = !accepted && !!this.followUp;
    this.times[this.asset] += 1;
    this.next(dial);
    return accepted ? "accepted" : "refused";
  }
}
