// A working office at any rank, for looking at screens and for tests.

import { MANAGER, RANKS, unlockedKinds } from "./career";
import { Game, type Saved } from "./game";
import { tidy } from "./layout";
import type { SavedNode } from "./pipeline";
import type { Kind } from "./scripts";

const LINE: Kind[] = ["intake", "fold", "enlarge", "steady", "label", "check", "file"];

export function sampleOffice(rank: number, now: number): Saved {
  const { merit } = RANKS[rank];
  const kinds = LINE.filter((kind) => unlockedKinds(merit).includes(kind));
  const lines = rank === 0 ? 0 : rank < MANAGER ? 1 : 3;
  const nodes: SavedNode[] = Array.from({ length: lines }, (_, line) => kinds.map((kind, i) => {
    const id = line * kinds.length + i + 1;
    return { id, kind, level: rank < MANAGER ? 1 : 4, x: 0, y: 0, outs: kind === "file" ? [] : [id + 1] };
  })).flat();
  // CTO is reached by technology, so its merit says nothing about credits.
  const credits = Math.min(merit, 400_000);
  const game = new Game({ credits, merit, filed: merit, errors: 0, nodes, roomy: true });
  tidy(game.board.nodes, true);
  return game.save(now);
}
