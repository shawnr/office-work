// The Script board. Items move along links from Script to Script. A Script
// works on one item at a time and holds it until the next Script has room.

import { SCRIPTS, payFor, speed, type Item, type Kind } from "./scripts";

export const QUEUE_LIMIT = 6;
export const TRAVEL_SECONDS = 0.5;
export const STEP = 0.05;
const INTAKE_CLARITY = 0.3;

export type Moving = { item: Item; to: number; output: number; age: number };
export type Node = {
  id: number;
  kind: Kind;
  level: number;
  x: number; // 0 to 1 across the board
  y: number;
  outs: (number | null)[];
  queue: Item[];
  busy: Item | null;
  left: number; // seconds until `busy` is finished
  total: number;
  moving: Moving[];
  turn: number; // which output Split uses next
  boost: number; // speed from the person sitting with it, 1 without one
};

export type SavedNode = Pick<Node, "id" | "kind" | "level" | "x" | "y" | "outs">;
export type LinkResult = "linked" | "loop" | "no-input" | "same";
// What the rest of the office does to every Script and item.
export type Tuning = { pay: number; speed: number; clarity: number };
export type Output = { credits: number; filed: number };

export class Pipeline {
  nodes: Node[] = [];
  tuning: Tuning = { pay: 1, speed: 1, clarity: 0 };
  private nextId = 1;
  private nextAsset = 0;
  private spare = 0;

  constructor(saved: SavedNode[] = []) {
    for (const node of saved) this.insert(node);
  }

  private insert(node: SavedNode): Node {
    const full: Node = {
      ...node,
      outs: [...node.outs],
      queue: [], busy: null, left: 0, total: 0, moving: [], turn: 0, boost: 1,
    };
    this.nodes.push(full);
    this.nextId = Math.max(this.nextId, node.id + 1);
    return full;
  }

  add(kind: Kind, x: number, y: number): Node {
    const outs = Array<number | null>(SCRIPTS[kind].outputs).fill(null);
    return this.insert({ id: this.nextId, kind, level: 1, x, y, outs });
  }

  get(id: number): Node | undefined {
    return this.nodes.find((node) => node.id === id);
  }

  count(kind: Kind): number {
    return this.nodes.filter((node) => node.kind === kind).length;
  }

  remove(id: number) {
    this.nodes = this.nodes.filter((node) => node.id !== id);
    for (const node of this.nodes) {
      node.outs = node.outs.map((out) => (out === id ? null : out));
      node.moving = node.moving.filter((m) => m.to !== id);
    }
  }

  private reaches(from: number, target: number): boolean {
    if (from === target) return true;
    return this.get(from)!.outs.some((out) => out !== null && this.reaches(out, target));
  }

  link(from: number, output: number, to: number): LinkResult {
    const source = this.get(from)!;
    if (from === to) return "loop";
    if (this.get(to)!.kind === "intake") return "no-input";
    if (source.outs[output] === to) return "same";
    if (this.reaches(to, from)) return "loop";
    this.unlink(from, output);
    source.outs[output] = to;
    return "linked";
  }

  // Items already on the link are lost.
  unlink(from: number, output: number) {
    const source = this.get(from)!;
    source.outs[output] = null;
    source.moving = source.moving.filter((m) => m.output !== output);
  }

  private hasRoom(id: number): boolean {
    let waiting = this.get(id)!.queue.length;
    for (const node of this.nodes) {
      for (const m of node.moving) if (m.to === id) waiting += 1;
    }
    return waiting < QUEUE_LIMIT;
  }

  private send(node: Node, item: Item): boolean {
    for (let i = 0; i < node.outs.length; i++) {
      const output = (node.turn + i) % node.outs.length;
      const to = node.outs[output];
      if (to === null || !this.hasRoom(to)) continue;
      node.moving.push({ item, to, output, age: 0 });
      node.turn = (output + 1) % node.outs.length;
      return true;
    }
    return false;
  }

  private newItem(): Item {
    return {
      asset: this.nextAsset++,
      clarity: Math.min(0.9, INTAKE_CLARITY + this.tuning.clarity), accuracy: 0, size: 1, value: 1, folded: false, enlarged: false,
    };
  }

  private step(result: Output) {
    for (const node of this.nodes) {
      for (const m of node.moving) {
        m.age += STEP;
        if (m.age >= TRAVEL_SECONDS) this.get(m.to)!.queue.push(m.item);
      }
      node.moving = node.moving.filter((m) => m.age < TRAVEL_SECONDS);
    }
    for (const node of this.nodes) {
      const script = SCRIPTS[node.kind];
      if (node.busy) {
        const wasWorking = node.left > 0;
        node.left = Math.max(0, node.left - STEP);
        if (node.left > 1e-9) continue;
        node.left = 0;
        if (wasWorking) script.apply?.(node.busy);
        if (node.kind === "file") {
          result.credits += payFor(node.busy) * this.tuning.pay;
          result.filed += 1;
        } else if (!this.send(node, node.busy)) {
          continue;
        }
        node.busy = null;
      }
      const next = node.kind === "intake" ? this.newItem() : node.queue.shift();
      if (next) {
        node.busy = next;
        node.total = node.left = (script.seconds * next.size) / (speed(node.level) * node.boost * this.tuning.speed);
      }
    }
  }

  advance(seconds: number): Output {
    const result = { credits: 0, filed: 0 };
    this.spare += seconds;
    while (this.spare >= STEP) {
      this.spare -= STEP;
      this.step(result);
    }
    return result;
  }

  // Finished with an item that has nowhere to go.
  isStuck(node: Node): boolean {
    return node.busy !== null && node.left === 0;
  }

  save(): SavedNode[] {
    return this.nodes.map(({ id, kind, level, x, y, outs }) => ({ id, kind, level, x, y, outs }));
  }

  // Long-run output per second, found by running a copy.
  rate(): Output {
    const copy = new Pipeline(this.save());
    copy.tuning = this.tuning;
    copy.nodes.forEach((node, i) => (node.boost = this.nodes[i].boost));
    copy.advance(120);
    const { credits, filed } = copy.advance(240);
    return { credits: credits / 240, filed: filed / 240 };
  }
}
