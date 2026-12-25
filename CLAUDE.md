# Office Work

A web game in TypeScript. An idle office sim with a twist ending. Read `docs/design.md` for the game, `docs/decisions.md` for what is still open, and `docs/build-plan.md` for the order of work.

## Commands

- `npm install`, then `npm run dev` to play locally.
- `npm test` runs the logic tests.
- `npm run build` type checks and writes static files to `dist/`.

## Rules

- `src/core` holds game logic and never touches the DOM. `src/ui` holds drawing and input.
- Every action must work with mouse, touch and keyboard.
- Nothing the player sees before the CTO rank may mention aliens, Earth or radio. That includes the title, page metadata and link previews.
- When the save format changes, keep loading old saves.
