# Decisions

**Contains the ending.** Shawn made these calls on December 24, 2026.

## Decided

- **Platform: web**, deployed on GitHub Pages. The design doc says Playdate, and that no longer applies. No crank.
- **Scripts link with pick whips.** Drag a line from one Script to another, as in After Effects. Different links give different results, speed and efficiency.
- **Several ranks sit between Trainee and Manager.** We use Associate, Analyst, Sr. Analyst and Team Lead.
- **All broadcast data comes from public domain items on archive.org**, shown as close to the real thing as possible. Every item's source and rights are in `src/data/broadcasts.ts`.
- **The ending is played.** The expedition is one final pipeline, and the silence arrives on the screen where the game started.
- **4 to 6 hours, with a real ending.**
- **The look is distinctive.** Players take it for a futuristic game interface and learn at the end that it is an alien one. No orange, very little teal. Greens and purples are good.
- **Each promotion adds a system or deepens one.** Table below.
- **Work continues while the game is closed**, up to 8 hours, with a report on return.
- **Reviewing by hand always pays.** Each accepted answer also earns five seconds of what the board makes, so it still matters at SVP.
- **No firing and no game over.** Mistakes slow things down and get noted.
- **Never show a body.** Time off requests, HR policies and small talk are slightly wrong, more so at each rank.

| Rank | Adds |
| --- | --- |
| Trainee | Reviewing by hand |
| Associate | First Scripts: Intake, Steady, Label, File |
| Analyst | Skim, Check |
| Sr. Analyst | Split, Fold |
| Team Lead | Enlarge |
| Manager | People: time off, performance, problem employees |
| Sr. Manager | Scripts for people work |
| Director | Prioritizing projects |
| Sr. Director | Scripts for projects |
| VP | Analyzing markets |
| SVP | Researching new technology |
| CTO | The reveal and the expedition |

## People, from Manager up

These are Claude's calls on December 25, 2026, and Shawn can change any of them.

- **A person is a closed pod with their mark on it.** The petals open when they are away. That way we never show a body.
- **People sit with Scripts and speed them up.** Skill, mood and a favorite Script decide how much. A seat only pays off at the Script that is holding up the board, so the game says what each seat changed.
- **They ask for three things**: time off, help with a problem, and a rating. Every request has three answers. At most three wait at once.
- **Ratings use real figures.** The player compares numbers, and a fair rating raises skill.
- **Time off costs work now and restores mood.** A game day is 10 seconds.
- **A neglected team slows down and never leaves.** Mood does not change while the game is closed.
- **Three people arrive with the promotion.** Three more can be hired.

## How the twist works with real footage

Players see real people from the start, so the footage can't be the secret. They assume they are a person doing data annotation. The secret is who is doing the looking. The questions ("Which one is pulling?", "Is this the body or a covering?") read as badly written office prompts until the reveal, when they read as sincere.

## How the interface hints at its makers

- Everything has three lobes, and every question has three answers.
- The writing has three arms with six possible marks each. It is a working base six number system, and it runs under the credits counter all game. Nothing in the game points this out.
- Queues hold six. Levels go to six. The tuning ring has 36 ticks.
- Nothing is square. A dialog grows a skin around its contents (`src/ui/modal.ts`), and buttons swell like seeds. The one solid purple button on a screen is the way forward.
- Text arrives as office signs and settles into letters (`src/ui/reveal.ts`). It is plain text again within two seconds, for screen readers.

## Sr. Manager through SVP

Claude's calls on December 25, 2026, and Shawn can change any of them.

1. **Sr. Manager** writes policies. A policy gives one kind of request the same answer every time, however wrong it is.
2. **Director** orders projects. The first three share every filed item as three, two and one parts of six. A finished one improves the office for good, and a late one goes in a drawer.
3. **Sr. Director** hires a planner, who sorts projects by one of three rules.
4. **VP** picks one of three buyers. Their prices drift, and a buyer who is sold to for long pays less.
5. **SVP** buys six technologies. The last one, "A way to go there", needs the other five and leads to CTO.

## Colleagues

Anyone who is waiting, a visitor included, can be found on the People page as well as at the bottom of the screen.

