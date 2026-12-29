# World 4-04

A hidden exploration game for HermRetro’s missing pages. The game owns its art, map, simulation, saves, visual editor integration and tests. [Hermatic Engine](https://github.com/HermRetro/hermatic-engine) provides the runtime, shared editor tools, desktop player and web exporter.

## Design standards

Read the [standing rules](MEMORY.md) and [design guide](docs/design-philosophy.md) before changing what a player sees or does. They cover visual hierarchy, exploration, puzzle feedback, tools and how to review a change in play. [Agent instructions](AGENTS.md) apply to both implementation and review.

## Development

Develop on macOS or Linux with Node.js 22.18 or newer and npm. See [agent tools](AGENT-TOOLS.md) for the opt-in MCP adapter. [Where things are](docs/code.md) maps the code, and [the lands](docs/lands.md) explains how to build places from squares.

```sh
npm ci
npx playwright-core install chromium --only-shell
npm test
npm run dev
```

Open [the game on desktop](http://localhost:5174/404.html). The [development editor](http://localhost:5174/editor/) still opens the earlier road. To run the browser checks and tools in another installed browser, set `BROWSER=firefox` or `BROWSER=webkit`, as in `BROWSER=firefox node --test tests/page/browser.test.mjs`.

The verified engine package in `vendor/` keeps ordinary builds independent of private GitHub access. To test an upgrade locally, run `npm run pin-engine` with the GitHub CLI signed in. It takes the latest stable engine release. Test and commit the archive and both package files together.

## Desktop and browser builds

The desktop browser, native player and portable edition share the same exploration game. The browser loads the world during the opening. Phones and tablets stay on the ordinary missing page. Saves stay in the application or browser profile where you played. The earlier campfire save is kept separately.

Each build replaces `dist/`. Copy out the edition you want to keep before building another.

- `npm run build:native` compiles the desktop player and packages World 4-04. Install stable Rust and a C compiler first. On Linux install pkg-config and the ALSA and udev development headers. On macOS install the Xcode Command Line Tools. The first build downloads V8, which runs the scripts, as a finished library of about 40 MB and needs Python 3 or curl for it. On Linux run `dist/world-404` with `game.hpk` beside it. On macOS open the unsigned app bundle. The game runs locally without a browser or development server.
- `npm run test:native` builds the desktop edition and replays a short round trip. After building, run `node tools/check-native.mjs --world` for the full circuit, including climbs, return trips, the map and the surface memory budget. Both replays leave player saves alone.
- `npm run build:portable` produces a single `dist/404.html` for offline play. Browser storage for local files varies, so use a hosted build or desktop app for longer adventures.
- `npm run build:pwa` adds installable offline play when hosted over HTTPS or localhost. Open the game online first so its service worker can cache the files. `npm run build:webview` produces relative assets for an app shell that serves modules from a local origin.
- `npm run build:wasm` exercises the WebAssembly export. Install the target with `rustup target add wasm32-unknown-unknown`. Exploration uses the same movement code in all editions.
- `npm run check:web -- portable` opens the edition that lies in `dist/` the way a player gets it, walks a little way and opens the map. Name the edition that was built: `web`, `wasm`, `portable`, `pwa` (which it opens once more without a network) or `webview`.

## Web export

Run `npm run export:web` to build the game or `npm test` to build and verify it. The exporter writes `404.html`, fingerprinted files in `assets/world-404/` and a checksum manifest under `dist/`. It excludes development tools and source maps. The manifest records the game commit for a clean working tree. Uncommitted builds work locally but cannot be installed on the website.

Vite builds `404.html` as the game's entry point. The dev and preview servers return it with status 404 for missing page requests. Without scripts the page shows a still landscape and a link home.

Deploy the complete export together. Serve the missing-page entry at any depth and keep the assets at their exported root paths. Retain the previous fingerprinted assets during updates if possible so open tabs can finish their journeys.

### Checks and playtesting

GitHub runs short room and movement tests, game rules, saves and tooling once on Linux. Linux and macOS both type-check and build the web game, exercise the UI and rendering, and verify the portable, PWA, WebView, WebAssembly and native packages. Package checks inspect the finished files, entry points and checksums. The Rust cache holds only the pinned engine's player, licenses and WebAssembly module.

Full-land walks, browser journeys and input replays stay local. `npm test` builds the game and runs the complete test suite. For one group, list the choices with `node tools/test-part.mjs`, then run one such as `node tools/test-part.mjs walks-1`. The `pages` group requires a finished build and Chromium. Use `npm run test:native` for the desktop replay or `npm run check:web -- portable` after building that edition.

In a file that mixes short checks with a long journey, register the journey with `playtest` from `tests/helpers/playtest.mjs` and keep the short checks under `test`. The CI runner alone skips those playtests. Put dedicated browser journeys in the list in `tools/ci.mjs`. The coverage test in `tests/tools/ci.test.mjs` tracks every file that stays entirely local.

GitHub assigns the longest files first using measured times from each platform and `tools/test-weights.json` for a cold start. Changed browser tests get priority. Every push to `main` runs all automatic checks. A same-repository pull request that changes only existing page styles, browser helpers or browser tests can reuse passing room results when all other Git inputs match. Missing results, new or removed files, changed game inputs and forks require a full run. The UI and export checks always run.

Run `npm run measure:web` against the finished export for startup bytes, gzip estimates and Chromium frame timings. Use `npm run measure:web -- dist .hermatic/measure previous-opening.png` to save the report and check the opening against a reference captured with the same browser and display settings.

Develop and target pull requests on `main`. Pushes run checks only. With the GitHub CLI signed in, `npm run release` previews the next stable tag. Tags start at `0.0.1` and increment the highest `0.0.x` patch. The source package uses `0.0.0` for development. Only override the tag when requested with `--version 1.0.0`.

Run `npm run release -- --prepare` to adopt the latest stable engine. Preparation verifies the GitHub asset digest and package metadata, runs tests and pushes a candidate commit to `main` if the pin changed. Wait for the Linux and macOS checks. An initial stable engine release is required.

When explicitly approved, run `npm run release -- --publish`. It also prepares a changed engine and stops for checks in that case. Run the same command again once green. Before it uploads, it builds the export once more and opens it in Chromium. The only uploaded assets are `world-404-web.tar.gz` (the hosted browser game) and `manifest.json` (versions, commits and SHA-256 checksums). Desktop and offline builds remain available locally. The [website](https://github.com/HermRetro/hermretro-site) takes the latest stable game at its own release preparation. Publishing this game never deploys the website.

Game history was extracted from HermRetro/hermatic-engine at `ae5aee2ef6cd22b294f6998369a6b223a22f2cad`.

## Playing on desktop

Open `/404.html` or a missing path. The main roads are open from the start. Watch for wildlife, sounds and gaps in the scenery. Optional discoveries can change the paths available on a return visit.

| Key | Action |
| --- | --- |
| A / D or left / right | Walk, steer in the air, or brake and accelerate on a cable. |
| Space | Jump. Hold for height and steer onto a ledge or sloping path. You can jump off a cable. |
| W / S or up / down | Hold Up in a jump to catch a rope or the lip of a ledge. Tap Down to drop or descend through an opening. Hold Down to dive. |
| E | Talk, enter a building, take an object, or board a crossing. Press again to let go of a cable. |
| W + Space | Spring from a flexible surface. Press Space while swinging to release. |
| 1 / 2 / 3 | Ring the Pocket Bell, shine the Glass Prism or hold the Paper Kite in an updraft once found. |
| M | Open or close the map. Use the arrows to look around. |
| N | Switch between sunset and moonlight. |
| R | Return to the last safe landing. |
| Escape | Pause or resume. Starting over requires confirmation. |

The game saves at landings and when you leave the page. If you leave during a ride, you resume at the departure platform. The browser follows your reduced motion setting and skips the long travel animations when it is on.

## Earlier game and editor

The following notes apply to the earlier road retained for editing, tools and regression tests. The editor uses a separate development entry. Its puzzles and journal are outside the exploration build.

<details>
<summary>Earlier controls, systems and editing notes</summary>

Open `/404.html` or a missing path to play. A small visitor stands at Sunset Lake, and the world goes on in every direction from there: along the old road to the west and to the east, up into the trees and the sky, and down under the ground. Nineteen lands lie around the road, each with its own colours, sounds, people, machines and puzzles. Nothing says where to go. Whatever looks as if it could be entered, pulled, carried or sat on probably can be.

There is no fighting, and nobody can lose. Water, thorns and the dark only put her back a few steps. No puzzle can be spoiled for good. Some places open only with a tool or with something from another land, so it is worth coming back.

| key                    | what it does                                                               |
| ---------------------- | -------------------------------------------------------------------------- |
| A and D, or the arrows | walk                                                                       |
| Space                  | jump, higher when held                                                     |
| W or up                | climb, go in                                                               |
| S or down              | sit; with a direction crawl, with Space drop through boards, in water dive |
| E                      | whatever its button says: take, talk, read, pull, ride                     |
| R                      | back to the last camp                                                      |
| M                      | the journal, map, field notes and what she has found                       |
| Esc                    | pause                                                                      |

Touchscreens show buttons for the same keys: the arrows on the left, Down, Jump and E on the right, and a ladder button for Up wherever it is of use. Several can be held at once, and a finger may slide from Down to an arrow, to Jump or to E.

What she finds in the lands is saved within a second. On the old road and its side trails a campfire saves her discoveries. Every visit begins at Sunset Lake. Saves stay in the browser or the desktop application and are not shared between them. Older saves keep everything they hold. Start over asks first and then clears the save. Where the browser allows no storage the game still works until the tab is closed. Another tab in front pauses it.

### Field notes

Press M and choose **Field notes**. Each page starts with the place, time and weather. Sketch with a finger or mouse, or hold Space and move with the arrows. On the desktop player choose **Sketch** and press Enter when the drawing is done. You can write an observation and attach a page you have found.

**Pin note** saves the page immediately. Use **Move pin** to mark another spot. To link two notes, choose **Thread**, turn to the other note and choose **Tie thread**. Follow the same steps to cut it. In the browser you can also tap a pin on the map to open its note.

The percentage in the journal covers the old trail and the voyage. You can keep exploring after restoring the Observatory.

The first picture needs only a small part of the game. Each land, each region of the voyage and the larger parts of the old road are downloads of their own and arrive before she gets there.

### The voyage

From Sunset Lake, walk right along the shore to the teal sign by the little pier and press E. Twelve more regions lie in a loop beyond the water, and the teal sign in each of them leads home. The browser and the desktop share their routes, artwork, mechanics and score in `src/frontier/`.

### Living world

The clock starts at 17:30 when play begins, and a day takes 30 minutes of active play. The journal, a pause or a hidden tab stops it. The moon and sun button jumps to 23:30 or to sunset, and time goes on from there. Weather fronts move east, and high up their rain is snow. Some entrances wait for an hour, for a weather or for something in the sky.

The fixed-step loop updates nearby wildlife at 30 Hz and distant habitats at 1 Hz. `src/nature/` owns the clock, forecast sampling, habitats, sky, weather and optional rooms. Use `forecastAt` for location-specific conditions so a door, its artwork and the weather use the same front. Run `node --test "tests/nature/*.test.mjs"` to exercise the cycles and play through each optional route.

### Rendering World 4-04

The landscape and interiors use Canvas pixel art. The character keeps a separate 104 × 104 sprite layer. `src/lighting/` draws lights, mist, reflections and particles on the game’s pixel grid. WebGL2 draws one batch per visible space. Canvas handles the editor map, devices without WebGL2 and graphics context loss. Inspect the `data-renderer` attribute of `#game` in the browser to see which renderer is active.

Call `emit` while painting a visible, active fixture. The light follows the current camera translation. Add a reflective surface in `water.js` using its left edge, right edge, waterline, depth and opacity in local pixels. Keep animated particles in world coordinates and use the scene clock so they pause with gameplay. The batch holds 12,288 primitives and culls offscreen work. Run `npm test` to check both renderers, locked rooms, water masks, reduced motion and the editor playtest.

### Visual world editor

Open Living world in the inspector to preview a time, weather or event on the map and in Play. Preview choices stay out of the saved document. Regional cycle sets a preferred front for every second weather interval and an extra daily event for the selected zone. Auto restores the natural schedule. Use Place to add wildlife habitats on the main trail. Nocturnal animals, frogs and butterflies appear under their preferred conditions.

Run `npm run dev` and open `/editor/` on the Vite development server. Only the checked-in map is part of the game build. The editor, playtest frame and save endpoint are development tools.

- Pick a location, a trail or a spot on the overview. Drag empty space to pan, use the wheel or zoom buttons to scale, and toggle the grid, geometry or moonlight. On narrow screens, the two panel buttons open Locations and Inspector.
- Drag a round terrain point to reshape a slope. Square points follow the hand-painted shore, bridge joins or fixed puzzle floors. Select an object, vine or machine to adjust its position. Terrain mode also outlines the cavern collision boxes.
- Choose Trail, set Above or Below and select two unused main path points. The inspector edits the new trail’s name, rise and artwork. Passage links a main point to an interior point of a side trail. Select either endpoint to jump to the other end. Deleting an added trail removes its dependent objects and passages in the same undo step.
- Place scenery on a nearby path. Wildlife and campfires use the main trail. Campfires snap to discovery points. Play from here starts on the selected path. Start sets a temporary marker for Play. Each playtest runs the game with a private in-memory save.
- Use Ctrl/Cmd Z to undo, Ctrl/Cmd Shift Z to redo, Delete to remove a selected prop, G for grid, H for geometry and P to play. A browser draft survives reloads on the same origin. Import validates a JSON copy before replacing the draft.

On localhost, Save validates and replaces only `src/trails/design.json`. If the file has changed elsewhere, export the draft before reloading. On a network address, Save copy downloads the map. Import that file into the localhost editor and save, or run `npm run apply-world -- /path/to/design.json` from this repository. Review the diff, play the edited routes and run `npm test` before committing. The editor never pushes changes.

### Expanding the hidden game

Keep World 4-04 on the missing-page response. The homepage and sitemap omit it. The build needs no separate game route.

- Edit a region in `src/trails/regions/`. Register new regions west to east in `index.js`. Each profile row spans 440 world pixels with four elevation samples. Column `i` is centered at `110 * i + 55`. Regions must join without gaps. The original lake has a hand-drawn floor curve in `sunset-lake.js`.
- Give each side trail a permanent lowercase ID, a display name, two unused main-trail columns (`from`, `to`), a signed `rise` and one elevation offset per interior column. Negative rises lead up. The optional `style` can reuse an existing trail's artwork, such as `pine-crown`. A pair of `stops` sets the discovery points along each vertical route. Regional definitions can set `access` for each end to `tunnel`, `lift`, `vine`, `rope` or `ladder`. Use `tunnel` for steps cut down to an underground trail. Keep `ladder` for places where a real one would stand. Passage destinations use a trail ID and a world column. Leave the trail out to bore through a hill to another main column, and set `mouths` to choose the art at each end.
- Preserve existing main-trail column numbers, trail IDs and point order. Save keys use main columns, offsets from the start of a side trail, and shaft side and stop numbers. Runtime array indices may change. The original save order is frozen in `src/game/legacy.js`. Loading is read-only until the next save point.
- `src/trails/build-atlas.js` checks links, geometry and collectibles. Hermatic’s `core/stream` module indexes locations by strip and caches nearby scenery. Keep rendering in world coordinates so returning to a trail lines up with its neighbors.
- For stacked paths, see `src/trails/regions/lantern-hollow.js`. Define slopes, boxes, water and connections in world coordinates. Give each persistent discovery a permanent ID. Rebuild latched mechanisms from those IDs when loading a campfire save. Motion restarts on each visit.
- The shared physics in Hermatic Engine runs at 120 steps per second. `src/lands/kit/body.js` queries nearby terrain and actors. `src/trails/hollow/stone.js` paints static scenery into 256 × 192 cells as the camera approaches, and `src/trails/hollow/life.js` draws the moving parts each frame.

Run `node --test "tests/trails/*.test.mjs"` for map editing checks, then `npm test` for the full game suite. The atlas tests include a temporary trail that never ships in the game.

</details>
