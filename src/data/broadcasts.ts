// Real 20th century film, photographs and recordings from archive.org.
// Questions are written by someone who has never met a person.

import type { Broadcast } from "./broadcast";

const SOURCES = {
  duck: {
    source: "https://archive.org/details/DuckandC1951",
    title: "Duck and Cover",
    year: 1951,
    rights: "Made for the US Federal Civil Defense Administration. Archive.org item is marked public domain.",
  },
  trip: {
    source: "https://archive.org/details/TripDown1905",
    title: "A Trip Down Market Street Before the Fire",
    year: 1906,
    rights: "Published in 1906, so its US copyright has expired.",
  },
  tv: {
    source: "https://archive.org/details/Televisi1961",
    title: "Television Remote Control (Tuner)",
    year: 1961,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  lucky: {
    source: "https://archive.org/details/LuckyStr1948_2",
    title: "Lucky Strike Cigarette Commercial: Square Dance",
    year: 1948,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  eat: {
    source: "https://archive.org/details/GoodEati1951",
    title: "Good Eating Habits",
    year: 1951,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  spring: {
    source: "https://archive.org/details/CaseofSp1940",
    title: "A Case of Spring Fever",
    year: 1940,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  park: {
    source: "https://archive.org/details/ParkCons1938",
    title: "Park Conscious",
    year: 1938,
    rights: "Distributed by the US Department of the Interior. Archive.org item is marked public domain by the Prelinger Archives.",
  },
  story: {
    source: "https://archive.org/details/StoryofT1956",
    title: "The Story of Television",
    year: 1956,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  fdr: {
    source: "https://archive.org/details/FDR_Declares_War_19411208",
    title: "President Franklin D. Roosevelt Declares War on Japan",
    year: 1941,
    rights: "US government work. Archive.org item is marked public domain.",
  },
  ham: {
    source: "https://archive.org/details/GPN-2000-001002",
    title: "Ham",
    year: 1961,
    rights: "NASA image, a US government work.",
  },
  boot: {
    source: "https://archive.org/details/SPD-SLRSY-1794",
    title: "Apollo 11 Bootprint",
    year: 1969,
    rights: "NASA image, a US government work.",
  },
  sat: {
    source: "https://archive.org/details/GPN-2000-001115",
    title: "Apollo 15 Saturn V Launch",
    year: 1971,
    rights: "NASA image, a US government work.",
  },
  comp: {
    source: "https://archive.org/details/GPN-2000-001647",
    title: "Female Computer",
    year: 1964,
    rights: "NASA image, a US government work.",
  },
  ald: {
    source: "https://archive.org/details/AS11-40-5903",
    title: "Astronaut Edwin Aldrin walks near the Lunar Module",
    year: 1969,
    rights: "NASA image, a US government work. Archive.org item is marked public domain.",
  },
  bfast: {
    source: "https://archive.org/details/MSFC-6900561",
    title: "Apollo 11 Astronauts Review Lunar Charts During Breakfast",
    year: 1969,
    rights: "NASA image, a US government work.",
  },
};

export const broadcasts: Broadcast[] = [
  {
    id: "turtle", kind: "moving", file: "turtle.mp4", ...SOURCES.duck,
    questions: [
      { ask: "Where is the occupant?", options: ["Inside", "Away", "Underneath"], answer: 0 },
      { ask: "How many eyes are showing?", options: ["None", "Six", "Two"], answer: 2 },
    ],
  },
  {
    id: "pupils", kind: "moving", file: "pupils.mp4", ...SOURCES.duck,
    questions: [
      { ask: "Which size are most of these?", options: ["Full", "Small", "Mixed evenly"], answer: 1 },
      { ask: "What are they doing?", options: ["Watching something", "Sleeping", "Eating"], answer: 0 },
    ],
  },
  {
    id: "calling", kind: "moving", file: "calling.mp4", ...SOURCES.duck,
    questions: [
      { ask: "What is the raised limb for?", options: ["Balance", "Cooling", "Getting attention"], answer: 2 },
    ],
  },
  {
    id: "hauling", kind: "moving", file: "hauling.mp4", ...SOURCES.trip,
    questions: [
      { ask: "Which one is pulling?", options: ["The seated one", "The four-legged one", "Neither"], answer: 1 },
    ],
  },
  {
    id: "newsboys", kind: "moving", file: "newsboys.mp4", ...SOURCES.trip,
    questions: [
      { ask: "Do they know they are being recorded?", options: ["Yes", "No", "They are asleep"], answer: 0 },
      { ask: "Are their heads covered?", options: ["No", "Yes, mostly", "They have none"], answer: 1 },
    ],
  },
  {
    id: "remote", kind: "moving", file: "remote.mp4", ...SOURCES.tv,
    questions: [
      { ask: "Which one is being controlled?", options: ["The box", "The seated one", "Neither"], answer: 0 },
      { ask: "What is the seated one facing?", options: ["Another like it", "A meal", "The box"], answer: 2 },
    ],
  },
  {
    id: "cabinet", kind: "moving", file: "cabinet.mp4", ...SOURCES.tv,
    questions: [
      { ask: "The small ones in the box are", options: ["Trapped", "A picture", "Asleep"], answer: 1 },
    ],
  },
  {
    id: "smokes", kind: "moving", file: "smokes.mp4", ...SOURCES.lucky,
    questions: [
      { ask: "Are these alive?", options: ["Yes", "Only the tall one", "No"], answer: 2 },
      { ask: "What are they doing?", options: ["Dancing", "Eating", "Resting"], answer: 0 },
    ],
  },
  {
    id: "drinking", kind: "moving", file: "drinking.mp4", ...SOURCES.eat,
    questions: [
      { ask: "Where is the liquid going?", options: ["Onto the table", "Into the face", "Nowhere"], answer: 1 },
    ],
  },
  {
    id: "supper", kind: "moving", file: "supper.mp4", ...SOURCES.eat,
    questions: [
      { ask: "Why have they gathered?", options: ["To eat", "To work", "To hide"], answer: 0 },
      { ask: "What are they using to lift the food?", options: ["Bare hands", "Their feet", "Tools"], answer: 2 },
    ],
  },
  {
    id: "resting", kind: "moving", file: "resting.mp4", ...SOURCES.eat,
    questions: [
      { ask: "Where is the smaller one?", options: ["Lying down", "Standing", "Overhead"], answer: 0 },
    ],
  },
  {
    id: "railway", kind: "moving", file: "railway.mp4", ...SOURCES.eat,
    questions: [
      { ask: "Could the one on the floor ride this vehicle?", options: ["Yes", "No, too large", "Only at night"], answer: 1 },
    ],
  },
  {
    id: "caller", kind: "moving", file: "caller.mp4", ...SOURCES.spring,
    questions: [
      { ask: "What did this one just put down?", options: ["A small animal", "Its lunch", "A device for talking"], answer: 2 },
    ],
  },
  {
    id: "stick", kind: "moving", file: "stick.mp4", ...SOURCES.spring,
    questions: [
      { ask: "What is the stick for?", options: ["Walking", "Hitting a ball", "Cooking"], answer: 1 },
    ],
  },
  {
    id: "flying", kind: "moving", file: "flying.mp4", ...SOURCES.spring,
    questions: [
      { ask: "What is holding this up?", options: ["The air", "A cable", "Nothing"], answer: 0 },
      { ask: "Does it flap?", options: ["Yes", "Only one side", "No"], answer: 2 },
    ],
  },
  {
    id: "steering", kind: "moving", file: "steering.mp4", ...SOURCES.spring,
    questions: [
      { ask: "Which one is steering?", options: ["The one on the left", "The ones in back", "The one on the right"], answer: 2 },
    ],
  },
  {
    id: "dock", kind: "moving", file: "dock.mp4", ...SOURCES.park,
    questions: [
      { ask: "The one on the left enters the water", options: ["On purpose", "By accident", "Never"], answer: 0 },
    ],
  },
  {
    id: "boat", kind: "moving", file: "boat.mp4", ...SOURCES.park,
    questions: [
      { ask: "How many are in the vessel?", options: ["One", "Three", "Six"], answer: 1 },
    ],
  },
  {
    id: "eyes", kind: "moving", file: "eyes.mp4", ...SOURCES.story,
    questions: [
      { ask: "How many of these are watching you?", options: ["None", "One", "Two"], answer: 2 },
    ],
  },
  {
    id: "crowd", kind: "moving", file: "crowd.mp4", ...SOURCES.story,
    questions: [
      { ask: "How many are present?", options: ["Three", "Too many to count", "None"], answer: 1 },
      { ask: "Are they keeping apart?", options: ["No", "Yes", "There is only one"], answer: 0 },
    ],
  },
  {
    id: "pilot", kind: "still", file: "pilot.jpg", ...SOURCES.ham,
    questions: [
      { ask: "Which one is wearing a harness?", options: ["The small one", "The tall one", "Neither"], answer: 0 },
    ],
  },
  {
    id: "mark", kind: "still", file: "mark.jpg", ...SOURCES.boot,
    questions: [
      { ask: "What made this mark?", options: ["Rain", "A foot", "A wheel"], answer: 1 },
    ],
  },
  {
    id: "leaving", kind: "still", file: "leaving.jpg", ...SOURCES.sat,
    questions: [
      { ask: "Which part is leaving?", options: ["The red part", "The water", "The white part"], answer: 2 },
    ],
  },
  {
    id: "paper", kind: "still", file: "paper.jpg", ...SOURCES.comp,
    questions: [
      { ask: "What is the standing one holding?", options: ["Paper", "Food", "A tool for digging"], answer: 0 },
      { ask: "How many large machines are beside it?", options: ["None", "One", "Nine"], answer: 1 },
    ],
  },
  {
    id: "covering", kind: "still", file: "covering.jpg", ...SOURCES.ald,
    questions: [
      { ask: "The white surface is", options: ["Its skin", "A covering", "Snow"], answer: 1 },
      { ask: "Where is the face?", options: ["Behind the dark glass", "On the chest", "It has none"], answer: 0 },
    ],
  },
  {
    id: "table", kind: "still", file: "table.jpg", ...SOURCES.bfast,
    questions: [
      { ask: "What is this surface for?", options: ["Sleeping", "Storage underneath", "Meals"], answer: 2 },
    ],
  },
  {
    id: "yesterday", kind: "sound", file: "yesterday.mp3", ...SOURCES.fdr,
    transcript: "“Yesterday, December 7th, 1941, a date which will live in infamy, the United States of America…”",
    questions: [
      { ask: "Which day does the voice describe?", options: ["The day before", "The same day", "The next day"], answer: 0 },
      { ask: "How does the voice describe the date?", options: ["It was pleasant", "It will be remembered badly", "It has not happened"], answer: 1 },
    ],
  },
  {
    id: "remember", kind: "sound", file: "remember.mp3", ...SOURCES.duck,
    transcript: "“Be sure and remember what Bert the Turtle just did, friends, because every one of us must remember to do the same thing. That's what this film is all about. Duck and cover.”",
    questions: [
      { ask: "What must every listener remember?", options: ["Eat and sleep", "Stand and wait", "Duck and cover"], answer: 2 },
      { ask: "Who does the voice say it is speaking to?", options: ["Strangers", "Friends", "Nobody"], answer: 1 },
    ],
  },
  {
    id: "alert", kind: "sound", file: "alert.mp3", ...SOURCES.duck,
    transcript: "“There was a turtle by the name of Bert, and Bert the Turtle was very alert. When danger threatened him, he never got hurt.”",
    questions: [
      { ask: "What was the turtle?", options: ["Very alert", "Very large", "Very late"], answer: 0 },
    ],
  },
];
