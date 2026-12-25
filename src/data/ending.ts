// CONTAINS THE ENDING. Everything here is shown only after the CTO rank.
// {a}, {b} and {c} are the three people who go. {years} is time since launch.
// It never explains itself. What the player works out is theirs, and it is fine
// if some of it goes by. So no lessons about the writing, the numbers or bodies.

import type { Step } from "../core/ending";
import type { Broadcast } from "./broadcast";
import { broadcasts } from "./broadcasts";

export type Beat = Step & {
  item: Broadcast;
  text: string;
  replies: [string, string, string];
  signals?: number; // received that year, during the crossing
  recalls?: Record<string, string>; // one more line, if this claim is on file at the office
};

const cue = (file: string): Broadcast => ({
  id: file, kind: "moving", file: `after/${file}.mp4`,
  source: "https://archive.org/details/Operatio1955",
  title: "Operation Cue",
  year: 1955,
  rights: "Made by the US Federal Civil Defense Administration. Archive.org item is marked public domain.",
  questions: [],
});
const silence: Broadcast = {
  id: "silence", kind: "silence", file: "", source: "", title: "", year: 0, rights: "", questions: [],
};
const known = (id: string) => broadcasts.find((b) => b.id === id)!;
const same = (reply: string): [string, string, string] => [reply, reply, reply];

const ANY = [0, 1, 2];

export const REVEAL: Beat[] = [
  {
    item: known("crowd"),
    text: "The last machine is on. It points at the place these come from. {a}, {b} and {c} would like to go and see.",
    question: { ask: "What should they bring?", options: ["Something warm", "Chairs", "Copies of everything"], accepts: ANY },
    replies: [
      "{b} is making it now, and has asked how many mouths.",
      "They will bring three, and hope that is enough.",
      "It is only polite to give them back.",
    ],
  },
  {
    item: known("eyes"),
    text: "It is a long way. We have been looking at them for years, and they have never once written.",
    question: { ask: "Do they know we are here?", options: ["No", "They suspect", "They have not asked"], accepts: ANY },
    replies: [
      "No. We have been careful.",
      "Some of them do look up a great deal.",
      "And we did not like to bring it up.",
    ],
  },
  {
    item: known("calling"),
    text: "{a} has been practicing this in the corridor, for when they meet.",
    question: { ask: "Which arm should it be?", options: ["The left", "The right", "The middle"], accepts: ANY },
    replies: [
      "{a} will use the left. The middle one can stay behind the back.",
      "{a} will use the right. The middle one can stay behind the back.",
      "{b} thinks that might upset them. {a} will keep it behind the back.",
    ],
  },
];

// The last two always play. A fast ship misses some of the others.
export const CROSSING: Beat[] = [
  {
    item: known("pilot"), signals: 4102336,
    text: "Year {years}. The ship is nearer to them than we are, so it hears them first. They have put a small one in a harness and sent it up.",
    recalls: {
      "fur.young": "It still has all its fur.",
      "fur.boss": "It is in charge, so it had to go first.",
      "fur.friend": "Nobody else at the office had put their name down.",
    },
    question: { ask: "Did the small one agree to go?", options: ["Yes", "No", "It was not asked"], accepts: [1, 2] },
    replies: ["{a} does not think so.", "Nobody checked.", "{a}, {b} and {c} were asked. They would like that noted."],
  },
  {
    item: known("paper"), signals: 5870112,
    text: "Year {years}. This one worked out the way up by hand.",
    question: { ask: "What is the paper for?", options: ["Finding the way", "Wrapping food", "Keeping warm"], accepts: [0, 2] },
    replies: ["{b} checked the figures. They are right.", "It is covered in numbers.", "It is covered in numbers."],
  },
  {
    item: known("table"), signals: 6911040,
    text: "Year {years}. They are eating together before they leave. {a} says ours did the same.",
    question: { ask: "Why have they gathered?", options: ["To eat", "To work", "To hide"], accepts: [0] },
    replies: ["{c} has asked what eggs are.", "Later. First they eat.", "Not yet."],
  },
  {
    item: known("leaving"), signals: 7340004,
    text: "Year {years}. It took them a very short time to learn this.",
    recalls: {
      "smoke.warm": "It is very warm inside this one.",
      "smoke.burning": "It is on fire, and this time everybody is mentioning it.",
      "smoke.thought": "It must have been a very large thought.",
    },
    question: { ask: "Where are they going?", options: ["Toward us", "To their moon", "Away from each other"], accepts: [0, 1] },
    replies: ["Not this time. {b} had hoped so.", "Only that far. It is a beginning.", "Not yet."],
  },
  {
    item: known("mark"), signals: 7340950,
    text: "Year {years}. They left this on their moon and went home again. Nothing there will ever disturb it.",
    recalls: {
      "walk.sad": "They went all that way to be sad.",
      "walk.floor": "So one floor did let them in, once.",
      "walk.pretend": "Nobody was pretending here. It is quite deep.",
      "walk.light": "This one cannot have been so sad, or it would have left no mark.",
    },
    question: { ask: "What made this mark?", options: ["Rain", "A foot", "A wheel"], accepts: [1] },
    replies: ["There is no rain there.", "{c} would like to stop and see it on the way back.", "Look at the edge."],
  },
  {
    item: known("remember"), signals: 211,
    text: "Year {years}. This one is old. They have started to send it again, on every channel.",
    question: { ask: "What must every listener remember?", options: ["Eat and sleep", "Stand and wait", "Duck and cover"], accepts: [2] },
    replies: same("There were 211 signals this year. Last year there were millions."),
  },
  {
    item: silence, signals: 0, silent: true,
    text: "Year {years}. This is every channel.",
    question: { ask: "What do you hear?", options: ["Nothing", "Nothing", "Nothing"], accepts: ANY },
    replies: same("{b} asked if the machine was broken. It is not broken. They are nearly there."),
  },
];

