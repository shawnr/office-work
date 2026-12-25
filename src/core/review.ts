// The manual job: turn the ring until an item is clear, then answer its question.

export const TOLERANCE = 9; // degrees either side of the target that count as clear
export const FALLOFF = 100; // degrees from the target at which an item is all noise

export type Question = { ask: string; options: [string, string, string]; answer: number };
export type Answer = "unclear" | "wrong" | "right";

export class Review {
  asset = -1;
  question = 0;
  target = 0;
  private bag: number[] = [];

  // `random` returns a number from 0 up to but not including 1.
  constructor(private random: () => number, private questions: Question[][]) {
    this.next(0);
  }

  private pick(count: number): number {
    return Math.floor(this.random() * count);
  }

  // Shows every item once before any repeats, and never the same one twice in a row.
  private next(dial: number) {
    if (this.bag.length === 0) {
      this.bag = this.questions.map((_, i) => i);
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = this.pick(i + 1);
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
      const last = this.bag.length - 1;
      if (last > 0 && this.bag[last] === this.asset) {
        [this.bag[0], this.bag[last]] = [this.bag[last], this.bag[0]];
      }
    }
    this.asset = this.bag.pop()!;
    this.question = this.pick(this.questions[this.asset].length);
    // Always at least 60 degrees of turning.
    this.target = (dial + 60 + this.pick(241)) % 360;
  }

  get current(): Question {
    return this.questions[this.asset][this.question];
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
    const right = option === this.current.answer;
    this.next(dial);
    return right ? "right" : "wrong";
  }
}
