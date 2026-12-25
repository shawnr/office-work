import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { RANKS } from "../core/career";
import { SCRIPTS } from "../core/scripts";
import { hasPicture } from "./broadcast";
import { broadcasts } from "./broadcasts";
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
      expect(q.options[q.answer]).toBeTruthy();
      if (q.marks) expect(hasPicture(b.kind), b.id).toBe(true);
      // Pictures are square, and the opening shows a circle in the middle of them.
      for (const [x, y] of q.marks ?? []) expect(Math.hypot(x - 0.5, y - 0.5) * 2.2, `${b.id} mark`).toBeLessThan(1);
      for (const id of q.pictures ?? []) expect(existsSync(`public/broadcasts/thumbs/${id}.jpg`), id).toBe(true);
    }
  }
});

it("is in order of year, and never asks the same thing twice with a different answer", () => {
  const answers = new Map<string, string>();
  broadcasts.forEach((b, i) => {
    if (i > 0) expect(b.year, b.id).toBeGreaterThanOrEqual(broadcasts[i - 1].year);
    for (const q of b.questions) {
      const key = [q.ask, ...q.options].join();
      expect(answers.get(key) ?? q.options[q.answer], `${b.id}: ${q.ask}`).toBe(q.options[q.answer]);
      answers.set(key, q.options[q.answer]);
    }
  });
});

it("does not give away the twist", () => {
  const shown = [
    ...broadcasts.flatMap((b) => b.questions.flatMap((q) => [q.ask, ...q.options])),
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