export const LANDINGS = {
  good: "They have landed beside the place the loudest signals came from.",
  fair: "They have landed a few days' walk from where the loudest signals came from.",
  poor: "They landed on the wrong side of it and walked for a year.",
};

export const ARRIVAL: Beat[] = [
  {
    item: cue("plain"),
    text: "{landing} {a} says the air is very good.",
    recalls: {
      "water.home": "{a} is waiting beside the water, in case they are at home.",
      "water.dry": "It is very dry. {a} has been putting water out for them.",
      "water.away": "{a} has called across the water that nobody is angry.",
    },
    question: { ask: "How many are present?", options: ["Three", "Too many to count", "None"], accepts: ANY },
    replies: ["Yes. Ours.", "There were. We have the recordings.", "None. {a} waved anyway."],
  },
  {
    item: cue("house"),
    text: "There are houses. {b} knocked at every one before going in.",
    recalls: {
      "box.live": "{b} looked behind every box, and left the doors open.",
      "box.kept": "The boxes are empty. {b} says somebody must have let them off.",
      "box.absent": "{b} sat down in front of a box and waited to be shown them.",
    },
    question: { ask: "Where is the occupant?", options: ["Inside", "Away", "Underneath"], accepts: ANY },
    replies: ["{b} looked in all the rooms.", "{b} left a note, in case.", "{b} looked there too."],
  },
  {
    item: cue("row"),
    text: "{c} saw some of them standing in a field, dressed for work. {c} ran the whole way.",
    recalls: {
      "sleep.practice": "{c} thought they were only practicing.",
      "sleep.off": "{c} looked for the switch.",
      "sleep.empty": "{c} laid them flat, to see if they would fill.",
    },
    question: { ask: "Are these alive?", options: ["Yes", "Only the tall one", "No"], accepts: [2] },
    replies: same("They are made of plaster. {c} stayed with them until it was dark."),
  },
  {
    item: cue("face"),
    text: "They made these themselves, dressed them, and stood them in front of a very large fire. It is all written down, except why.",
    recalls: {
      "lids.lid": "{c} tried the lid. It was painted on.",
      "lids.roof": "Somebody has taken its roof.",
      "lids.brim": "The top of the head is painted on.",
      "lids.hair": "The hair is painted on.",
    },
    question: { ask: "What did they want to know?", options: ["If it would hurt", "What it would look like", "Nothing we can find"], accepts: ANY },
    replies: ["The notes do not say whether it did.", "They filmed it from several sides.", "{c} has read all of it, twice."],
  },
  {
    item: known("supper"),
    text: "Their signals are still on the way to us. The office will go on receiving them for a hundred years.",
    question: { ask: "What should we do with them?", options: ["Keep filing", "Send them back", "Stop listening"], accepts: ANY },
    replies: [
      "The office stays open. Every one of them will be looked at, once, carefully, by somebody.",
      "We have turned the transmitter around. One day those rooms will be full of voices again. {a} says it will sound like company.",
      "The office is closed. {a} has asked to keep the one with the turtle.",
    ],
  },
];

export const EXPEDITION =
  "Intake takes the ship in, and File sets it down. The Scripts in between do what they have always done.";
export const THANKS =
  "Every item was real. They were recorded between {first} and {last}, and they belong to everyone now.";
