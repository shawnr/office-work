import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARRIVAL, CROSSING, EXPEDITION, LANDINGS, REVEAL } from "../data/ending";
import { CLAIMS } from "../data/findings";
import { heard, Story, voyage, VOYAGE_KINDS } from "./ending";
import { Pipeline } from "./pipeline";
import type { Kind } from "./scripts";

function route(...kinds: Kind[]) {
  const board = new Pipeline();
  const ids = kinds.map((kind) => board.add(kind, 0, 0).id);
  for (let i = 1; i < ids.length; i++) board.link(ids[i - 1], 0, ids[i]);
  return voyage(board);
}
const trip = (...kinds: Kind[]) => {
  const plan = route(...kinds);
  if (typeof plan === "string") throw new Error(plan);
  return plan;
};

describe("voyage", () => {
  it("needs a way to File and a label", () => {
    expect(route("intake", "label")).toBe("unlinked");
    expect(route("intake", "steady", "file")).toBe("unlabelled");
    expect(trip("intake", "label", "file").crew).toBe(3);
  });

  it("does to a ship what the Scripts do to any item", () => {
    const plain = trip("intake", "steady", "label", "file");
    const folded = trip("intake", "fold", "steady", "label", "file");
    const enlarged = trip("intake", "enlarge", "steady", "label", "file");
    expect(folded.years).toBeLessThan(plain.years);
    expect(folded.certain).toBeLessThan(plain.certain);
    expect(enlarged.crew).toBe(6);
    expect(enlarged.years).toBeGreaterThan(plain.years);
    expect(trip("intake", "steady", "label", "check", "file").certain).toBeGreaterThan(plain.certain);
  });

  it("lets a slower ship hear more, and never fewer than two", () => {
    const most = CROSSING.length - 2;
    const fast = trip("intake", "fold", "label", "file").years;
    const slow = trip("intake", "enlarge", "steady", "label", "check", "file").years;
    expect(heard(fast, most)).toBeGreaterThanOrEqual(2);
    expect(heard(fast, most)).toBeLessThan(heard(slow, most));
    expect(heard(1000, most)).toBe(most);
  });
});

describe("story", () => {
  const beats = [CROSSING[2], CROSSING.at(-1)!, REVEAL[2]];
  // Finds the dial setting where an item is clear.
  const tune = (story: Story) => {
    let dial = 0;
    while (story.clarity(dial) < 1) dial += 4;
    return dial % 360;
  };

  it("plays every item in order, accepted or refused, and then stops", () => {
    const story = new Story(beats);
    expect(story.answer(tune(story), 1)).toBe("refused");
    expect(story.asset).toBe(1);
    expect(story.answer(tune(story), 2)).toBe("accepted");
    expect(story.answer(tune(story), 1)).toBe("accepted");
    expect(story.done).toBe(true);
    expect(story.answered).toEqual({ step: 2, option: 1 });
    expect(story.answer(0, 1)).toBe("unclear");
  });

  it("clears silence only after two full turns", () => {
    const story = new Story([CROSSING.at(-1)!]);
    let turned = 0;
    for (let dial = 0; story.clarity(dial % 360) < 1; dial += 5) turned = dial;
    expect(turned).toBeGreaterThanOrEqual(715);
    expect(new Story([CROSSING.at(-1)!]).clarity(200)).toBe(0);
  });
});

it("has a file, a source and words for every item in the ending", () => {
  for (const beat of [...REVEAL, ...CROSSING, ...ARRIVAL]) {
    if (beat.item.kind !== "silence") {
      expect(existsSync(`public/broadcasts/${beat.item.file}`), beat.item.file).toBe(true);
      expect(beat.item.source).toMatch(/^https:\/\/archive\.org\/details\//);
    }
    for (const claim of Object.keys(beat.recalls ?? {})) expect(CLAIMS).toHaveProperty([claim]);
    for (const text of [beat.text, ...beat.replies, ...Object.values(beat.recalls ?? {})]) {
      for (const [, word] of text.matchAll(/\{(\w+)\}/g)) expect(["a", "b", "c", "years", "landing"]).toContain(word);
    }
  }
  for (const beat of CROSSING) expect(beat.signals).toBeDefined();
  expect([EXPEDITION, ...Object.values(LANDINGS)].join()).not.toContain("undefined");
  expect(VOYAGE_KINDS[0]).toBe("intake");
});
