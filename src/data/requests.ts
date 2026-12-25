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
  "I said \"You too\" to someone who had not said anything. I will be gone {days} days.",
  "I waved back at a person who was waving at somebody else. I need {days} days.",
  "I am growing a new one. It is private. {days} days.",
  "My chair and I are taking some time apart. {days} days.",
  "I have been holding my breath for this meeting to end. I would like {days} days to put it back.",
  "I have to go and stand in a field. The field asked for {days} days.",
  "Someone sang at me. I am all right. {days} days.",
  "You and I were alone in the lift and you said \"Well.\" I have not recovered. {days} days.",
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
  {
    text: "{name} and {other} said goodbye, and then walked the same way.",
    choices: [
      { text: "Separate them", result: "{other} waits by the wall now until {name} is home.", mood: 0.2, other: -0.15 },
      { text: "Have them say it again", result: "They have said goodbye six times. They are still in the corridor.", mood: -0.15, other: -0.15 },
      { text: "Walk between them", result: "The three of you walked in silence. It was the best part of the day.", mood: 0.2, other: 0.2 },
    ],
  },
  {
    text: "{name} called you \"Mother\" in front of everyone.",
    choices: [
      { text: "Say nothing", result: "Nobody has said anything. It is all anybody is thinking about.", mood: -0.2 },
      { text: "Answer to it", result: "{name} did not finish lunch. {name} was asked to finish lunch.", mood: 0.25 },
      { text: "Call {name} \"Mother\"", result: "You are even. {other} has asked to be left out of it.", mood: 0.1, other: -0.1 },
    ],
  },
  {
    text: "{name} hugged {other}. It has not ended.",
    choices: [
      { text: "Count to three", result: "On three, {name} held on tighter.", mood: 0.2, other: -0.2 },
      { text: "Join in", result: "It ended at once.", mood: -0.1, other: 0.2 },
      { text: "Send both for training", result: "They left together. They had to use the wide door.", days: 6, skill: 1, other: 0.1 },
    ],
  },
  {
    text: "{name} has written \"best\" at the end of every message, and will not say best what.",
    choices: [
      { text: "Ask, best what?", result: "\"Just best,\" says {name}, and backs out of the room.", mood: -0.15 },
      { text: "Write \"best\" back", result: "{name} has framed it.", mood: 0.25 },
      { text: "Send for training", result: "{name} now writes \"warm\". It is worse.", days: 6, skill: 1 },
    ],
  },
  {
    text: "{name} has been laughing at your jokes. You have not told any.",
    choices: [
      { text: "Tell one", result: "{name} did not laugh. {name} looked very worried for you.", mood: -0.1 },
      { text: "Thank {name}", result: "{name} has started laughing before you come in.", mood: 0.25 },
      { text: "Ask which one", result: "\"The one with your face,\" says {name}.", mood: 0.1 },
    ],
  },
  {
    text: "{name} replied to everyone. It was about {other}'s feet.",
    choices: [
      { text: "Reply to everyone", result: "Everyone has now replied to everyone. {other} is wearing a box.", mood: -0.1, other: -0.25 },
      { text: "Praise the feet", result: "{other} has taken the box off. People came to look.", mood: 0.1, other: 0.25 },
      { text: "Turn off the replies", result: "It is quiet. You can hear {name} typing anyway.", mood: -0.2, other: 0.1 },
    ],
  },
  {
    text: "{name} is standing too close to {other}. We measured. It is not a distance.",
    choices: [
      { text: "Draw a line", result: "{name} stands on the line, and leans.", mood: -0.1, other: 0.15 },
      { text: "Move {other}", result: "{other} moved. So did {name}.", mood: 0.1, other: -0.2 },
      { text: "Give {name} a post", result: "{name} stands close to the post now. The post has not complained.", mood: 0.2, other: 0.2 },
    ],
  },
  {
    text: "{name} brought a small one to work. It has a badge and a desk.",
    choices: [
      { text: "Give it something to do", result: "It has filed more than {other}. {other} knows.", mood: 0.25, other: -0.2 },
      { text: "Ask whose it is", result: "{name} thought it was yours.", mood: -0.1 },
      { text: "Send them both home", result: "It shook your hand on the way out. It has a good grip.", days: 6, mood: 0.3 },
    ],
  },
  {
    text: "{name} asked {other} when it is due. {other} is not expecting anything.",
    choices: [
      { text: "Pick a date", result: "Everyone is relieved to have a date. {other} is getting ready.", mood: 0.2, other: 0.1 },
      { text: "Leave the room", result: "You left the room. It was a cupboard. You can hear them both waiting.", mood: -0.1, other: -0.1 },
      { text: "Have {name} apologize", result: "{name} apologized to the wrong part of {other}.", mood: -0.2, other: -0.1 },
    ],
  },
];

// Ways to be rated. The options always run from more than most, through about
// the same, to less than most. The figures are added after `text`.
export type Rating = { text: string; options: [string, string, string]; right: string; wrong: string };
export const RATINGS: Rating[] = [
  {
    text: "{name} would like to hear it to the face.",
    options: ["You are above us", "You are with us", "You are below us"],
    right: "{name} thanked your mouth, and is working harder.",
    wrong: "{name} has seen the figures. {name} looked at your mouth when you said it.",
  },
  {
    text: "{name} has brought a mother to the rating. She has a notebook.",
    options: ["Nod at the mother", "Shrug at the mother", "Shake your head at her"],
    right: "She wrote it down and underlined it. {name} is working harder.",
    wrong: "She has asked for the name of your mother.",
  },
  {
    text: "{name} would prefer it as a gesture.",
    options: ["Arms up", "Arms out", "Arms down"],
    right: "{name} did it back to you. You both held it for a moment. {name} is working harder.",
    wrong: "{name} says that means something else at home.",
  },
  {
    text: "{name} has closed both eyes and is holding out a hand.",
    options: ["Give a large stone", "Give a middle stone", "Give a small stone"],
    right: "{name} knew from the weight. {name} is working harder.",
    wrong: "{name} has weighed it, and would like you to weigh it too.",
  },
  {
    text: "{name} says there is no need to be kind, and is already crying.",
    options: ["Say it was good", "Say it was fine", "Say it was poor"],
    right: "It made no difference to the crying. {name} is working harder.",
    wrong: "{name} stopped crying at once. This is worse.",
  },
  {
    text: "{name} has written the rating for you, and left one word blank.",
    options: ["Write \"more\"", "Write \"same\"", "Write \"less\""],
    right: "{name} read it out as if for the first time, and is working harder.",
    wrong: "{name} has corrected it in front of you, slowly.",
  },
];

// What everyone hears when a policy is read aloud, by kind and answer.
export const POLICIES: Record<"time" | "problem" | "rating", [string, string, string]> = {
  time: [
    "\"You may all go when you like.\" There was a noise. It was the chairs.",
    "\"You may have half.\" Somebody has asked which half.",
    "\"Nobody may leave.\" Everyone looked at the door, and then at you.",
  ],
  problem: [
    "\"We will do the first thing we think of.\" They have started thinking of it.",
    "\"We will do the second thing.\" Nobody will say what the first one was.",
    "\"We will do the third thing.\" People are being careful to have three.",
  ],
  rating: [
    "\"You are all better than each other.\" There was some clapping, and then some counting.",
    "\"You are all the same.\" They have begun to dress alike.",
    "\"You are all worse than each other.\" It is quiet. Someone said thank you.",
  ],
};

export const TIME_RESULTS = [
  "{name} has left for {days} days.",
  "{name} has left for {days} days and will bring half of a gift.",
  "{name} understands. {name} has said so several times.",
];
