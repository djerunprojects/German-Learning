# Checks

Browser checks used while building the game. They drive the real game in headless Chromium with software rendering, so they test behaviour, not frame rate.

Setup: Node, `npm i playwright && npx playwright install chromium`, and the game served on port 8123:

    cd manifest-game && python3 -m http.server 8123

Then, in another terminal, from `manifest-game/tools/tests`:

| Command | Checks |
|---|---|
| `node flow.cjs` | hub, first goddess, doors, blessings, rooms: ends with `ALL OK` |
| `node controls.cjs` | touch and gamepad: ends with `ALL OK` |
| `MS=80000 node run.cjs glaive 9` | a bot plays a whole run with a boosted hero. Weapons: `glaive`, `sticks`, `vinyl`. The last line should start with `END Lord Hush is gone` |
| `node boss-music.cjs` | each boss song follows health, winning and losing. Read the output: stages 1, 2, 3, then `final hit true`; and `victory ending played false` for the loss |
| `node doors.cjs` and `node doors.cjs p` | nothing hides a door, landscape and portrait |
| `node lose.cjs` | the results screen after losing |
| `node harmony.mjs` | prints `CLASH` where a melody note fights its chord (no server needed) |

Each takes up to about 100 seconds. Run two or three at a time at most; more makes them flaky.
