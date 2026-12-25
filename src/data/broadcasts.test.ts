import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { RANKS } from "../core/career";
import { SCRIPTS } from "../core/scripts";
import { broadcasts } from "./broadcasts";
import { BUYERS, PERK_WORDS, PROJECTS, RULES, TECHS } from "./projects";
import { NAMES, PRAISE, PROBLEMS, TIME_OFF, TIME_RESULTS, UNFAIR } from "./requests";
import { TALKS, WAITING } from "./talk";
import { SPOILERS } from "./spoilers";

it("has the files, sources and answers every item needs", () => {
  expect(new Set(broadcasts.map((b) => b.id)).size).toBe(broadcasts.length);
  for (const b of broadcasts) {
    expect(existsSync(`public/broadcasts/${b.file}`), b.file).toBe(true);
    if (b.kind === "sound") expect(b.transcript, b.id).toBeTruthy();
    else expect(existsSync(`public/broadcasts/thumbs/${b.id}.jpg`), b.id).toBe(true);
    expect(b.source).toMatch(/^https:\/\/archive\.org\/details\//);
    expect(b.rights).toBeTruthy();
    expect(b.questions.length).toBeGreaterThan(0);
    for (const q of b.questions) {
      expect(new Set(q.options).size).toBe(3);
      expect(q.options[q.answer]).toBeTruthy();
    }
  }
});

it("does not give away the twist", () => {
  const shown = [
    ...broadcasts.flatMap((b) => b.questions.flatMap((q) => [q.ask, ...q.options])),
    ...RANKS.flatMap((r) => [r.title, r.note]),
    ...Object.values(SCRIPTS).flatMap((s) => [s.name, s.does]),
    ...PROJECTS.flatMap((p) => [p.name, p.result]), ...Object.values(PERK_WORDS), ...RULES,
    ...BUYERS.flatMap((b) => [b.name, b.wants]), ...TECHS.flatMap((t) => [t.name, t.does]),
    ...TALKS.flatMap((t) => [...(typeof t.says === "string" ? [t.says] : t.says.lines), ...t.replies.flat()]), ...WAITING,
    ...NAMES, ...TIME_OFF, ...TIME_RESULTS, PRAISE, UNFAIR,
    ...PROBLEMS.flatMap((p) => [p.text, ...p.choices.flatMap((c) => [c.text, c.result])]),
  ];
  for (const text of shown) expect(text).not.toMatch(SPOILERS);
});
