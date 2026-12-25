# Office Work

A Playdate game in Lua. An idle office sim with a twist ending. Read `docs/design.md` for the game, `docs/decisions.md` for what is still open, and `docs/build-plan.md` for the order of work.

## Commands

- `make test` runs the tests with desktop Lua 5.4. No SDK needed.
- `make build` compiles with `pdc`. `make run` also opens the Simulator (macOS).
- The SDK is expected at `~/Developer/PlaydateSDK`. Set `PLAYDATE_SDK_PATH` to change it.

## Rules

- `source/core` holds game logic and never calls `playdate.*`. `source/scenes` holds drawing and input.
- Files are loaded with `import`, not `require`. Modules are globals.
- Playdate Lua uses 32-bit numbers. Keep counts under 16 million, or use integers under 2.1 billion.
- Every action must work without the crank, since it can be docked.
- Nothing the player sees before the CTO rank may mention aliens, Earth or radio. That includes the title, `pdxinfo` and launcher art.
- The tests use a stand-in for the SDK, so they do not catch wrong SDK calls. Check scene changes in the Simulator.