Dorrit, Halm and Bevin stop by the desk from Associate up. They are in `src/data/talk.ts`, in order, about one every two minutes while a rank has any left. They wait at the bottom of the screen, never leave, and remember some answers. Talking to them pays nothing. Some visits are played: a narrow corridor, a lift, a badge to read, a handshake, applause and a group photo. They are in `src/ui/acts.ts`. Every way they can go has its own result, and none of them can be lost.

## Sound

- On an iPhone the game plays even when the silent switch is on, as a video would. Safari mutes Web Audio otherwise. "Sound off" gives the phone back to other apps, and leaving the page stops it.
- Films and pictures have no sound of their own, so they hiss while the ring turns. Items chime when they are clear and when they are filed.

## The review items

Claude's calls on December 25, 2026, after Shawn asked for more kinds of media and for old ones to come first.

1. **Order.** Items arrive by the year they were made, as if they had been traveling. `src/core/arrivals.ts` sets the latest year for each rank: 1905 for a Trainee, 1955 for a Manager, everything by SVP. The newest arrivals are shown first, and nothing repeats until all of it has been seen.
2. **Kinds.** Film, photographs and speech as before, plus records (which play slow until tuned), code (tones and gaps, from a real 1942 Morse course) and printed pages (which arrive line by line, and lean until tuned).
3. **Answers.** Words, a spot on the picture, one of three pictures, or a count in the company's own numbers.
4. **Repeats.** An item that comes back asks its next question.
5. **Tone.** The questions are sincere. They come from somebody who has never had a body like ours and is trying to be polite. No jokes that wink.

## Accepted answers, and what the office knows

Shawn's call on December 25, 2026. The details are Claude's.

1. **Answers are accepted or refused. None is right or wrong.** The office takes whatever somebody who has never met a person could believe from the picture. A refused answer pays nothing and is noted. Most questions take one or two of the three.
2. **Some answers go on file.** There are 13 subjects, such as why they walk like that on the moon. Every answer to those is accepted, and becomes something the office knows.
3. **Later items ask about it as if it were settled.** "They are sad" leads to "What has made this one so sad?" An answer that disagrees with the file is refused, even when it is true. Old items sometimes come back early to ask.
4. **A few beliefs get corrected** by something in a later item, and the correction can be just as wrong. The game never says what the true answer was.
5. **"We know" on the Review screen** lists what is on file, with corrected lines crossed out.

The beliefs and their questions are in `src/data/findings.ts`. A new one needs a question that starts it and at least two later items that build on it.

## The ending, rough version

Claude's calls on December 25, 2026, and Shawn can change any of them. The words are in `src/data/ending.ts`.

**It never explains itself.** Shawn's call on December 25, 2026. It should dawn on players that they are the aliens. The writing, the numbers and the bodies are there to be noticed, nobody is told about them, and it is fine if some players miss some of it.

1. **Reveal.** Three familiar items come back. A colleague is packing to go and see them, and has been practicing a wave. The last question is which arm to use: the left, the right or the middle.
2. **Colors.** The interface changes to its own dark colors, and nobody mentions it.
3. **Expedition.** The last board uses the same Scripts, and the item is a ship. Folding makes it faster and less certain, Enlarge takes six people. Three of the player's own people go.
4. **Crossing.** Back at the first screen, signals arrive year by year. Then an old civil defense film repeats on every channel, and then there is nothing to tune to.
5. **Arrival.** Real footage from Operation Cue, a 1955 US government film of a town built for a bomb test. Two of the questions are ones the player has answered before. What the three do there depends on what the office believes, so a player who said that they lie down to practice being dead will see it again.
6. **Last choice.** Keep filing, send the signals back, or stop listening. None is scored. The credits list every real recording, folded away.

It opens when a player turns on the last technology as SVP. The ending is a separate download, so the office's own code says nothing about it. Afterward the player returns to the same office in its new colors. The footage and the source are public, as with the rest of the repo.

## Still open

- **Title.** "Office Work" is a placeholder. The real one should avoid "alien".
- **Release.** GitHub Pages only, or itch.io too. The published files can be read by anyone, so a curious player can find the ending.
- **Save export.** Clearing site data loses a save.
