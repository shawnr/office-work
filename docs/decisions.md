# Decisions before we build

The recommendation is what gets built if nobody picks something else. **Contains the ending.**

## Decided

- **Platform: web.** Shawn, December 24, 2026. The design doc says Playdate, and that no longer applies.

## Needed first

### 1. How do Scripts connect?

The doc says "sort of like Factorio" and "sort of like a pipes game". Those are different games to build.

- **Tile grid (recommended).** Place and rotate Script tiles, and watch data packets move through them. Layout is the puzzle. Works with mouse and touch.
- **Free canvas.** Drag Scripts anywhere and draw wires between them. A mouse makes this practical. It feels more like programming, it is fiddly on a phone, and the space between Scripts stops mattering.
- **Script chain.** An ordered list where order is the puzzle. Fastest to build, with the least to play with.

### 2. Does it have to play well on a phone?

- **Computer first, usable on a phone (recommended).** The fake office computer gets room for several windows. Phones show one window at a time.
- **Computer only.** Simplest, and lets the interface get dense.
- **Phone and computer equally.** Limits the grid size and the number of things on screen.

### 3. What is the player looking at when they annotate?

Everything they process should turn out to be us. Recommended: every item is a real kind of 20th century broadcast (a ballgame, a sitcom laugh track, a launch countdown, a jingle), shown so abstractly that it reads as nonsense until the reveal. The web can also play sound, so items can be heard as well as seen. The alternative is random noise, which is cheaper and makes the reveal come from nowhere.

### 4. How much does the player do at the ending?

- **Playable last act (recommended).** The expedition is one final pipeline using everything learned. The silence at the end arrives on the same review screen where the game started.
- **Cutscene.** Cheaper, and the player only watches.

### 5. How long is the game?

Recommended: 4 to 6 hours to the ending, with an actual end. Every promotion threshold and Script price depends on this number.

## Needed before the second rank

### 6. What does each promotion add?

There are seven promotions and five named responsibilities. Recommended: some promotions add a system, and the two "Sr." promotions deepen the one the player just got.

| Rank | Adds |
| --- | --- |
| Trainee | Manual review, then first Scripts |
| Manager | People: time off, performance, problem employees |
| Sr. Manager | Scripts for people work |
| Director | Prioritizing projects |
| Sr. Director | Scripts for projects |
| VP | Analyzing markets |
| SVP | Researching new technology |
| CTO | The reveal and the expedition |

### 7. Does work continue while the game is closed?

Recommended: yes, capped at about 8 hours, with an "overnight report" on return. The cap keeps the story from being skipped overnight.

### 8. Can the player fail?

Recommended: no firing and no game over. Mistakes and neglected staff slow the flow down and get noted in an unsettling way.

### 9. How do we hint that everyone is an alien?

Recommended: never show a body. Let time off requests, HR policies and small talk be slightly wrong, more so at each rank.

## Can wait

- **Title.** The doc's title gives away the twist, so the shipped name, page title and link previews should avoid "alien". "Office Work" is a placeholder taken from the repo name.
- **Art and sound.** The look of the interface, and whether the office hum is slowly made of real broadcasts.
- **Release.** Its own site, itch.io, or both, and whether it is free. A curious player can read a web game's files and find the ending.
- **Saves.** In the browser for now. Clearing site data loses them, so a save export is worth adding before release. Accounts would need a server.

## Technical choices already made in the scaffold

- **TypeScript and Vite, no UI framework.** The build is static files that any web host can serve. A framework can be added if the office windows get complicated.
- **Logic apart from drawing.** `src/core` never touches the page, so the economy can be tested and simulated without a browser.
