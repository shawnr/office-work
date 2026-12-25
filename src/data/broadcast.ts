import type { Question } from "../core/review";

// `sent` is a printed page that arrives line by line and leans until it is tuned.
// `record` is music or a comic turn, and plays at the wrong speed until then.
// `code` is tones and gaps. `silence` is only in the ending.
export type Kind = "still" | "moving" | "sent" | "sound" | "record" | "code" | "silence";
export const hasPicture = (kind: Kind) => kind === "still" || kind === "moving" || kind === "sent";

// One item the company has received. `source`, `title`, `year` and `rights` are
// for the credits and for us. The game must not show them before the ending.
export type Broadcast = {
  id: string; // also the name of its thumbnail
  kind: Kind;
  file: string; // under public/broadcasts
  source: string; // archive.org item
  title: string;
  year: number;
  rights: string; // why we treat it as public domain
  beats?: number[]; // code only: how long each tone and each gap lasts, in hundredths of a second
  transcript?: string; // sounds, and the ending's narration. Shown as the item clears
  questions: Question[];
};
