// What a Director is asked to decide between. The spoiler test reads all of it.
// `result` is shown when the project is finished.

export type PerkKind = "pay" | "speed" | "clarity" | "mood" | "bonus";
export type Brief = { name: string; result: string; perk: PerkKind };

export const PROJECTS: Brief[] = [
  { name: "Find out what chairs are for", result: "They are for stopping. We have ordered nine.", perk: "mood" },
  { name: "Count the teeth", result: "There are fewer than we were told, and they do not grow back.", perk: "pay" },
  { name: "Learn if the small ones become the large ones", result: "They do. It takes most of the large one's time.", perk: "clarity" },
  { name: "Agree on a shorter word for \"them\"", result: "The word is \"them\".", perk: "speed" },
  { name: "Establish which end is the front", result: "The end with the nose. This has been added to the wall.", perk: "clarity" },
  { name: "Ask why they show their teeth when nothing is wrong", result: "It means nothing is wrong. We are as surprised as you are.", perk: "mood" },
  { name: "Practice the handshake", result: "Two people are resting. The rest of us feel closer.", perk: "mood" },
  { name: "Measure how long a \"minute\" is", result: "It depends who is waiting.", perk: "speed" },
  { name: "Decide if hats are part of the head", result: "They come off. Three of us had to leave the room.", perk: "pay" },
  { name: "Learn what the dog wants", result: "It wants what everyone has. It has asked very clearly.", perk: "clarity" },
  { name: "Write down every song about the moon", result: "We had to stop at four thousand.", perk: "pay" },
  { name: "Find the purpose of small talk", result: "Nice weather. That is the finding.", perk: "speed" },
  { name: "Check if they can hear each other chewing", result: "They can. They have agreed not to say so.", perk: "pay" },
  { name: "Repeat the birthday experiment with a smaller fire", result: "Better. Nobody blew it out in time, but better.", perk: "mood" },
  { name: "Learn why they wave at boats", result: "Because the boats are leaving. We wave now too.", perk: "bonus" },
  { name: "Test an elbow", result: "It only goes one way. We have apologized.", perk: "bonus" },
  { name: "Find out who is winning", result: "It changes. They write it down each evening and then forget.", perk: "bonus" },
  { name: "Name the feeling when the music stops", result: "There is no name. A form has been made for reporting it.", perk: "clarity" },
];

export const PERK_WORDS: Record<PerkKind, string> = {
  pay: "Every item pays more",
  speed: "Every Script runs faster",
  clarity: "Items arrive clearer",
  mood: "Everyone feels better",
  bonus: "Credits at once",
};

export const RULES = ["Soonest due", "Nearly done", "Largest first"] as const;

export type Buyer = { name: string; wants: string };
export const BUYERS: [Buyer, Buyer, Buyer] = [
  { name: "The Curious", wants: "They buy anything with a face in it, and ask for more of the same face." },
  { name: "The Worried", wants: "They buy loud items. They want to know if it is louder than last time." },
  { name: "The Lonely", wants: "They buy items where somebody waves. They have not said what they do with them." },
];

export type Tech = { id: string; name: string; does: string; cost: number };
export const TECHS: Tech[] = [
  { id: "ear", name: "A longer ear", does: "Items arrive clearer. Please do not touch it.", cost: 1 },
  { id: "walls", name: "Thinner walls", does: "Every Script runs a third faster, and everyone hears about it.", cost: 1.6 },
  { id: "broker", name: "A broker", does: "Sells to whoever is paying most. It enjoys this more than we expected.", cost: 2.4 },
  { id: "jar", name: "A better jar", does: "Work keeps for 24 hours while you are away. It used to go soft after 8.", cost: 2.4 },
  { id: "opinion", name: "A second opinion", does: "Every item pays half again as much, because two of us now agree.", cost: 4 },
  { id: "way", name: "A way to go there", does: "Nobody has said where. It needs all the others first.", cost: 10 },
];
export const TECH_UNIT = 40_000; // credits, multiplied by each `cost`
