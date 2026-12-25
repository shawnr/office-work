import type { Question } from "../core/review";

// One item the company has received. `source`, `title`, `year` and `rights` are
// for the credits and for us. The game must not show them before the ending.
export type Broadcast = {
  id: string; // also the name of its thumbnail
  kind: "still" | "moving" | "sound" | "silence"; // silence only in the ending
  file: string; // under public/broadcasts
  source: string; // archive.org item
  title: string;
  year: number;
  rights: string; // why we treat it as public domain
  transcript?: string; // sounds, and the ending's narration. Shown as the item clears
  questions: Question[];
};
