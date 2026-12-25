// What the player's people say. {name} and {other} are filled in with names.
// These are slightly wrong on purpose, and get stranger at higher ranks.

export const NAMES = ["Ansa", "Tovik", "Merrel", "Ilu", "Keff", "Ostrand", "Pell", "Wim", "Sorrow"];

export const TIME_OFF = [
  "My mothers are being reunited. I would like {days} days.",
  "I would like {days} days for the wet season.",
  "I need {days} days to sit in the dark. It is not serious.",
  "There is a wedding. All three of them are friends of mine. {days} days, please.",
  "I have been awake since spring. I would like to stop for {days} days.",
  "My sibling is opening. The family likes to be there. {days} days.",
  "The tide is early at home. I will need {days} days.",
  "I am due to be quiet for {days} days. I forgot to tell you.",
  "I would like {days} days. I will be nearby, but please do not greet me.",
  "My old teacher is being divided. I was promised a part. {days} days.",
];

// Mood runs from 0 to 1. `days` sends the person away. `skill` adds a level.
export type Choice = {
  text: string;
  result: string;
  mood?: number;
  other?: number;
  skill?: number;
  days?: number;
};
export type Problem = { text: string; choices: [Choice, Choice, Choice] };

export const PROBLEMS: Problem[] = [
  {
    text: "{name} and {other} both want the seat by the heater.",
    choices: [
      { text: "Give it to {name}", result: "{name} is warm. {other} is looking at the wall.", mood: 0.25, other: -0.2 },
      { text: "Give it to {other}", result: "{other} is warm. {name} is looking at the wall.", mood: -0.2, other: 0.25 },
      { text: "Remove the heater", result: "This was fair. Nobody liked it.", mood: -0.1, other: -0.1 },
    ],
  },
  {
    text: "{name} hums in the lower register all day. {other} has complained.",
    choices: [
      { text: "Ask {name} to stop", result: "The office is quiet. {name} is very quiet.", mood: -0.2, other: 0.2 },
      { text: "Let {name} hum", result: "{name} has started a second part.", mood: 0.2, other: -0.2 },
      { text: "Send both to training", result: "They returned in harmony.", days: 6, skill: 1, other: 0.1 },
    ],
  },
  {
    text: "{name} has labelled everything \"calm\" since this morning.",
    choices: [
      { text: "Send for training", result: "{name} will come back with more words.", days: 12, skill: 1 },
      { text: "Ask why", result: "{name} said it was the nicest one. You talked for a while.", mood: 0.2 },
      { text: "Issue a note", result: "The note has been filed. {name} labelled it \"calm\".", mood: -0.15 },
    ],
  },
  {
    text: "{name} has watched the same item 40 times and will not file it.",
    choices: [
      { text: "File it for them", result: "It is filed. {name} asked where it went.", mood: -0.2 },
      { text: "Let them keep it", result: "{name} keeps it by the lamp now.", mood: 0.3 },
      { text: "Watch it together", result: "You both noticed something in the corner. {name} works better now.", days: 3, skill: 1 },
    ],
  },
  {
    text: "{name} asks if the people in the pictures know we are looking.",
    choices: [
      { text: "Say they do", result: "{name} has started waving at the items.", mood: 0.2 },
      { text: "Say they do not", result: "{name} thanked you and went back to work slowly.", mood: -0.1 },
      { text: "Say you will find out", result: "{name} has written down the date you said this.", mood: 0.1 },
    ],
  },
  {
    text: "{name} no longer uses the door.",
    choices: [
      { text: "Do not ask", result: "You did not ask. {name} appreciates this.", mood: 0.2 },
      { text: "Point at the door", result: "{name} said it was a fine door.", mood: -0.1 },
      { text: "Send home to rest", result: "{name} has left. Nobody saw how.", days: 6, mood: 0.4 },
    ],
  },
  {
    text: "{name} finished {other}'s work without asking.",
    choices: [
      { text: "Thank {name}", result: "{name} is glowing slightly. {other} is not.", mood: 0.25, other: -0.25 },
      { text: "Take {other}'s side", result: "{other} feels seen. {name} is redoing nothing.", mood: -0.25, other: 0.25 },
      { text: "Make {name} teach it", result: "Both of them were bored. It worked.", mood: -0.1, skill: 1 },
    ],
  },
  {
    text: "{name} brought lunch for everyone. Nobody can find the edges of it.",
    choices: [
      { text: "Eat some", result: "It was fine. It is still fine.", mood: 0.3 },
      { text: "Decline politely", result: "{name} has put yours away for later.", mood: -0.1 },
      { text: "Give yours to {other}", result: "{other} has had two. {other} is sitting down.", mood: 0.1, other: 0.1 },
    ],
  },
  {
    text: "{name} has been at work for nine days and says it is still the first one.",
    choices: [
      { text: "Send home", result: "{name} left, still explaining.", days: 6, mood: 0.5 },
      { text: "Show a calendar", result: "{name} found a mistake in the calendar.", mood: -0.1, skill: 1 },
      { text: "Agree", result: "{name} was relieved that someone else had noticed.", mood: 0.2 },
    ],
  },
];

export const PRAISE = "Correct. {name} read the rating twice and is working harder.";
export const UNFAIR = "The figures did not say that. {name} has seen the figures.";
export const TIME_RESULTS = [
  "{name} has left for {days} days.",
  "{name} has left for {days} days and will bring half of a gift.",
  "{name} understands. {name} has said so several times.",
];
