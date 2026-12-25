# Office Work

A web game in TypeScript. An idle office sim with a twist ending. Read `docs/design.md` for the game, `docs/decisions.md` for what is settled and open, and `docs/build-plan.md` for the order of work.

## Commands

- `npm install`, then `npm run dev` to play locally.
- `VITE_ENDING=1 npm run dev` plays only the ending.
- `npm test` runs the logic tests.
- `npm run build` type checks and writes static files to `dist/`.

## Rules

- `src/core` holds game logic and never touches the DOM. `src/ui` holds drawing and input.
- Every action must work with mouse, touch and keyboard.
- Nothing the player sees before the CTO rank may mention aliens, Earth or radio. That includes the title, page metadata and link previews.
- When the save format changes, keep loading old saves.
- Questions and labels are shown to the player. `src/data/broadcasts.test.ts` checks them for words that give the twist away.
- Broadcasts must come from archive.org items we can treat as public domain. Record the source and the reason in `src/data/broadcasts.ts`.
- Colors: greens and purples. No orange, very little teal.
- Shapes come from `src/ui/shape.ts`. Nothing is square, and things come in threes and sixes.
- Pushing to `main` deploys to GitHub Pages.
