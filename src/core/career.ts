// The promotion ladder. Nothing in core/ touches the DOM.
// Manager and up come from the design doc. The ranks below it are ours.
// `merit` is every credit ever earned, so spending never delays a promotion.

import type { Kind } from "./scripts";

export type Rank = { title: string; merit: number; unlocks: Kind[]; note: string };

export const RANKS: Rank[] = [
  {
    title: "Trainee", merit: 0, unlocks: [],
    note: "Welcome. Turn the ring until the item is clear, then answer.",
  },
  {
    title: "Associate", merit: 5, unlocks: ["intake", "steady", "label", "file"],
    note: "You may now use Scripts. Two are already on your board. Add a Label between them.",
  },
  {
    title: "Analyst", merit: 50, unlocks: ["skim", "check"],
    note: "Your labels are being read. Two new Scripts are available.",
  },
  {
    title: "Sr. Analyst", merit: 300, unlocks: ["split", "fold"],
    note: "You have been noticed. Scripts can now work side by side.",
  },
  {
    title: "Team Lead", merit: 1500, unlocks: ["enlarge"],
    note: "There is no team yet. There is a new Script.",
  },
  {
    title: "Manager", merit: 6000, unlocks: [],
    note: "Three people have arrived. Seat each one with a Script to speed it up. They will ask you for things.",
  },
];

// Director through CTO join RANKS when their work exists.

export const MANAGER = RANKS.findIndex((rank) => rank.title === "Manager");

export function rankFor(merit: number): number {
  return RANKS.findLastIndex((rank) => merit >= rank.merit);
}

// How far along the current rank is, 0 to 1. The last rank counts as full.
export function rankProgress(merit: number): number {
  const rank = rankFor(merit);
  const next = RANKS[rank + 1];
  if (!next) return 1;
  return (merit - RANKS[rank].merit) / (next.merit - RANKS[rank].merit);
}

export function unlockedKinds(merit: number): Kind[] {
  return RANKS.slice(0, rankFor(merit) + 1).flatMap((rank) => rank.unlocks);
}
