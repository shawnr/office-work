import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { RANKS } from "../core/career";
import { SCRIPTS } from "../core/scripts";
import { hasPicture } from "./broadcast";
import { broadcasts } from "./broadcasts";
import { CLAIMS, FOLLOW_UPS } from "./findings";
import { BUYERS, PERK_WORDS, PROJECTS, RULES, TECHS } from "./projects";
import { NAMES, POLICIES, PROBLEMS, RATINGS, TIME_OFF, TIME_RESULTS } from "./requests";
import { TALKS, WAITING } from "./talk";
import { LINES } from "../ui/acts";
import { SPOILERS } from "./spoilers";

it("has the files, sources and answers every item needs", () => {
  expect(new Set(broadcasts.map((b) => b.id)).size).toBe(broadcasts.length);
  for (const b of broadcasts) {
    expect(existsSync(`public/broadcasts/${b.file}`), b.file).toBe(true);
    if (!hasPicture(b.kind)) expect(b.transcript, b.id).toBeTruthy();
    else expect(existsSync(`public/broadcasts/thumbs/${b.id}.jpg`), b.id).toBe(true);
    expect(b.source).toMatch(/^https:\/\/archive\.org\/details\//);
    expect(b.rights).toBeTruthy();
    if (b.kind === "code") expect(b.beats!.length % 2, b.id).toBe(0);
    expect(b.questions.length).toBeGreaterThan(0);
    for (const q of b.questions) {
      expect(new Set(q.options).size).toBe(3);
      // Some answers are taken and some are not. When each one starts a belief, all are.
      if (q.finds) expect(q.finds.every((claim) => claim! in CLAIMS), b.id).toBe(true);
      else expect([1, 2], `${b.id}: ${q.ask}`).toContain(q.accepts.length);
      expect(q.accepts.every((option) => option in q.options), b.id).toBe(true);
      if (q.marks) expect(hasPicture(b.kind), b.id).toBe(true);
      // Pictures are square, and the opening shows a circle in the middle of them.
      for (const [x, y] of q.marks ?? []) expect(Math.hypot(x - 0.5, y - 0.5) * 2.2, `${b.id} mark`).toBeLessThan(1);
      for (const id of q.pictures ?? []) expect(existsSync(`public/broadcasts/thumbs/${id}.jpg`), id).toBe(true);
    }
  }
});

it("is in order of year, and never judges the same answers in two ways", () => {
  const answers = new Map<string, string>();
  broadcasts.forEach((b, i) => {
    if (i > 0) expect(b.year, b.id).toBeGreaterThanOrEqual(broadcasts[i - 1].year);
    for (const q of b.questions) {
      const key = [q.ask, ...q.options].join();
      expect(answers.get(key) ?? q.accepts.join(), `${b.id}: ${q.ask}`).toBe(q.accepts.join());
      answers.set(key, q.accepts.join());
    }
  });
});

it("builds on every belief, with something that can still be asked", () => {
  const openers = broadcasts.flatMap((b) => b.questions).filter((q) => q.finds);
  const reached = new Set([...openers, ...FOLLOW_UPS.map((f) => f.question)].flatMap((q) => q.finds ?? []));
  expect([...reached].filter(Boolean).sort()).toEqual(Object.keys(CLAIMS).sort());
  for (const f of FOLLOW_UPS) {
    expect(broadcasts.some((b) => b.id === f.item), f.item).toBe(true);
    expect(CLAIMS).toHaveProperty([f.when]);
    expect(f.question.accepts.length, f.question.ask).toBeGreaterThan(1);
    // An answer can only correct the belief it was asked about.
    for (const claim of f.question.finds ?? []) if (claim) expect(claim.split(".")[0]).toBe(f.when.split(".")[0]);
  }
  expect(new Set(FOLLOW_UPS.map((f) => f.item + f.when)).size).toBe(FOLLOW_UPS.length);
  // Each belief from an opener is asked about at least twice.
  for (const claim of openers.flatMap((q) => q.finds!)) expect(FOLLOW_UPS.filter((f) => f.when === claim).length, claim!).toBeGreaterThan(1);
});

it("does not give away the twist", () => {
  const shown = [
    ...broadcasts.flatMap((b) => b.questions.flatMap((q) => [q.ask, ...q.options])),
    ...Object.values(CLAIMS), ...FOLLOW_UPS.flatMap(({ question: q }) => [q.ask, ...q.options]),
    ...RANKS.flatMap((r) => [r.title, r.note]),
    ...Object.values(SCRIPTS).flatMap((s) => [s.name, s.does]),
    ...PROJECTS.flatMap((p) => [p.name, p.result]), ...Object.values(PERK_WORDS), ...RULES,
    ...BUYERS.flatMap((b) => [b.name, b.wants]), ...TECHS.flatMap((t) => [t.name, t.does]),
    ...TALKS.flatMap((t) => [...(typeof t.says === "string" ? [t.says] : t.says.lines), ...t.replies.flat()]), ...WAITING, ...Object.values(LINES).flat(),
    ...NAMES, ...TIME_OFF, ...TIME_RESULTS, ...Object.values(POLICIES).flat(),
    ...RATINGS.flatMap((r) => [r.text, r.right, r.wrong, ...r.options]),
    ...PROBLEMS.flatMap((p) => [p.text, ...p.choices.flatMap((c) => [c.text, c.result])]),
  ];
  for (const text of shown) expect(text).not.toMatch(SPOILERS);
});
