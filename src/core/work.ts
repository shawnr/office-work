// The manual job: tune an item until it is clear, then file it under a label.

import { rankFor } from "./career";

export const LABELS = ["Pulse", "Drift", "Chord", "Null"] as const;
export const DIAL_MAX = 1000;
export const TOLERANCE = 25; // dial units either side of the target that count as clear
export const FALLOFF = 250; // dial units from the target at which an item is all static

export type Item = { target: number; label: number };
export type Progress = { reviews: number; errors: number };
export type Result = "unclear" | "wrong" | "filed" | "promoted";

export class Work {
  reviews: number;
  errors: number;
  item: Item;

  // `random` returns a number from 0 up to but not including 1.
  constructor(
    private random: () => number,
    saved: Progress = { reviews: 0, errors: 0 },
  ) {
    this.reviews = saved.reviews;
    this.errors = saved.errors;
    this.item = this.nextItem();
  }

  private nextItem(): Item {
    return {
      target: Math.floor(this.random() * (DIAL_MAX + 1)),
      label: Math.floor(this.random() * LABELS.length),
    };
  }

  // 0 is all static, 1 is perfectly clear.
  clarity(dial: number): number {
    const distance = Math.abs(dial - this.item.target);
    if (distance <= TOLERANCE) return 1;
    return Math.max(0, 1 - (distance - TOLERANCE) / (FALLOFF - TOLERANCE));
  }

  file(dial: number, label: number): Result {
    if (this.clarity(dial) < 1) return "unclear";
    const correct = label === this.item.label;
    this.item = this.nextItem();
    if (!correct) {
      this.errors += 1;
      return "wrong";
    }
    const before = rankFor(this.reviews);
    this.reviews += 1;
    return rankFor(this.reviews) > before ? "promoted" : "filed";
  }

  progress(): Progress {
    return { reviews: this.reviews, errors: this.errors };
  }
}
