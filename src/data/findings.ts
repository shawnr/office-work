// What the office believes about the ones in the items, and where it leads.
// The player's answers decide which of these get written down. Nobody at the
// office can check, so most of it is wrong, and later items ask about it as if
// it were settled. Some of it is corrected by something they see. Nothing here
// ever says what the true answer was.

import type { FollowUp } from "../core/findings";
import type { Question } from "../core/review";

// By topic and claim. A question's `finds` names one of these for each answer.
export const CLAIMS: Record<string, string> = {
  "weights.young": "They carry their young in pairs, one in each hand.",
  "weights.strong": "They lift heavy things and put them back. Nothing has been moved.",
  "weights.dropped": "They drop things often, and are very patient about it.",

  "mouths.food": "They feed each other by mouth.",
  "mouths.words": "The most private words are passed straight from mouth to mouth.",
  "mouths.checked": "They check each other's mouths. Nothing is ever found.",

  "laugh.pain": "It hurts them, and they go looking for more of it.",
  "laugh.starting": "They are hard to start, and make this sound until they catch.",
  "laugh.emptying": "They fill up with air, and it has to be let out like this.",

  "lids.lid": "Their heads have lids.",
  "lids.roof": "Each of them has a small roof, and takes it along.",
  "lids.brim": "The top of the head is black, and has an edge all the way around.",
  "lids.hair": "The lid comes off. There is only hair in there.",

  "smoke.warm": "It is very warm inside them, and the smoke has to go somewhere.",
  "smoke.burning": "Some of them are on fire. Nobody likes to mention it.",
  "smoke.thought": "When they finish a thought, it leaves as smoke.",

  "voice.inside": "Somebody very small lives in the object, and gives advice.",
  "voice.object": "They talk to the object. It is a good listener.",
  "voice.far": "They would rather talk to somebody who is not there.",

  "water.home": "They live in the water, and come out to work.",
  "water.dry": "They dry out, and have to be put back in water.",
  "water.away": "They go into the water to get away from each other.",

  "small.far": "Some of them look small. Those are further away.",
  "small.new": "The small ones are new.",
  "small.left": "The small ones were made with what was left over.",
  "small.table": "The small ones are not far away. They are small. We are sorry.",

  "sleep.practice": "Once a day they lie down and practice being dead. They are getting good at it.",
  "sleep.off": "They are switched off at night. We have not found out who does it.",
  "sleep.empty": "They run out every day, and are laid flat until they are full.",

  "hands.wrong": "When the hands have done something wrong, everybody hits theirs together.",
  "hands.cold": "The hands get cold first, and have to be hit.",
  "hands.pleased": "They show that they are pleased by hitting themselves.",

  "box.live": "Very small ones live in a box at home. In the evening they are looked at.",
  "box.kept": "The ones in the box did something. The others sit and watch them, to be sure.",
  "box.absent": "The box shows them everybody who did not come.",

  "fur.young": "The small furry ones are their young. The fur comes off later.",
  "fur.boss": "The small furry ones are in charge, and are carried everywhere.",
  "fur.friend": "The small furry ones are colleagues, and are treated the same as anybody.",

  "walk.sad": "They are very sad. It makes them slow, and then it makes them jump.",
  "walk.floor": "In some places the floor does not want them, and throws them back.",
  "walk.pretend": "They are pretending to be somewhere else.",
  "walk.light": "The sadder they are, the less they weigh. The saddest ones have to be tied down.",
};

type Options = [string, string, string];
const f = (item: string, when: string, ask: string, options: Options, accepts: number[], finds?: Question["finds"]): FollowUp =>
  ({ item, when, question: { ask, options, accepts, ...(finds && { finds }) } });

