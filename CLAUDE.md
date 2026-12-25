# Office Work

A web game in TypeScript. An idle office sim with a twist ending. Read `docs/design.md` for the game, `docs/decisions.md` for what is settled and open, and `docs/build-plan.md` for the order of work.

## Commands

- `npm install`, then `npm run dev` to play locally.
- `VITE_ENDING=1 npm run dev` plays only the ending.
- Add `?rank=9` to the address, from 1 to 12, to open a sample office at that rank. It leaves the real save alone. 12 plays the ending.
- `npm test` runs the logic tests.
- `npm run test:play` builds the game and plays it in a phone and a desktop browser. The tests are in `e2e/`, and pictures of every screen land in `screens/`. The first time on a new machine, run `npx playwright install chromium`.
- `npm run build` type checks and writes static files to `dist/`.

## Rules

- `src/core` holds game logic and never touches the DOM. `src/ui` holds drawing and input.
- Every action must work with mouse, touch and keyboard.
- Nothing the player sees before the CTO rank may mention aliens, Earth or radio. That includes the title, page metadata and link previews.
- When the save format changes, keep loading old saves.
- Review answers are accepted or refused, never right or wrong, and the game never explains the twist. See "Accepted answers" in `docs/decisions.md`.
- Questions and labels are shown to the player. `src/data/broadcasts.test.ts` checks them for words that give the twist away.
- Broadcasts must come from archive.org items we can treat as public domain. Record the source and the reason in `src/data/broadcasts.ts`.
- Colors: greens and purples. No orange, very little teal.
- Shapes come from `src/ui/shape.ts`. Nothing is square, and things come in threes and sixes.
- When a screen changes how it is played, update `e2e/player.ts` in the same pull request. Find things there by role and label. Add new review media to `src/data/broadcasts.ts` so the tests open them.
- Merge to `main` only after the `test` check passes on the pull request. It also runs on an iPhone browser, which only GitHub has.
- Pushing to `main` runs `test` again, and deploys to GitHub Pages only if it passes.
