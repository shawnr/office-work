// CONTAINS THE ENDING. Everything here is shown only after the CTO rank.
// {a}, {b} and {c} are the three people who go. {years} is time since launch.

import type { Step } from "../core/ending";
import type { Broadcast } from "./broadcast";
import { broadcasts } from "./broadcasts";

export type Beat = Step & {
  item: Broadcast;
  text: string;
  replies: [string, string, string];
  signals?: number; // received that year, during the crossing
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

export const REVEAL: Beat[] = [
  {
    item: known("crowd"),
    text: "These were never samples. They crossed open space to get here, and nobody meant to send them to us.",
    question: { ask: "Who made these?", options: ["Actors", "The ones in the pictures", "Another office"], answer: 1 },
    replies: [
      "No. They are only like this.",
      "Yes. They were talking to each other, and we overheard.",
      "No. There is no other office.",
    ],
  },
  {
    item: known("eyes"),
    text: "They call the method radio, and they call the place Earth. We have been listening since they began.",
    question: { ask: "Do they know we are here?", options: ["No", "They suspect", "They have not asked"], answer: 0 },
    open: true,
    replies: [
      "No. We have been careful.",
      "Some of them do look up a great deal.",
      "And we did not like to bring it up.",
    ],
  },
  {
    item: known("calling"),
    text: "They are all built like this. We left it out of your training so that nobody would be upset.",
    question: { ask: "How many arms do you have?", options: ["Three", "Three", "Three"], answer: 0 },
    open: true,
    replies: same("Correct. They have two."),
  },
];

// The last two always play. A fast ship misses some of the others.
export const CROSSING: Beat[] = [
  {
    item: known("pilot"), signals: 4102336,
    text: "Year {years}. The ship is nearer to them than we are, so it hears them first. They have put a small one in a harness and sent it up.",
    question: { ask: "Did the small one agree to go?", options: ["Yes", "No", "It was not asked"], answer: 2 },
    replies: ["{a} does not think so.", "Nobody checked.", "{a}, {b} and {c} were asked. They would like that noted."],
  },
  {
    item: known("paper"), signals: 5870112,
    text: "Year {years}. This one worked out the way up by hand.",
    question: { ask: "What is the paper for?", options: ["Finding the way", "Wrapping food", "Keeping warm"], answer: 0 },
    replies: ["{b} checked the figures. They are right.", "It is covered in numbers.", "It is covered in numbers."],
  },
  {
    item: known("table"), signals: 6911040,
    text: "Year {years}. They are eating together before they leave. {a} says ours did the same.",
    question: { ask: "Why have they gathered?", options: ["To eat", "To work", "To hide"], answer: 0 },
    replies: ["{c} has asked what eggs are.", "Later. First they eat.", "Not yet."],
  },
  {
    item: known("leaving"), signals: 7340004,
    text: "Year {years}. It took them a very short time to learn this.",
    question: { ask: "Where are they going?", options: ["Toward us", "To their moon", "Away from each other"], answer: 1 },
    replies: ["Not this time. {b} had hoped so.", "Only that far. It is a beginning.", "Not yet."],
  },
  {
    item: known("mark"), signals: 7340950,
    text: "Year {years}. They left this on their moon and went home again. Nothing there will ever disturb it.",
    question: { ask: "What made this mark?", options: ["Rain", "A foot", "A wheel"], answer: 1 },
    replies: ["There is no rain there.", "{c} would like to stop and see it on the way back.", "Look at the edge."],
  },
  {
    item: known("remember"), signals: 211,
    text: "Year {years}. This one is old. They have started to send it again, on every channel.",
    question: { ask: "What must every listener remember?", options: ["Eat and sleep", "Stand and wait", "Duck and cover"], answer: 2 },
    replies: same("There were 211 signals this year. Last year there were millions."),
  },
  {
    item: silence, signals: 0, silent: true,
    text: "Year {years}. This is every channel.",
    question: { ask: "What do you hear?", options: ["Nothing", "Nothing", "Nothing"], answer: 0 },
    open: true,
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
    question: { ask: "How many are present?", options: ["Three", "Too many to count", "None"], answer: 2 },
    open: true,
    replies: ["Yes. Ours.", "There were. We have the recordings.", "None. {a} waved anyway."],
  },
  {
    item: cue("house"),
    text: "There are houses. {b} knocked at every one before going in.",
    question: { ask: "Where is the occupant?", options: ["Inside", "Away", "Underneath"], answer: 1 },
    open: true,
    replies: ["{b} looked in all the rooms.", "{b} left a note, in case.", "{b} looked there too."],
  },
  {
    item: cue("row"),
    text: "{c} saw some of them standing in a field, dressed for work. {c} ran the whole way.",
    question: { ask: "Are these alive?", options: ["Yes", "Only the tall one", "No"], answer: 2 },
    replies: same("They are made of plaster. {c} stayed with them until it was dark."),
  },
  {
    item: cue("face"),
    text: "They made copies of themselves and stood them outside, to find out what their fire would do. It is all written down.",
    question: { ask: "What did they find out?", options: ["Nothing", "That it would do this", "How to stop it"], answer: 1 },
    replies: ["They did. The notes are very clear.", "Yes. Then they built more of it.", "That part is not in the notes."],
  },
  {
    item: known("supper"),
    text: "Their signals are still on the way to us. The office will go on receiving them for a hundred years.",
    question: { ask: "What should we do with them?", options: ["Keep filing", "Send them back", "Stop listening"], answer: 0 },
    open: true,
    replies: [
      "The office stays open. Every one of them will be looked at, once, carefully, by somebody.",
      "We have turned the transmitter around. One day those rooms will be full of voices again. {a} says it will sound like company.",
      "The office is closed. {a} has asked to keep the one with the turtle.",
    ],
  },
];

export const WRITING =
  "The marks beside your rank, on your Scripts and under your credits are your own writing. Everything else on this screen has been a translation. Three arms, two fingers on each, so we count in sixes.";
export const EXPEDITION =
  "{a}, {b} and {c} have asked to go and meet them. The item is their ship. Intake takes it in, and File sets it down on Earth. The Scripts in between do what they have always done.";
export const THANKS =
  "Everything you filed was real. People made these recordings between {first} and {last}, and they belong to everyone now.";
