# World 4-04

A hidden exploration game for HermRetro’s missing pages. The game owns its art, map, simulation, saves, visual editor integration and tests. [Hermatic Engine](https://github.com/HermRetro/hermatic-engine) provides the runtime, shared editor tools, desktop player and web exporter.

## Development

Develop on macOS or Linux with Node.js 22.18 or newer and npm. See [agent tools](AGENT-TOOLS.md) for the opt-in MCP adapter. [Where things are](docs/code.md) maps the code, and [the lands](docs/lands.md) explains how to build places from squares.

```sh
npm ci
npx playwright-core install chromium --only-shell
npm test
npm run dev
```

Open [the game](http://localhost:5174/404.html) or [the editor](http://localhost:5174/editor/). To run the browser checks and tools in another installed browser, set `BROWSER=firefox` or `BROWSER=webkit`, as in `BROWSER=firefox node --test tests/page/browser.test.mjs`.

The verified engine package in `vendor/` keeps ordinary builds independent of private GitHub access. To test an upgrade locally, run `npm run pin-engine` with the GitHub CLI signed in. It takes the latest stable engine release. Test and commit the archive and both package files together.

## Desktop and browser builds

The default browser game draws the making of the world while the first scenes download behind it. As you move, it downloads nearby lands, districts, alternate paths, interiors and voyage regions. The native player and offline editions carry the whole world locally. All editions share movement, interactions and progression. Saves stay on the device and in the application or browser profile where you played.

Each build replaces `dist/`. Copy out the edition you want to keep before building another.

- `npm run build:native` compiles the desktop player and packages World 4-04. Install stable Rust and a C compiler first. On Linux install pkg-config and the ALSA and udev development headers. On macOS install the Xcode Command Line Tools. The first build downloads V8, which runs the scripts, as a finished library of about 40 MB and needs Python 3 or curl for it. On Linux run `dist/world-404` with `game.hpk` beside it. On macOS open the unsigned app bundle. The game runs locally without a browser or development server.
- `npm run test:native` builds the desktop edition and replays a circuit of all twelve voyage regions using the exported game. It checks the return route, a restored signal, a completed boat trial, the map and the surface memory budget. The replay leaves player saves alone.
- `npm run build:portable` produces a single `dist/404.html` for offline play. Browser storage for local files varies, so use a hosted build or desktop app for longer adventures.
- `npm run build:pwa` adds installable offline play when hosted over HTTPS or localhost. Open the game online first so its service worker can cache the files. `npm run build:webview` produces relative assets for an app shell that serves modules from a local origin.
- `npm run build:wasm` uses the Rust traversal code for browser rides. Install the target with `rustup target add wasm32-unknown-unknown`. The default web build has matching JavaScript physics.
- `npm run check:web -- portable` opens the edition that lies in `dist/` the way a player gets it, walks a little way and opens the map. Name the edition that was built: `web`, `wasm`, `portable`, `pwa` (which it opens once more without a network) or `webview`.

## Web export

Run `npm run export:web` to build the game or `npm test` to build and verify it. The exporter writes `404.html`, fingerprinted files in `assets/world-404/` and a checksum manifest under `dist/`. It excludes development tools and source maps. The manifest records the game commit for a clean working tree. Uncommitted builds work locally but cannot be installed on the website.

Deploy the complete export together. Serve the missing-page entry at any depth and keep the assets at their exported root paths. Retain the previous fingerprinted assets during updates if possible so open tabs can finish their journeys. If a download fails, retry with E or the action button. A second failure offers a reload from the last save.

Run `npm run measure:web` against the finished export for startup bytes, gzip estimates and Chromium frame timings. Use `npm run measure:web -- dist .hermatic/measure previous-opening.png` to save the report and check the opening against a reference captured with the same browser and display settings.

Develop and target pull requests on `main`. Pushes run checks only. With the GitHub CLI signed in, `npm run release` previews the next stable tag. Tags start at `0.0.1` and increment the highest `0.0.x` patch. The source package uses `0.0.0` for development. Only override the tag when requested with `--version 1.0.0`.

Run `npm run release -- --prepare` to adopt the latest stable engine. Preparation verifies the GitHub asset digest and package metadata, runs tests and pushes a candidate commit to `main` if the pin changed. Wait for the Linux and macOS checks. An initial stable engine release is required.

When explicitly approved, run `npm run release -- --publish`. It also prepares a changed engine and stops for checks in that case. Run the same command again once green. The only uploaded assets are `world-404-web.tar.gz` (the hosted browser game) and `manifest.json` (versions, commits and SHA-256 checksums). Desktop and offline builds remain available locally. The [website](https://github.com/HermRetro/hermretro-site) takes the latest stable game at its own release preparation. Publishing this game never deploys the website.

Game history was extracted from HermRetro/hermatic-engine at `ae5aee2ef6cd22b294f6998369a6b223a22f2cad`.

## World 4-04

Open `/404.html` or a missing path to play. Travel left into the pines or right toward the Observatory. Follow the rope bridge into the woods or visit the cabin behind you. Eight side routes connect the central trail to the canopy, caves, submerged wharf and sky gardens. A spring-fed waterfall, a tunnel and a forest cave link distant areas.

Walk with A and D or the on-screen arrows. Hold Space for higher jumps, use S to descend and W to climb. Follow vines into the canopy, ride the counterweighted lifts at the tower and railway, or take the steps at either end of each underground trail. E activates the current action, including entering the cabin, ringing bells and restoring the Observatory. On touchscreens the arrows are on the left, with a ladder button for Up wherever it is of use, and Down, Jump and E on the right. E says what it does here. Off the old road all of them stay in their places, and E is pale while nothing answers it; at an old door or device E takes the place of Down. Hold Down to sit. A finger may slide from Down to an arrow to crawl, to Jump to drop through boards, or to E to lay something down, and from a held E to Jump. In Lantern Hollow, hold S to dive and Space to swim up. M opens the map, Esc pauses and R returns to the last camp. The on-screen buttons support simultaneous touches.

Sixteen mechanisms and discoveries are spread across the mainland and side trails. Cut reeds, bind a skiff and launch it from the little pier. Follow the water in the ruins to bring the lotus terraces back to life. These changes save immediately, while campfires still bank mainland finds.

Board at the jetty by the little pier, east of the opening, to explore twelve more regions. Each has a constellation, a source of salvage and a landmark to restore. The routes can be completed without talking to anyone.

Collect any three cartridges and restore the Observatory to finish. Restore all twelve signals as well to see the star ending, in either order. For 100%, also find all 100 coins, five cartridges, 14 campfires, both bells, the mainland mechanisms, rooms and hidden discoveries. Switching tabs pauses the game.

Campfires and voyage milestones save the whole adventure, including mainland discoveries. Every visit starts at Sunset Lake. Use the voyage sign to return to your most recent expedition region. Browser and desktop saves are separate. Leaving before another save loses only discoveries made since that save. During a visit, R returns to the last checkpoint without saving. Confirming New game clears the save. If browser storage is unavailable, checkpoints still work for the current visit.

Older saves retain collected items and earned constellations. Legacy signals without a constellation return their materials. Retired deliveries and errands no longer count, so the exploration percentage can change.

Vite builds `404.html` as the game entry point. The dev and preview servers return it with status 404 for missing page requests. The page includes a static landscape and home link if JavaScript is unavailable.

### The voyage

From Sunset Lake, walk right along the shore to the teal sign by the little pier. Press E or tap **Voyage**. The first crossing starts at the Forgotten Coast. The signs at the two ends of each region lead around a loop. The teal sign returns to Sunset Lake.

Find the local material, earn the constellation and repair the signal to change the landscape and open an outward shortcut. Rest at a sheltered stop to switch between morning and night. The last signal guides Pip home.

There are twelve optional constellations. Eight use three puzzle stations each. The others involve hauling nets at buoys, whistling at railway signals and catching fireflies on the swing and glider. Steer with A and D, use S to brake or dive, and press E to dismount at a bank. Jump to release the swing, hold jump for lift on the glider, or swim up from the seabed. M shows signals and stars. R returns to the mainland checkpoint.

Entering a region, gathering, restoring signals, operating puzzles, collecting ride markers and resting save progress. The browser and desktop share the hand-painted routes, artwork, mechanics and score in `src/frontier/`.

### Living world

The clock starts at 17:30 when play begins. A day takes 30 minutes of active play. A map, pause or hidden tab stops the simulation. The moon and sun button jumps to 23:30 or sunset, then time continues. Weather fronts move east, turning to snow at altitude. The current time, forecast and animal positions are local to this visit.

Seven optional entrances respond to the time, weather or a celestial event. Entering one keeps it open even after conditions change. Climb to its upper floor to awaken a shrine. The map marks discovered entrances with a star, which brightens when the shrine is awake. These discoveries use the same save points and contribute to 100% exploration.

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
- Place scenery on a nearby path. Wildlife and campfires use the main trail. Coins and campfires snap to discovery points. Play from here starts on the selected path. Start sets a temporary marker for Play. Each playtest runs the game with a private in-memory save.
- Use Ctrl/Cmd Z to undo, Ctrl/Cmd Shift Z to redo, Delete to remove a selected prop, G for grid, H for geometry and P to play. A browser draft survives reloads on the same origin. Import validates a JSON copy before replacing the draft.

On localhost, Save validates and replaces only `src/trails/design.json`. If the file has changed elsewhere, export the draft before reloading. On a network address, Save copy downloads the map. Import that file into the localhost editor and save, or run `npm run apply-world -- /path/to/design.json` from this repository. Review the diff, play the edited routes and run `npm test` before committing. The editor never pushes changes.

### Expanding the hidden game

Keep World 4-04 on the missing-page response. The homepage and sitemap omit it. The build needs no separate game route.

- Edit a region in `src/trails/regions/`. Register new regions west to east in `index.js`. Each profile row spans 440 world pixels with four elevation samples. Column `i` is centered at `110 * i + 55`. Regions must join without gaps. The original lake has a hand-drawn floor curve in `sunset-lake.js`.
- Give each side trail a permanent lowercase ID, a display name, two unused main-trail columns (`from`, `to`), a signed `rise` and one elevation offset per interior column. Negative rises lead up. The optional `style` can reuse an existing trail's artwork, such as `pine-crown`. A pair of `stops` sets the discovery points along each vertical route. Regional definitions can set `access` for each end to `tunnel`, `lift`, `vine`, `rope` or `ladder`. Use `tunnel` for steps cut down to an underground trail. The coin of the old climb then waits beside the lower arch. Keep `ladder` for places where a real one would stand. Passage destinations use a trail ID and a world column. Leave the trail out to bore through a hill to another main column, and set `mouths` to choose the art at each end.
- Preserve existing main-trail column numbers, trail IDs and point order. Save keys use main columns, offsets from the start of a side trail, and shaft side and stop numbers. Runtime array indices may change. The original save order is frozen in `src/game/legacy.js`. Loading is read-only until the next save point.
- `src/trails/build-atlas.js` checks links, geometry and collectibles. Hermatic’s `core/stream` module indexes locations by strip and caches nearby scenery. Keep rendering in world coordinates so returning to a trail lines up with its neighbors.
- For stacked paths, see `src/trails/regions/lantern-hollow.js`. Define slopes, boxes, water and connections in world coordinates. Give each persistent discovery a permanent ID. Rebuild latched mechanisms from those IDs when loading a campfire save. Motion restarts on each visit.
- The shared physics in Hermatic Engine runs at 120 steps per second. `src/lands/kit/body.js` queries nearby terrain and actors. `src/trails/hollow/stone.js` paints static scenery into 256 × 192 cells as the camera approaches, and `src/trails/hollow/life.js` draws the moving parts each frame.

Run `node --test "tests/trails/*.test.mjs"` for map editing checks, then `npm test` for the full game suite. The atlas tests include a temporary trail that never ships in the game.
