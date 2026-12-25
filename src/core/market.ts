// A VP's work: who gets the items. Three buyers, each with a price that drifts
// and that falls while they are being sold to.

export const HISTORY = 36; // prices kept for drawing
export const SAMPLE = 3; // seconds between them
const WAVES = [70, 95, 125]; // seconds for each buyer's price to rise and fall
const FILL = 1 / 110; // how fast a buyer has had enough, per second
const EMPTY = 1 / 80;

export type SavedMarket = { buyer: number; full: number[]; time: number };

export class Market {
  buyer = 0;
  full = [0, 0, 0]; // 0 wants more, 1 has had enough
  history: number[][] = [[], [], []];
  private time = 0;
  private since = 0;

  constructor(saved?: SavedMarket) {
    if (saved) Object.assign(this, structuredClone(saved));
    this.sample();
  }

  // What a buyer pays, where 1 is the usual price.
  price(buyer: number): number {
    const wave = Math.sin((this.time / WAVES[buyer]) * Math.PI * 2 + buyer * 2.1);
    return (1.35 + 0.35 * wave) * (1 - 0.55 * this.full[buyer]);
  }

  best(): number {
    return [0, 1, 2].reduce((best, i) => (this.price(i) > this.price(best) ? i : best), 0);
  }

  private sample() {
    this.history.forEach((line, i) => {
      line.push(this.price(i));
      if (line.length > HISTORY) line.shift();
    });
  }

  tick(seconds: number) {
    this.time += seconds;
    this.full = this.full.map((full, i) => Math.min(1, Math.max(0, full + seconds * (i === this.buyer ? FILL : -EMPTY))));
    this.since += seconds;
    if (this.since >= SAMPLE) {
      this.since = 0;
      this.sample();
    }
  }

  save(): SavedMarket {
    return { buyer: this.buyer, full: [...this.full], time: this.time };
  }
}

export function isMarket(data: any): data is SavedMarket {
  return (
    [0, 1, 2].includes(data?.buyer) && Array.isArray(data.full) && data.full.length === 3 &&
    [...data.full, data.time].every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0)
  );
}
