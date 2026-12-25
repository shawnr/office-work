// The promotion ladder. Nothing in core/ touches the DOM.
// Titles come from the design doc, except the first, which it leaves unnamed.
// The `reviews` thresholds are placeholders until the economy is tuned.

export const RANKS = [
  { title: "Trainee", reviews: 0 },
  { title: "Manager", reviews: 10 },
  { title: "Sr. Manager", reviews: 50 },
  { title: "Director", reviews: 200 },
  { title: "Sr. Director", reviews: 1_000 },
  { title: "VP", reviews: 5_000 },
  { title: "SVP", reviews: 25_000 },
  { title: "CTO", reviews: 100_000 },
] as const;

export function rankFor(reviews: number): number {
  return RANKS.findLastIndex((rank) => reviews >= rank.reviews);
}

export function titleFor(reviews: number): string {
  return RANKS[rankFor(reviews)].title;
}
