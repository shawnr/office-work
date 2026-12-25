// The rules of the ending: a scripted run of items to review, and one last
// board where the item is a ship.

import type { Pipeline } from "./pipeline";
import { FALLOFF, TOLERANCE, type Answer, type Question, type Review } from "./review";
import { SCRIPTS, type Item, type Kind } from "./scripts";

// What the review screen needs, whether items come at random or in order.
export type Reviewing = Pick<Review, "asset" | "current" | "clarity" | "answer">;

// `open` questions have no wrong answer. A `silent` one has nothing to tune to,
// so it clears only after the ring has gone all the way around twice.
export type Step = { question: Question; open?: boolean; silent?: boolean };

const SILENT_TURNS = 720;
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

export class Story implements Reviewing {
  asset = 0;
  done = false;
  answered: { step: number; option: number } | null = null;
  private target = 150;
  private turned = 0;
  private lastDial: number | null = null;

  constructor(private steps: Step[]) {}

  get current(): Question {
    return this.steps[this.asset].question;
  }

  clarity(dial: number): number {
    if (this.steps[this.asset].silent) {
      if (this.lastDial !== null) this.turned += apart(dial, this.lastDial);
      this.lastDial = dial;
      return Math.min(1, this.turned / SILENT_TURNS);
    }
    const distance = apart(dial, this.target);
    if (distance <= TOLERANCE) return 1;
    return Math.max(0, 1 - (distance - TOLERANCE) / (FALLOFF - TOLERANCE));
  }

  answer(dial: number, option: number): Answer {
    if (this.done || this.clarity(dial) < 1) return "unclear";
    const step = this.steps[this.asset];
    const right = !!step.open || option === step.question.answer;
    this.answered = { step: this.asset, option };
    if (this.asset === this.steps.length - 1) this.done = true;
    else {
      this.asset += 1;
      this.target = (dial + 90 + ((this.asset * 67) % 180)) % 360;
      this.turned = 0;
      this.lastDial = null;
    }
    return right ? "right" : "wrong";
  }
}

export const VOYAGE_KINDS: Kind[] = ["intake", "steady", "fold", "enlarge", "label", "check", "file"];

export type Voyage = { years: number; certain: number; crew: number };
export type Problem = "unlinked" | "unlabelled";

// Follows the links from Intake to File and does to the ship what each Script
// does to any item.
export function voyage(board: Pipeline): Voyage | Problem {
  const ship: Item = {
    asset: 0, clarity: 0.3, accuracy: 0, size: 1, value: 1, folded: false, enlarged: false,
  };
  let work = 0;
  let node = board.nodes.find((n) => n.kind === "intake");
  while (node) {
    const script = SCRIPTS[node.kind];
    work += script.seconds * ship.size;
    script.apply?.(ship);
    if (node.kind === "file") {
      if (ship.accuracy === 0) return "unlabelled";
      return { years: Math.round(30 * ship.size + 3 * work), certain: ship.accuracy, crew: 3 * ship.value };
    }
    const next: number | null = node.outs[0];
    node = next === null ? undefined : board.get(next);
  }
  return "unlinked";
}

// How many signals the ship hears on the way. A slower crossing hears more.
export function heard(years: number, available: number): number {
  return Math.min(available, Math.max(2, Math.floor(years / 12)));
}
