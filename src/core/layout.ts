// Where Scripts sit on the board. Places run from 0 to 1 across a square that
// is much larger than the screen, so there is always room to spread out.

import type { Node } from "./pipeline";

export const BOARD_SIZE = 1600;
export const SPACING = 150;
const ZIG = 78; // Scripts in a chain step from side to side, which keeps it short and its links apart
const ZIG_STEP = 96;
const LANE_ZIG = 46; // the same for chains side by side
const LANE_STEP = 124;
const LANE_GAP = 190;

type Place = { x: number; y: number };
const clamp = (n: number) => Math.min(1, Math.max(0, n));

// Puts Scripts in order of flow. `tall` runs top to bottom, for phones.
export function tidy(nodes: Node[], tall: boolean) {
  if (nodes.length === 0) return;
  const depth = new Map<number, number>();
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const visit = (node: Node, at: number) => {
    if ((depth.get(node.id) ?? -1) >= at) return;
    depth.set(node.id, at);
    for (const out of node.outs) {
      const next = out === null ? undefined : byId.get(out);
      if (next) visit(next, at + 1);
    }
  };
  const fed = new Set(nodes.flatMap((node) => node.outs));
  const linked = (node: Node) => fed.has(node.id) || node.outs.some((out) => out !== null);
  for (const node of nodes) if (linked(node) && !fed.has(node.id)) visit(node, 0);

  const rows: Node[][] = [];
  for (const node of nodes) {
    const at = depth.get(node.id);
    if (at !== undefined) (rows[at] ??= []).push(node);
  }
  // Loose Scripts wait together at the end, six to a row.
  const loose = nodes.filter((node) => !depth.has(node.id));
  for (let i = 0; i < loose.length; i += tall ? 3 : 6) rows.push(loose.slice(i, i + (tall ? 3 : 6)));

  // How far a row steps aside, and how far it is from the one before.
  const alike = (r: number) => rows[r]?.length === rows[r - 1]?.length && rows[r].length <= 6 && depth.has(rows[r][0].id);
  const zigs = (r: number) => alike(r) || (rows[r + 1] !== undefined && alike(r + 1));
  const lone = (r: number) => rows[r].length === 1;
  const alongs = [0];
  for (let r = 1; r < rows.length; r++) alongs.push(alongs[r - 1] + (alike(r) ? (lone(r) ? ZIG_STEP : LANE_STEP) : SPACING));
  const length = alongs[rows.length - 1];
  const scale = Math.min(1, BOARD_SIZE / Math.max(1, length)) / BOARD_SIZE;
  // Follow the order of whatever feeds each Script, so links cross less.
  const order = new Map<number, number>();
  rows.forEach((row, r) => {
    const pull = (node: Node) => {
      const from = nodes.filter((n) => n.outs.includes(node.id) && order.has(n.id));
      return from.length ? from.reduce((sum, n) => sum + order.get(n.id)!, 0) / from.length : 0;
    };
    const sorted = r === 0 ? row : row.map((node) => ({ node, at: pull(node) })).sort((a, b) => a.at - b.at).map((p) => p.node);
    const gap = Math.min((zigs(r) ? LANE_GAP : SPACING) / BOARD_SIZE, 1 / Math.max(1, sorted.length - 1));
    sorted.forEach((node, i) => {
      const zig = zigs(r) ? ((r % 2 ? 1 : -1) * (lone(r) ? ZIG : LANE_ZIG)) / BOARD_SIZE : 0;
      const across = clamp(0.5 + (i - (sorted.length - 1) / 2) * gap + zig);
      const along = clamp(0.5 + (alongs[r] - length / 2) * scale);
      order.set(node.id, across);
      node.x = tall ? across : along;
      node.y = tall ? along : across;
    });
  });
}

// The nearest open place to `near`, so new Scripts land where the player is looking.
export function openPlace(nodes: Place[], near: Place): Place {
  const gap = (SPACING * 0.85) / BOARD_SIZE;
  const free = (p: Place) => nodes.every((n) => Math.hypot(n.x - p.x, n.y - p.y) >= gap);
  for (let ring = 0; ring < 40; ring++) {
    const spots = Math.max(1, ring * 6);
    for (let i = 0; i < spots; i++) {
      const angle = (i / spots) * Math.PI * 2;
      const reach = (ring * gap) / 2;
      const p = { x: near.x + Math.cos(angle) * reach, y: near.y + Math.sin(angle) * reach };
      if (p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1 && free(p)) return p;
    }
  }
  return { x: clamp(near.x), y: clamp(near.y) };
}
