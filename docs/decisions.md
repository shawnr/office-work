# Decisions before we build

Status: all open. The recommendation is what gets built if nobody picks something else. **Contains the ending.**

## Needed first

### 1. How do Scripts connect?

The doc says "sort of like Factorio" and "sort of like a pipes game". Those are different games to build.

- **Pipe grid (recommended).** Place and rotate Script tiles on a small grid. Data packets visibly move through them. The d-pad moves, the crank rotates, and layout is the puzzle.
- **Script chain.** An ordered list of Scripts, where order is the puzzle. Faster to build and easier to read on the screen, with less to play with.
- **Free canvas.** Drag nodes and draw wires. Closest to Factorio, and awkward with a d-pad.

### 2. What is the player looking at when they annotate?

Everything they process should turn out to be us. Recommended: every item is a real kind of 20th century broadcast (a ballgame, a sitcom laugh track, a launch countdown, a jingle), shown so abstractly that it reads as nonsense until the reveal. The alternative is random noise, which is cheaper and makes the reveal come from nowhere.

### 3. How much does the player do at the ending?

- **Playable last act (recommended).** The expedition is one final pipeline using everything learned. The silence at the end arrives on the same review screen where the game started.
- **Cutscene.** Cheaper, and the player only watches.

### 4. How long is the game?

Recommended: 4 to 6 hours to the ending, with an actual end. Every promotion threshold and Script price depends on this number.

## Needed before the second rank

### 5. What does each promotion add?

There are seven promotions and five named responsibilities. Recommended: five big promotions each add a system, and the two "Sr." promotions deepen the one the player just got.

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

### 6. Does work continue while the game is closed?

Recommended: yes, capped at about 8 hours, with an "overnight report" on return. The clock can do it (`playdate.getSecondsSinceEpoch`). The cap keeps the story from being skipped overnight.

### 7. Can the player fail?

Recommended: no firing and no game over. Mistakes and neglected staff slow the flow down and get noted in an unsettling way.

### 8. How do we hint that everyone is an alien?

Recommended: never show a body. Let time off requests, HR policies and small talk be slightly wrong, more so at each rank.

## Can wait

- **Title.** The doc's title gives away the twist, so the shipped name, store page and launcher card should avoid "alien". "Office Work" is a placeholder taken from the repo name.
- **Art and sound.** The look of the interface, and whether the office hum is slowly made of real broadcasts.
- **Release.** Catalog, itch.io, or both.

## Technical choices already made in the scaffold

- **Lua.** Easy to change, and fast enough to start with. C is an option later if the packet simulation runs slowly on the device.
- **Small numbers.** The SDK docs say its Lua uses 32-bit numbers, so integers stop near 2.1 billion and larger decimals lose exact counts above about 16.7 million. Idle games usually grow far past that. Keep the economy under those limits.
- **Logic apart from drawing.** `source/core` never touches the SDK, so the economy can be tested and simulated on a computer.
