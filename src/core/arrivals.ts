// When each item turns up. The oldest come first, and the years move forward
// as the player is promoted, the way signals sent later arrive later.

import { rankFor, rankProgress } from "./career";

// The latest year on arrival at each rank, starting with Trainee.
// By SVP everything we have is here, because the last promotion is not earned.
const YEARS = [1905, 1914, 1930, 1941, 1949, 1955, 1960, 1967, 1974, 1984, 2015, 2100];

export function latestYear(merit: number): number {
  const rank = rankFor(merit);
  const from = YEARS[Math.min(rank, YEARS.length - 1)];
  const to = YEARS[Math.min(rank + 1, YEARS.length - 1)];
  return from + (to - from) * rankProgress(merit);
}

// How many of the items are here. They must be in order of year.
export function arrived(items: { year: number }[], merit: number): number {
  const year = latestYear(merit);
  const later = items.findIndex((item) => item.year > year);
  return later === -1 ? items.length : later;
}
