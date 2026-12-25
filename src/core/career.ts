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
    note: "Three people have arrived. Seat each one with a Script. They will want things.",
  },
  {
    title: "Sr. Manager", merit: 18_000, unlocks: [],
    note: "You may now write policies. A policy gives the same answer every time, so that you do not have to be there.",
  },
  {
    title: "Director", merit: 45_000, unlocks: [],
    note: "There are projects. There have always been projects. Please decide which one matters.",
  },
  {
    title: "Sr. Director", merit: 100_000, unlocks: [],
    note: "You may hire a planner, who will decide which one matters. You will decide how.",
  },
  {
    title: "VP", merit: 180_000, unlocks: [],
    note: "Somebody has been buying the items. There are three of them. Please look after them.",
  },
  {
    title: "SVP", merit: 320_000, unlocks: [],
    note: "You may see the room at the back now. Everything in it is new, and most of it is on.",
  },
  {
    title: "CTO", merit: 1_000_000_000, unlocks: [],
    note: "This is the last promotion. There is something about the items that nobody has told you.",
  },
];

const rankOf = (title: string) => RANKS.findIndex((rank) => rank.title === title);
export const MANAGER = rankOf("Manager");
export const SR_MANAGER = rankOf("Sr. Manager");
export const DIRECTOR = rankOf("Director");
export const SR_DIRECTOR = rankOf("Sr. Director");
export const VP = rankOf("VP");
export const SVP = rankOf("SVP");
export const CTO = rankOf("CTO");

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
