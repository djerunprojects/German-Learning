# Yanki: Rise from the Hush

An original 3D action roguelike for the browser. The Hush has swallowed every sound in the city. You are Yanki, the one echo that got away. Climb from a drowned cistern, through a lantern bazaar, to a rooftop stage, with blessings from six goddesses.

Unofficial fan-made game. Not affiliated with or endorsed by manifest. The goddesses are stylised, fictional characters named after the members; their powers and lines are invented. The portraits are hand-coded illustrations inspired by the members' real hair and styling.

## Run it

It uses ES modules, so serve the folder over HTTP:

    python3 -m http.server 8000

Then open http://localhost:8000/manifest-game/ (from the repository root). There is no build step.

To put it on the web, use any static host. With GitHub Pages: Settings, Pages, Deploy from a branch, pick the branch and `/ (root)`. The game is then at https://djerunprojects.github.io/German-Learning/manifest-game/

## Performance

The default Auto quality lowers the 3D resolution when frames run long and raises it again when there is room. Settings has Fast and Sharp modes and an FPS counter. Models, shaders and textures are prepared behind the loading screen; enemies are recycled between rooms.

## Controls

| Action | Keyboard and mouse | Gamepad |
|---|---|---|
| Move | WASD or arrows | Left stick |
| Attack | Left click or J (hold to combo) | X |
| Special | Right click or K | Y |
| Dash | Space | A |
| Echo Bomb | Q or L | RB |
| Encore | R | LB |
| Interact | E | B |

Touch controls appear on phones and tablets.

## Photos

Open **Photos** on the title screen to add your own picture of each member. It is shown unedited in an animated frame wherever she appears. Photos are kept in the browser (IndexedDB) and are never uploaded.

## Code

- `js/data.js`: goddesses, blessings, weapons, upgrades, worlds, dialogue
- `js/game.js`: combat, status effects, chambers, run flow, save
- `js/actors.js`: hero, enemy, boss and goddess models, and enemy behaviour
- `js/rig.js`: toon material, ink outlines, bones, poses, cloth ribbons
- `js/post.js`: bloom, tone mapping and colour grade in one short chain
- `js/world.js`: renderer, resolution scaling, room generation, camera
- `js/fx.js`: particles, bullets, slashes, telegraphs, damage numbers
- `js/portraits.js`: animated portraits (layers in `art/`, painted by `tools/paint-portraits.js`) and the photo store
- `js/audio.js`: generative music and synthesised effects
- `js/ui.js`, `js/input.js`, `js/main.js`: screens, controls, loop

`vendor/` holds three.js r170 (MIT, see `vendor/THREE-LICENSE`).