// Asked once each, when the claim is what the office believes at the time.
// An answer that disagrees with the claim is refused, even if it is true.
export const FOLLOW_UPS: FollowUp[] = [
  f("clubs", "weights.young", "Are these its young as well?", ["Yes, the long kind", "No, it is only exercising", "They belong to a friend"], [0, 2]),
  f("strong", "weights.young", "Where has this one put its young?", ["Behind the curtain", "They have grown up", "In its arms, by the look of it"], [0, 1, 2]),
  f("cuddled", "weights.young", "It has brought only one. Where is the other?", ["In the other hand, once", "It is being fair, and taking turns", "It does not like to say"], [0, 1, 2]),
  f("clubs", "weights.strong", "Has this one put anything back yet?", ["No, it is still deciding where", "Yes, twice", "It has nothing to put back"], [0, 1]),
  f("strong", "weights.strong", "What has this one been lifting?", ["Itself", "The others", "Nothing. It was born like this"], [0, 1]),
  f("lifting", "weights.strong", "It is about to lift something. Will anything be different afterward?", ["No, it will be put back", "Its back will", "Yes, that is the purpose"], [0, 1]),
  f("clubs", "weights.dropped", "It is dropping these upward. Is it improving?", ["Yes, and it knows", "No, that is worse", "It meant to do that"], [0, 1]),
  f("strong", "weights.dropped", "It has dropped everything, even its clothes. How does it feel?", ["Proud", "Lighter", "It has not noticed"], [0, 1, 2]),
  f("letgo", "weights.dropped", "This one cannot drop anything. How is it taking that?", ["It keeps trying", "It is the happiest one we have", "It could if it wanted to"], [0, 1]),

  f("embrace", "mouths.food", "Which one of these is hungry?", ["The one leaning in", "Both, but neither will say so", "Neither. They ate earlier"], [0, 1]),
  f("feeding", "mouths.food", "Why is it using a tool, and not its mouth?", ["They are not that close yet", "It has something in its mouth", "The small one asked for the tool"], [0, 1, 2]),
  f("brushes", "mouths.food", "Are they getting ready to feed each other?", ["Yes, they are setting the table", "They have just finished", "No, this is about teeth"], [0, 1]),
  f("embrace", "mouths.words", "They are very close. What is about to be passed over?", ["Bad news", "A name", "Nothing we should hear"], [0, 1, 2]),
  f("yawn", "mouths.words", "It has opened its mouth all the way. How large is the word?", ["As large as the book", "It is the longest one they have", "There is no word"], [0, 1]),
  f("scrubbing", "mouths.words", "Why does it scrub the inside of its mouth?", ["To get an old word out", "It is expecting an important one", "For its teeth"], [0, 1]),
  f("embrace", "mouths.checked", "Is it time for these two to be checked?", ["Yes, one of them is ready", "They are working up to it", "They were checked this morning"], [0, 1, 2]),
  f("scrubbing", "mouths.checked", "When will this one be checked?", ["Soon, by the look of it", "It is checking itself, which is not allowed", "There is no such check"], [0, 1]),
  f("mirror", "mouths.checked", "It is holding its own mouth open. What does it want?", ["For somebody to check it", "It has found something", "Its supper"], [0, 1]),

  f("legs", "laugh.pain", "This one has come apart, and is not even laughing. Does it hurt?", ["No, or it would be laughing", "It is being brave", "It is only a trick"], [0, 1]),
  f("legs", "laugh.starting", "This one came apart while it was starting. Was it pushed too hard?", ["Yes, by the music", "It had not warmed up", "It is only a trick"], [0, 1]),
  f("legs", "laugh.emptying", "Is there no air left in this one?", ["None. That was holding it together", "A little, in the head", "It is only a trick"], [0, 1]),
  f("hysterics", "laugh.pain", "The music is hurting this one. Why does it not leave?", ["It is waiting for the worst part", "It paid to be here", "It is not hurt at all"], [0, 1]),
  f("calling", "laugh.pain", "It is in pain, and has raised an arm. What should we do?", ["Raise ours", "Tell it something funny, to be kind", "Nothing. It is enjoying this"], [0, 1, 2]),
  f("hysterics", "laugh.starting", "This one started, and now it will not stop. Is there a lever?", ["There must be", "It has to run down by itself", "It was never started"], [0, 1]),
  f("calling", "laugh.starting", "Has this one caught?", ["Yes, it is running", "Nearly. Give it another push", "It is not that sort of thing"], [0, 1]),
  f("hysterics", "laugh.emptying", "It has been letting air out for a long time. How much is left?", ["Hardly any. Somebody should hurry", "It is taking more in between", "It never had any"], [0, 1]),
  f("silver", "laugh.emptying", "Somebody has saved the air. How many of them did this take?", ["Everyone they know", "One, on a very good day", "It is ordinary air"], [0, 1]),

  f("steering", "lids.lid", "Why have they kept their lids on in here?", ["So that nothing spills on the corners", "They do not trust each other", "It is raining indoors"], [0, 1]),
  f("boss", "lids.lid", "This one has come to work without its lid. What should we do?", ["Keep our voices down", "Try not to look in", "Give it a hat"], [0, 1]),
  f("queen", "lids.lid", "This lid is full of holes. Why?", ["Its thoughts need air", "It is only for show, and leaks", "It is not a lid"], [0, 1]),
  f("covering", "lids.lid", "This lid goes all the way around. What is it keeping in?", ["Something it must not say until it is home", "Everything. It was very full", "Air"], [0, 1]),
  f("hair", "lids.lid", "Here is one with no lid, and it is all coming out. What is it?", ["Hair. Only hair", "Thoughts, but very thin ones", "We should not have looked"], [0, 1, 2], ["lids.hair", null, null]),
  f("steering", "lids.roof", "They are already indoors. Why is each roof still on?", ["This roof belongs to the vehicle", "They have been let down before", "They have forgotten"], [0, 1, 2]),
  f("boss", "lids.roof", "This one has no roof. Has something happened at home?", ["Yes, and nobody has asked", "It is having one built", "It never needed one"], [0, 1]),
  f("queen", "lids.roof", "Would you live under this roof?", ["Not in the rain", "Yes, the view is good", "It is not a roof"], [0, 1]),
  f("covering", "lids.roof", "This one has gone further than a roof. What has it built?", ["A whole house, and it has moved in", "A room with one window", "A hat"], [0, 1]),
  f("steering", "lids.brim", "Some of these heads have no edge. Are they finished?", ["No, they are still coming to an edge", "It wore off", "The edge is a hat"], [0, 1]),
  f("boss", "lids.brim", "The top half of this head is missing. Does it know?", ["Yes, that is why it holds the paper", "Nobody has dared to tell it", "Nothing is missing"], [0, 1]),
  f("tangled", "lids.brim", "It is holding on to the top of its head. Is it loose?", ["It is about to come away", "It is checking", "That part is not the head"], [0, 1]),

  f("smokes", "smoke.warm", "These are small, and nobody is near them. Who are they keeping warm?", ["Each other", "They are about to be put inside somebody", "They are not lit"], [0, 1]),
  f("leaving", "smoke.warm", "How warm must it be inside this one?", ["Too warm to sit down", "It has eaten something", "It is quite cool"], [0, 1]),
  f("drinking", "smoke.warm", "Is it putting itself out?", ["A little at a time", "Yes, before school", "It is only thirsty"], [0, 1]),
  f("candles", "smoke.burning", "This food is burning too. Should somebody mention it?", ["Not in front of the food", "Yes, they do seem to be mentioning it", "It is not burning"], [0, 1]),
  f("leaving", "smoke.burning", "This one is burning very badly, at the feet. Has it been told?", ["It must know by now", "They are all standing well back, so yes", "It is not on fire"], [0, 1]),
  f("sparks", "smoke.burning", "Did this one keep it to itself for too long?", ["Yes, for years", "Everyone came to see it stop", "There was nobody in there"], [0, 1]),
  f("leaving", "smoke.thought", "What did this one think of, to make so much smoke?", ["Somewhere else", "It worked out what it weighs", "It was not thinking"], [0, 1]),
  f("thinking", "smoke.thought", "No smoke is coming out. Has it finished a thought yet?", ["Not one, all day", "It is keeping them in", "It has no thoughts"], [0, 1]),
  f("candles", "smoke.thought", "The food has had several small thoughts. What about?", ["How long it has left", "The one with the knife", "Food cannot think"], [0, 1]),

  f("finger", "voice.inside", "What is the finger doing to the one inside?", ["Waking it", "It has asked to be turned", "Feeding it"], [0, 1, 2]),
  f("caller", "voice.inside", "It has put the object down hard. Is the one inside all right?", ["It is used to this", "It is lying down for a moment", "Nobody is in there"], [0, 1]),
  f("dialing", "voice.inside", "There are ten small doors. Which one does it live behind?", ["It moves, to be safe", "All of them. There are ten", "Behind the one with the finger in it"], [0, 1, 2]),
  f("finger", "voice.object", "Why does it put a finger in the object?", ["To get its attention", "They have known each other a long time", "To make a hole"], [0, 1]),
  f("caller", "voice.object", "It has put the object down and turned away. Have they argued?", ["Yes, and the object was right", "They need a little time", "It cannot argue"], [0, 1]),
  f("dialing", "voice.object", "Does the object enjoy this?", ["It makes a pleased sound", "It has never complained", "It has no feelings"], [0, 1]),
  f("caller", "voice.far", "Somebody far away has just been put down. Did they feel it?", ["Yes, all at once", "They were expecting it", "They are not in there"], [0, 1]),
  f("embrace", "voice.far", "These two are in the same place. How do they manage?", ["Badly, but they are trying", "They pretend that one of them is away", "They find it easy"], [0, 1]),
  f("remote", "voice.far", "Has this one found a way to be with somebody and also not?", ["Yes, and it is delighted", "Nearly. They can still be seen", "It is alone"], [0, 1]),

  f("railway", "water.home", "This one is on dry land and still very young. How long can it stay out?", ["Until supper", "It has a bowl it can sit in", "As long as it likes"], [0, 1]),
  f("ladder", "water.home", "Is this one going home?", ["Yes, and it has dressed for it", "It is only visiting its mother", "No, it lives on the ship"], [0, 1]),
  f("sinking", "water.home", "Is this one on its way home from work?", ["Yes, by the short way", "It is home. That is the car", "It is having an accident"], [0, 1]),
  f("wave", "water.home", "Why is this one standing on its own roof?", ["To see who is at the door", "It has locked itself out", "That is not a roof"], [0, 1]),
  f("bowl", "water.dry", "Is it drinking the water, or getting in?", ["Getting in, face first", "Drinking, until there is room", "It is soup"], [0, 1]),
  f("ladder", "water.dry", "How dry must this one be?", ["Nobody has seen one so dry", "It is wrapped up so that no more gets out", "It is not dry"], [0, 1]),
  f("sinking", "water.dry", "It has brought the car. Was the car dry too?", ["Yes, it was squeaking", "It did not like to leave it in the sun", "The car is only passing"], [0, 1]),
  f("ladder", "water.away", "It has put on a metal head to go down there. How badly did the day go?", ["We should not ask", "There was a meeting", "It went well"], [0, 1]),
  f("sinking", "water.away", "This one did not even stop to leave the car. What did they say to it?", ["Something about its driving", "It was the last thing they said", "They asked it to stay, and it could not hear"], [0, 1, 2]),
  f("wave", "water.away", "Is this far enough away from the others?", ["Not quite. We can still see it", "Yes, look how it stands", "It would like some company"], [0, 1]),

  f("feeding", "small.far", "This one is very far away. How does the spoon reach?", ["The spoon gets smaller as it goes", "It takes most of the day", "They are next to each other"], [0, 1]),
  f("railway", "small.far", "The vehicle on the floor looks smaller still. How far off is it?", ["Two days, at least", "Too far for anybody to be waving", "It is on the rug"], [0, 1]),
  f("supper", "small.far", "The small ones are at the same table as the large ones. How is that possible?", ["It is a very long table", "They are not far away. They are only small", "Somebody has moved the table"], [0, 1, 2], [null, "small.table", null]),
  f("greeting", "small.table", "We know about the small ones now. What would be kind?", ["To bend down, as this one does", "To say nothing about it", "To stand further away, so it is fair"], [0, 1, 2]),
  f("feeding", "small.new", "This one is newer than the rest. Has it been told what it is?", ["Not while it is eating", "It has been told, and did not take it well", "It knows"], [0, 1]),
  f("copies", "small.new", "These are all new, and all the same. Who ordered so many?", ["Somebody who was not sure", "They came as a set", "They are quite old"], [0, 1]),
  f("four", "small.new", "How new are these?", ["They still have the paper on", "They have not been given a background yet", "They are fully grown"], [0, 1]),
  f("feeding", "small.left", "There was hardly anything left when they made this one. Should we say so?", ["No, and please do not stare", "It is being topped up now", "It is the usual amount"], [0, 1]),
  f("copies", "small.left", "Look how many were made with what was left. What does that tell you?", ["The first ones were very large", "Somebody hates waste", "Nothing was left over"], [0, 1]),
  f("four", "small.left", "Were these made with what was left of one?", ["Yes, and they have divided the clothes", "Each of them got a different part of the dance", "No, they are all whole"], [0, 1]),

  f("bones", "sleep.practice", "Have these two practiced too much?", ["Yes, somebody should have stopped them", "No, this is what it is all for", "They are only pictures"], [0, 1]),
  f("yawn", "sleep.practice", "It is nearly time for practice. Is it nervous?", ["Its mouth has come open, so yes", "It has done this every day of its life", "It is only bored"], [0, 1]),
  f("tuckedin", "sleep.practice", "This one is made of wood. Does it need to practice?", ["It is very good already", "It likes to be included", "It is asleep"], [0, 1]),
  f("lying", "sleep.practice", "This one is practicing outdoors. How is it?", ["The best we have seen", "It has overdone the stillness", "It needs help"], [0, 1]),
  f("yawn", "sleep.off", "Is this one being switched off now?", ["Yes, from the top down", "It is holding on until the end of the page", "It is only tired"], [0, 1]),
  f("lying", "sleep.off", "Somebody has left this one off, in the open. Who is responsible?", ["Whoever was last to leave", "It switched itself off, which they are not meant to do", "It is hurt"], [0, 1]),
  f("bedside", "sleep.off", "This one has been switched on, and is not pleased. Was it done too quickly?", ["Yes, they should be warmed first", "The front came on before the back", "It has a bad back"], [0, 1]),
  f("yawn", "sleep.empty", "How much is left in this one?", ["Enough for two more pages", "It is looking for some in the book", "It is full"], [0, 1]),
  f("lying", "sleep.empty", "How long until this one is full?", ["Some time. It was let go all the way down", "It is not filling. Try turning it over", "It is not empty"], [0, 1]),
  f("bedside", "sleep.empty", "It has been flat all night. Is it full?", ["To the shoulders", "It leaked", "It has a bad back"], [0, 1]),

  f("greeting", "hands.wrong", "Each has taken hold of the other's hand. What has the hand done?", ["Nothing yet. They are making sure", "They have agreed not to talk about it", "They are saying hello"], [0, 1]),
  f("arms", "hands.wrong", "What are they doing with the arms?", ["Keeping the hands as far away as possible", "Showing us which one did it", "Giving directions"], [0, 1]),
  f("glove", "hands.wrong", "Why is this hand being covered up?", ["Everyone would hit it", "It is being let go under another name", "To keep it clean"], [0, 1]),
  f("greeting", "hands.cold", "It has given its hand to the other one to hold. Was that one warmer?", ["Yes, it has fur", "No, but it was kind to offer", "They are only being polite"], [0, 1]),
  f("table", "hands.cold", "It is cold enough here for a great many papers. Where are the hands?", ["Under the table, being hit", "Under the papers", "They are pointing at something"], [0, 1]),
  f("glove", "hands.cold", "They have found another way to keep the hand warm. Will it catch on?", ["No, it makes no sound", "It will if the others see it", "It is not for the cold"], [0, 1]),
  f("confetti", "hands.pleased", "They are very pleased. Why are they not hitting themselves?", ["They have run out, and are throwing paper", "They are hitting too fast to see", "They are not pleased"], [0, 1]),
  f("greeting", "hands.pleased", "It is using somebody else's hand. Does that mean more?", ["Twice as much", "Yes, but you have to ask first", "It means hello"], [0, 1]),
  f("camel", "hands.pleased", "This one's back hurts. Who is it so pleased with?", ["The box, a little too much", "Itself, from behind", "It is not pleased"], [0, 1]),

  f("remote", "box.live", "It is pointing something at the small ones. What does it do to them?", ["Frightens them into the next act", "Tells them they may sit down", "It changes the picture"], [0, 1]),
  f("cold", "box.live", "This box is larger, and has doors. Who lives in it?", ["Somebody who likes the cold", "The ones who were too tall for the other box", "Only food"], [0, 1]),
  f("four", "box.live", "These have got out of the box. What did they do first?", ["This, from the look of it", "They looked for their clothes", "They are pictures"], [0, 1]),
  f("remote", "box.kept", "What happens when it presses the button?", ["One of them is let off", "They are given another year", "It changes the picture"], [0, 1]),
  f("cold", "box.kept", "This box has doors, so nobody can see in. What did that one do?", ["Something with milk", "Nobody will say. We asked", "It is only food"], [0, 1]),
  f("party", "box.kept", "They have decorated the box. Is somebody getting out?", ["Yes, today", "No, it is an anniversary", "It is only for parties"], [0, 1]),
  f("remote", "box.absent", "It is changing who did not come. Is it still hurt?", ["Yes, look how fast it presses", "It is choosing whom to miss", "It is being entertained"], [0, 1]),
  f("cold", "box.absent", "The doors on this one are shut. Who is it not showing?", ["The one they never mention", "Everybody came, for once", "It is not that kind of box"], [0, 1]),
  f("party", "box.absent", "They have dressed the box for a party. Did anybody come?", ["Nobody. The box is ready to show them", "Not yet, and it has been ready since morning", "Yes, everyone"], [0, 1]),

  f("holding", "fur.young", "Its young has been given something to hold. When does the fur come off?", ["When it can say what the object is for", "It is coming off now, around the face", "It does not come off"], [0, 1]),
  f("profile", "fur.young", "This one is fully grown and has kept the face. Is that allowed?", ["If it wears the hat", "It was asked to stop", "It is wearing something over its face"], [0, 1]),
  f("cuddled", "fur.young", "Can you see any likeness?", ["Around the ears", "Only from the side", "They are not related"], [0, 1]),
  f("hair", "fur.young", "This one is grown, and there is still fur on top. Why?", ["It was not finished", "They keep some, to remember", "That is something else"], [0, 1]),
  f("greeting", "fur.boss", "What is the large one asking it for?", ["More time", "To be let go early on Friday", "Nothing. It is saying hello"], [0, 1]),
  f("holding", "fur.boss", "It has been shown a small one of something very large. What has it decided?", ["To go ahead", "To send somebody else", "It cannot decide things"], [0, 1]),
  f("profile", "fur.boss", "This one has been promoted. Can you tell?", ["It has the face now", "It is only acting, until Monday", "It is wearing something over its face"], [0, 1]),
  f("dismay", "fur.boss", "It was in charge until this morning. What happened?", ["The numbers came in", "They have asked for the face back", "It never was in charge"], [0, 1]),
  f("greeting", "fur.friend", "They have worked together for a long time. What did it get at the end?", ["A handshake, like anybody", "Fruit, and it was glad", "It was not working"], [0, 1]),
  f("holding", "fur.friend", "It has been handed the project. Does it have what it needs?", ["Everything except the reasons", "It has asked for a chair", "It should not be given projects"], [0, 1]),
  f("profile", "fur.friend", "How do you tell this one from the others at work?", ["By the hat", "We do not. It would be rude", "By the fur"], [0, 1]),

  f("covering", "walk.sad", "What has made this one so sad?", ["How far it is from the others", "It dressed for snow, and there was none", "It is not sad"], [0, 1]),
  f("nuts", "walk.sad", "Are the nuts helping?", ["A little", "It has offered you one, so yes", "It was never sad"], [0, 1]),
  f("wall", "walk.sad", "This one has turned right over. Can anything be done?", ["Turn over too, so that it is not alone", "It has to come down by itself", "It is not sad"], [0, 1]),
  f("letgo", "walk.sad", "The ball does not fall either. Is it sad as well?", ["Yes. When they are sad they weigh nothing", "It caught it from the others", "It is only a ball"], [0, 1], ["walk.light", null, null]),
  f("bagged", "walk.light", "Why is this one tied into a bag?", ["So that it does not drift off in the night", "It got some bad news", "It is only in bed"], [0, 1]),
  f("spread", "walk.light", "It is dressed in something very heavy. Why?", ["It has a long day ahead of it", "It would like to stay for once", "For the cold"], [0, 1]),
  f("cow", "walk.light", "This one has all four feet on the ground. What does that tell you?", ["It is doing very well", "It hides it", "Nothing"], [0, 1]),
  f("wave", "walk.floor", "The water has not let this one in either. How does it feel?", ["It has stopped expecting to be let in", "It has brought its own floor", "It could go in if it liked"], [0, 1]),
  f("wall", "walk.floor", "The floor threw this one, and the ceiling kept it. Should it be told?", ["It is happy there", "Yes, but from underneath", "Nothing was thrown"], [0, 1]),
  f("letgo", "walk.floor", "The floor does not want the ball either. What did the ball do?", ["Nothing. It was with the wrong one", "It has been here before", "A ball cannot be unwanted"], [0, 1]),
  f("covering", "walk.pretend", "What is this one pretending?", ["That it has somewhere to be", "That it is a lamp", "It is not pretending"], [0, 1]),
  f("wall", "walk.pretend", "This one is pretending to be a ceiling. Is it any good?", ["It is let down by the face", "We walked under it twice", "It is not pretending"], [0, 1]),
  f("letgo", "walk.pretend", "Is the ball pretending as well?", ["Yes, and it is better at it", "The ball believes it", "No, only the one with the shirt"], [0, 1, 2]),
];

