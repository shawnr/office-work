// Colleagues who stop by the player's desk, in order. Each waits for a rank.
// A line can be three lines, picked by the answer to an earlier talk (`recall`).
// The spoiler test reads all of it.

export type Talk = {
  id: string;
  rank: number;
  who: string;
  says: string | { recall: string; lines: [string, string, string] };
  // Always three. For an act these are the three ways it can go.
  replies: [reply: string, result: string][];
  act?: Act;
  start?: string; // the button that begins an act
};

// Things to do with a colleague, played in `src/ui/acts.ts`.
export type Act = "corridor" | "lift" | "name" | "shake" | "clap" | "photo";

export const TALKS: Talk[] = [
  {
    id: "hello", rank: 1, who: "Dorrit",
    says: "Hello. I am Dorrit. I sit behind you. I have been there for a while.",
    replies: [
      ["Hello, Dorrit", "Dorrit nods, and goes back to sitting behind you."],
      ["Turn around", "Dorrit would rather you did not."],
      ["Say nothing", "Dorrit says nothing too. It goes on for some time."],
    ],
  },
  {
    id: "card", rank: 1, who: "Halm",
    says: "We are all signing a card for somebody. Please write something warm.",
    replies: [
      ["Congratulations", "It was a card for a loss. Yours is the only cheerful one."],
      ["I am so sorry", "It was a card for a promotion. It was for you."],
      ["Sign your name twice", "Halm says that is how everyone did it."],
    ],
  },
  {
    id: "corridor", rank: 1, who: "Dorrit", act: "corridor", start: "Keep walking",
    says: "Dorrit is coming down the corridor. It is a narrow corridor. You have both been seen.",
    replies: [
      ["changed sides", "Dorrit turns around and walks in front of you, all the way back, so that it can end."],
      ["tried everything", "You passed in the end. You touched. Neither of you will report it."],
      ["held still", "Dorrit is still there. You have agreed to use the corridor on different days."],
    ],
  },
  {
    id: "weekend", rank: 2, who: "Bevin",
    says: "Good morning. Did you have a weekend?",
    replies: [
      ["Yes", "Bevin asks where you put it."],
      ["No", "Bevin says there will be others."],
      ["Did you?", "Bevin was not ready for that, and has to sit down."],
    ],
  },
  {
    id: "lift", rank: 2, who: "Halm", act: "lift", start: "Get in",
    says: "You and Halm are getting into the lift. It is six floors. Halm has already said hello to you today.",
    replies: [
      ["said nothing", "\"This was nice,\" says Halm, to the floor."],
      ["said well", "\"Well,\" says Halm. You both hold on to the rail until it is over."],
      ["said weather", "There is no weather in the lift. Halm looks up to check."],
    ],
  },
  {
    id: "again", rank: 2, who: "Dorrit",
    says: {
      recall: "hello",
      lines: [
        "You said hello to me once. I have been working on what to say back.",
        "You turned around that day. I have told nobody.",
        "I enjoyed our silence. Would you like to do it again?",
      ],
    },
    replies: [
      ["That was nice", "Dorrit writes this down. The pen is very loud."],
      ["I am working", "Dorrit will stand here until you finish."],
      ["Thank you, Dorrit", "\"You too,\" says Dorrit, and looks upset about it all afternoon."],
    ],
  },
  {
    id: "hands", rank: 3, who: "Halm",
    says: "I am told that friends hold hands for a moment and then stop. I would like to practice.",
    replies: [
      ["Shake it", "It goes on too long. You both know. Nobody stops."],
      ["Offer an elbow", "Halm holds your elbow and thanks you for your trust."],
      ["Wave", "Halm waves back, from very close."],
    ],
  },
  {
    id: "name", rank: 3, who: "Bevin", act: "name", start: "Look at the badge",
    says: "Somebody has greeted you by your full name. They are waiting for you to do the same. There is a badge.",
    replies: [
      ["right", "Bevin is so moved that Bevin has to leave the room."],
      ["wrong", "\"Yes,\" says Bevin, after a while. Bevin will answer to that now."],
      ["gave up", "\"It is Bevin,\" says Bevin. \"We shared a tent.\""],
    ],
  },
  {
    id: "tall", rank: 3, who: "Bevin",
    says: "How tall would you say I am? Please be kind.",
    replies: [
      ["Tall", "Bevin is taller the next time you look."],
      ["Average", "Bevin goes away, and comes back average."],
      ["I had not noticed", "Bevin says that was the idea."],
    ],
  },
  {
    id: "chair", rank: 4, who: "Dorrit",
    says: "I had a dream that you were my chair.",
    replies: [
      ["Was I comfortable?", "Dorrit says you squeaked, but only at the end."],
      ["Please stop", "Dorrit does not choose the dreams, but will pass it on."],
      ["I had it too", "Dorrit is quiet. Then: \"Which chair was I?\""],
    ],
  },
  {
    id: "cake", rank: 4, who: "Halm",
    says: "It is somebody's birthday. We set fire to a cake and sang at them. Now they are crying.",
    replies: [
      ["Sing again", "It is louder this time. They have agreed to have no more birthdays."],
      ["Cry with them", "Six of you are crying. It is the best one so far."],
      ["Eat the fire", "You should not have done that. Everyone clapped."],
    ],
  },
  {
    id: "shake", rank: 4, who: "Halm", act: "shake", start: "Take the hand",
    says: "Halm has been practicing, and is holding out a hand. It is warm and there is a lot of it.",
    replies: [
      ["let go early", "You let go first. Halm is still shaking, but alone."],
      ["just right", "It was the right length. Halm asks if you could do it again, but you both know you could not."],
      ["held on", "You have been relieved by the next shift. Halm says it was the longest anyone has stayed."],
    ],
  },
  {
    id: "look", rank: 5, who: "Bevin",
    says: "You are important now. Should I still look at you when you speak?",
    replies: [
      ["Yes", "Bevin does not look away again."],
      ["Look near me", "Bevin looks at your left ear. It is worse."],
      ["Only on Mondays", "Bevin asks how to tell."],
    ],
  },
  {
    id: "mothers", rank: 5, who: "Dorrit",
    says: "My mothers would like to meet you. I told them you were shorter.",
    replies: [
      ["I would be honored", "Dorrit will bring a smaller chair."],
      ["I can bend", "Dorrit cries a little. It is the good kind."],
      ["Tell them the truth", "They have asked if there is a different one of you."],
    ],
  },
  {
    id: "clap", rank: 5, who: "Bevin", act: "clap", start: "Join in",
    says: "Somebody has finished speaking, and everyone is clapping. Nobody has said how it ends.",
    replies: [
      ["stopped first", "You stopped first. Everyone saw. The speaker has started again from the beginning."],
      ["stopped among them", "You stopped in the middle, where nobody could be blamed. Bevin gives you a small nod."],
      ["stopped last", "You were the last. The speaker has thanked you by name and would like to see you after."],
    ],
  },
  {
    id: "joke", rank: 6, who: "Halm",
    says: "I told a joke at lunch and nobody laughed. It goes: there was a door.",
    replies: [
      ["Laugh", "Halm laughs too. You have to keep going until Halm stops."],
      ["Ask what happens next", "\"It was closed,\" says Halm, who is shaking."],
      ["Explain doors", "Halm takes notes. One of the drawings is of you."],
    ],
  },
  {
    id: "half", rank: 6, who: "Bevin",
    says: {
      recall: "weekend",
      lines: [
        "You told me you had a weekend. I have thought about it every day. Could we look at it together?",
        "You told me you had no weekend. I have brought you half of mine.",
        "You asked if I had a weekend. I have had three now, and I would like you to take one.",
      ],
    },
    replies: [
      ["Put it on the desk", "There is something on your desk. It is Sunday, and it is damp."],
      ["You keep it, Bevin", "Bevin will keep it. Bevin has a drawer for these."],
      ["Not in front of everyone", "You both walk to the corridor and do it there. It takes a minute."],
    ],
  },
  {
    id: "photo", rank: 6, who: "Dorrit", act: "photo", start: "Pick up the camera",
    says: "We are having a picture made of all of us. Everybody has to be open at the same time. It has never happened.",
    replies: [
      ["all open", "All six are open. Dorrit has asked for it to be larger than the wall."],
      ["some closed", "It is a good one of the others. Someone has been asked to stand behind the plant next time."],
      ["mostly closed", "It is mostly the insides of people. It has been sent to everyone."],
    ],
  },
  {
    id: "outside", rank: 7, who: "Dorrit",
    says: "I saw you outside of work. I did not know what to do, so I lay down.",
    replies: [
      ["I saw you too", "Dorrit asks if it looked natural. You say that it did."],
      ["You could have waved", "Dorrit thought of that. All of the arms were under Dorrit."],
      ["That was not me", "Dorrit is relieved. Then Dorrit is not."],
    ],
  },
  {
    id: "howareyou", rank: 7, who: "Halm",
    says: "In the items they say \"How are you?\" and then they do not wait. Is it a threat?",
    replies: [
      ["It is a greeting", "Halm says it to eleven people before lunch, and runs from each of them."],
      ["Just say \"fine\"", "Halm asks what to do if one is not fine. Nobody knows."],
      ["Yes", "Halm knew it."],
    ],
  },
  {
    id: "laugh", rank: 8, who: "Bevin",
    says: "I have been copying the way they laugh in the items. Tell me when it is right.",
    replies: [
      ["That is right", "Bevin leaves it on for the rest of the day."],
      ["Fewer teeth", "Bevin removes some. You look at the floor."],
      ["Use the eyes too", "Please do not ask Bevin to do that again."],
    ],
  },
  {
    id: "liftagain", rank: 8, who: "Halm", act: "lift", start: "Get in",
    says: "It is Halm, and it is the lift. You are more important than Halm now, and there is the same amount of room.",
    replies: [
      ["said nothing", "Halm got out one floor early, and you heard Halm running up the stairs."],
      ["said well", "\"Well, well,\" says Halm, who has been practicing since last time."],
      ["said weather", "Halm has brought a picture of some weather. You look at it together."],
    ],
  },
  {
    id: "handsagain", rank: 8, who: "Halm",
    says: {
      recall: "hands",
      lines: [
        "You shook my hand once. I have not used it since.",
        "You gave me your elbow once. I would like you to have mine.",
        "You waved at me once, from very close. I am ready to do it from far away.",
      ],
    },
    replies: [
      ["I remember", "Halm is glad. Halm had wondered if it was only Halm."],
      ["Now is good", "You do it in front of everyone. A meeting has been called about it."],
      ["That was so long ago", "It was. Halm has the date on a small card."],
    ],
  },
  {
    id: "wages", rank: 9, who: "Dorrit",
    says: "I know what you earn. I was not looking. It is on the wall in very large numbers.",
    replies: [
      ["How did it feel?", "\"Small,\" says Dorrit. \"But the numbers are nice.\""],
      ["Offer to share", "Dorrit takes six credits, and puts five back."],
      ["Cover the wall", "The wall is covered. It is still counting. You can both hear it."],
    ],
  },
  {
    id: "letter", rank: 9, who: "Halm",
    says: "The buyers have written to thank you. The letter is only breathing.",
    replies: [
      ["Write back", "You breathe into an envelope. It takes four tries."],
      ["Frame it", "It is by the door. It is warm there now."],
      ["Play it again", "It is faster the second time."],
    ],
  },
  {
    id: "shakeagain", rank: 9, who: "Bevin", act: "shake", start: "Take the hand",
    says: "Bevin has seen what you and Halm did with your hands, and has washed.",
    replies: [
      ["let go early", "\"I see,\" says Bevin, and puts the hand away."],
      ["just right", "Bevin counts it, and it comes out even. Bevin has told everyone the number."],
      ["held on", "Bevin has fallen asleep standing up. It would be rude to move."],
    ],
  },
  {
    id: "tired", rank: 10, who: "Bevin",
    says: "The people in the new items look tired. Do you think we did that?",
    replies: [
      ["No", "Bevin nods for a long time."],
      ["Perhaps", "Bevin turns the screen to face the wall, very gently."],
      ["They always did", "Bevin checks. You are right. Bevin had hoped you were not."],
    ],
  },
  {
    id: "goodbye", rank: 10, who: "Dorrit",
    says: {
      recall: "hello",
      lines: [
        "You said hello to me on the first day. Nobody else had. I am leaving now.",
        "You turned around on the first day. Nobody else had. I am leaving now.",
        "You said nothing on the first day. It was the right thing. I am leaving now.",
      ],
    },
    replies: [
      ["Where will you go?", "\"Somewhere with a view,\" says Dorrit. Nobody sits behind you now."],
      ["Goodbye, Dorrit", "Dorrit shakes your hand for exactly the right amount of time."],
      ["Turn around", "There is nobody there. There is a chair, and it is warm."],
    ],
  },
  // After the ending. The office is quieter.
  {
    id: "window", rank: 11, who: "Halm",
    says: "Six of us stand at the window now, in turns. Nobody has said what we are looking for.",
    replies: [
      ["I will take a turn", "Halm has kept a place for you. It is warm."],
      ["Is there anything?", "\"No,\" says Halm. \"But it is very clear tonight.\""],
      ["Come away from there", "Halm comes away. After a while Halm goes back."],
    ],
  },
  {
    id: "fine", rank: 11, who: "Bevin",
    says: "I still say \"How are you?\" to the screen in the mornings. I wait, now.",
    replies: [
      ["What does it say?", "\"Nothing,\" says Bevin. \"I tell it that I am fine too.\""],
      ["May I try?", "You say it together. You both wait. It is not awkward at all."],
      ["You can stop", "Bevin nods, and says it more quietly."],
    ],
  },
  {
    id: "postcard", rank: 11, who: "Dorrit",
    says: "A card has come from Dorrit. It says: I sat down. It is a good view. There is a chair behind me, for you.",
    replies: [
      ["Pin it up", "It is on the wall, between the teeth and the hats."],
      ["Write back", "You write \"You too.\" You are upset about it all afternoon."],
      ["Look behind you", "Your chair is still there. So is the one behind it."],
    ],
  },
];

// What the visitor does while they wait. They never leave.
export const WAITING = [
  "{who} is standing by your desk.",
  "{who} is still standing by your desk.",
  "{who} has started to lean.",
  "{who} is breathing with you.",
];
