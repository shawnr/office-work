// What each Script does to an item. Numbers here are the balance knobs.

export const KINDS = [
  "intake", "steady", "label", "file", "skim", "check", "split", "fold", "enlarge",
] as const;
export type Kind = (typeof KINDS)[number];

export type Item = {
  asset: number; // which broadcast this is, for drawing
  clarity: number; // 0 to 1
  accuracy: number; // chance that its label is right, 0 until labelled
  size: number; // multiplies the time every later Script takes
  value: number; // multiplies the pay
  folded: boolean;
  enlarged: boolean;
};

export type Script = {
  name: string;
  does: string;
  seconds: number;
  cost: number;
  outputs: number;
  apply?: (item: Item) => void;
};

const toward = (from: number, share: number) => from + (1 - from) * share;

export const SCRIPTS: Record<Kind, Script> = {
  intake: {
    name: "Intake",
    does: "Pulls in new items. They arrive unclear.",
    seconds: 1.2, cost: 6, outputs: 1,
  },
  steady: {
    name: "Steady",
    does: "Removes most of the noise. Slow.",
    seconds: 2, cost: 8, outputs: 1,
    apply: (item) => { item.clarity = toward(item.clarity, 0.6); },
  },
  label: {
    name: "Label",
    does: "Labels an item. The clearer it is, the better the label.",
    seconds: 1.5, cost: 5, outputs: 1,
    apply: (item) => { item.accuracy = Math.max(item.accuracy, item.clarity); },
  },
  file: {
    name: "File",
    does: "Files items for credit. Pays for good labels and clear items. Unlabelled items pay nothing.",
    seconds: 0.5, cost: 10, outputs: 0,
  },
  skim: {
    name: "Skim",
    does: "Removes a little noise, very quickly.",
    seconds: 0.6, cost: 20, outputs: 1,
    apply: (item) => { item.clarity = toward(item.clarity, 0.25); },
  },
  check: {
    name: "Check",
    does: "Corrects most wrong labels. Does nothing to an item with no label.",
    seconds: 1.8, cost: 30, outputs: 1,
    apply: (item) => { if (item.accuracy > 0) item.accuracy = toward(item.accuracy, 0.7); },
  },
  split: {
    name: "Split",
    does: "Sends items down two links in turn.",
    seconds: 0.2, cost: 60, outputs: 2,
  },
  fold: {
    name: "Fold",
    does: "Makes an item small, so every later Script takes half as long. Loses some clarity. Works once per item.",
    seconds: 0.5, cost: 80, outputs: 1,
    apply: (item) => {
      if (item.folded) return;
      item.folded = true;
      item.size *= 0.5;
      item.clarity *= 0.8;
    },
  },
  enlarge: {
    name: "Enlarge",
    does: "Makes an item worth twice as much. Loses clarity, and every later Script takes half again as long. Works once per item.",
    seconds: 1, cost: 250, outputs: 1,
    apply: (item) => {
      if (item.enlarged) return;
      item.enlarged = true;
      item.value *= 2;
      item.size *= 1.5;
      item.clarity *= 0.6;
    },
  },
};

export const MAX_LEVEL = 6;
export const speed = (level: number) => 1.3 ** (level - 1);

export function payFor(item: Item): number {
  return item.value * item.accuracy * (0.5 + 0.5 * item.clarity);
}
