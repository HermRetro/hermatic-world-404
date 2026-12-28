# World 4-04 agent tools

This optional MCP adapter works directly with the World 4-04 editor map in `src/trails/design.json`.
It runs only when explicitly selected. Load adapters only from trusted checkouts because the
host runs their JavaScript locally.

Use Node 24 or later. Install dependencies with `npm ci` in both sibling checkouts, run
`npm run build` in the engine checkout, then start this stdio server from the game checkout
with an adapter-capable Hermatic Engine.

```sh
node ../hermatic-engine/tools/cli/main.mjs mcp --project . --adapter ./tools/agent.mjs --read-only
```

The adapter path is relative to the selected project. Capture and the browser tests need
Chromium. Install it from this checkout with `npx --no-install playwright-core install chromium --only-shell`
or use the existing `CHROMIUM_PATH` setting.

## Compact session

From the engine checkout, start `npm run --silent agent -- --library ../Hermatic --name world-404 --session` once. Send just the JSON lines you need. Choose unused image filenames.

```jsonl
{"op":"look","input":{"mode":"scan"},"out":"areas.png"}
{"op":"look","input":{"at":"waterworks/4,2"},"out":"room.png"}
{"op":"run","input":{"check":{"at":"waterworks/4,2","steps":"right 40"}}}
```

Use `look` for the Atlas arguments below. Add `since` with the returned stamp to skip unchanged pictures. Use `edit` for a patch, review the preview, then send `{"op":"edit","input":{"save":"CODE"}}` once in the same session. Use `find bridge` for game-specific tools.

## Send a playtest

From the engine checkout, `npm run library -- studio world-404 --at walk/sunset-lake` returns a local browser link. Send the URL to the player. On a checkout without the walking map, target `spawn` or a room ID. The walking map loads first. Use the Atlas menu for the old road, interiors and voyages. Play from here, stop with Escape to explore that spot, pan and zoom, or press F during play to mark an issue. Playtests leave the journal and authored spawn alone. The walking map uses local checkpoints for rewind. Rewinding the older road replays the inputs from the start of the test and can be slower on long runs.

## Inspect with Atlas

With an Atlas-capable engine, start with `atlas`. Add `"name":"world-404"` to every library call. Omit the name on the single-project host above.

| Task                                       | Arguments                                                      |
| ------------------------------------------ | -------------------------------------------------------------- |
| Map the world                              | `{}`                                                           |
| See one sample per area                    | `{"mode":"scan"}`                                              |
| See the Waterworks sheet                   | `{"at":"waterworks"}`                                          |
| Jump to a room or a numbered cell          | `{"at":"Pump House"}` or `{"at":"v7173840/15"}`                |
| Find objects by name or kind               | `{"at":"pump","mode":"find"}`                                  |
| Read coordinates, placement and nearby IDs | `{"at":"waterworks/pump","mode":"info"}`                       |
| Jump to the screen containing a point      | `{"x":2163,"y":1768}`                                          |
| Center the camera exactly outdoors         | `{"mode":"center","x":2163,"y":1768}`                          |
| Compare a few places                       | `{"at":["Rabbit Row","main:2","inside/attic","voyage/coast"]}` |

The numbered sheets include all authored land screens, the old road, trails, hollows, interiors and voyage panoramas. Use the IDs returned by the current sheet. The camera renders a paused development scene without a player save. For a fast jump to an object or coordinate, `px` gives the target inside the returned image. Use `zoom:2` for a close-up. Repeat with the last stamp in `since` to skip unchanged views.

On checkouts with the new walking map, use `{"at":"walk"}` for the district sheet and `{"at":"walk/sunset-lake"}` to jump straight in. The main views come first, followed by the edges, side trails and climbs. Long roads and steep slopes have extra bank views. Choose a district when supplying coordinates. Use `mode:"info"` at a stop to find its destination. Ask for the district's `mode:"info"` profile before previewing a change such as `{"at":"walk/sunset-lake","patch":{"heights":[[6,-30]]}}`. Use the index at the start of the returned range. For example, the first pair in `heights 17–32` is point 17. For a different stretch, pass world `x` and `y` with `mode:"info"`. A preview can move to the first changed point when it falls outside the current camera. In a profile with local `x:y` pairs, add the shown origin to x to get world x. The change replaces y in world pixels, positive down. If a station levels a point, the separate built floor line gives its index and actual height. Edits still change the input profile. Older profiles give offsets from the grade between passes, at 160 pixel intervals. Shared endpoints, spacing, entrances and side trails stay in source. Recheck both directions, obstacle clearance and boarding after a grade change.

Some roads continue into a second source file. The `Editable` line in `mode:"info"` lists ranges for the stretch in view. Keep the same `heights` indices and world y coordinates across the district. Atlas converts a change on an extension back to the file's local values. Use one source per preview. A join or a generated building foundation can be inspected but cannot be dragged. Indoor ledges have their own `hall` IDs. Use `mode:"near"` to find them.

When present, the moving platforms, ramps and solid crests use the same geometry as the game. Try `walk/harbour/cable`, `walk/marsh/spring` or `walk/clockwork/wheel`. The wheel starts on the road beneath it. Use real jump inputs to board. A feedback mark can resume on a cable, on a moving tray or in the air. On builds with inverted gravity, jump to `walk/underside/ceiling` to test the ceiling itself. The trail cameras frame the playable side.

Outdoor positions are world pixels. For local coordinates give `at` a floor or voyage ID such as `inside/attic` or `voyage/coast`. Those cameras respect the room edges and voyage horizon. Objects without a fixed position return their source. Use the playtest tools below to check what the player can reach.

For a free camera pick, repeat the same `at`, `mode:"center"`, `x`, `y` and zoom with `px` relative to the returned crop. A local voyage view is 640 pixels wide before zoom. The full voyage panorama is 1,440 pixels wide. Picks account for the dock where a crossing begins.

On versions with climbs, jump to `walk/whispering-pines/climb` or `walk/whispering-pines/climb/lookout`. On a route with individual ledges, try `run {"check":{"at":"walk/whispering-pines/stop-2","steps":"jump held 80","expect":{"at":"walk/whispering-pines/climb"}}}` to reach the first one. To drop back, start at `walk/whispering-pines/climb/ledge-1` and use `down 80`. Release Down and tap again for each drop. Only older routes with a `/line` object let you hold Up to climb.

During a human playtest, press F and save the note. Use `run {"feedback":true}` for the list and `run {"feedback":"ID","attachment":"image"}` for the exact screenshot. Use `run {"replay":"ID"}` on the same checkout to verify state. Adding `show:true` renders a fresh frame. Camera easing and animated overlays may differ. Add `"check":{"steps":"right 40"}` to continue from the recording. Replays use current code and keep player saves untouched. The same commands support the older road, rooms, interiors and voyages. For example, use `run {"check":{"at":"Pump House","items":["lens"],"steps":"right 40","expect":{"at":"waterworks/4,2"}}}`. The older game reconstructs a route from its start and checks the recorded movement and progress. The walking game restores a direct checkpoint.

A saved Atlas change returns `undo=ID` on engines with selective history. Use `atlas` with `{"mode":"history"}`, then `atlas_edit` with `{"undo":"ID"}` to preview reversing a tile stroke, placement, road point or district profile. Check the image and send the new save code. This preserves unrelated changes and refuses changed targets. Studio offers **Preview undo** in History.

To identify a pixel from a room screenshot, repeat the same request with `"px":[320,160]` and no `since`. For `Pump House` this gives world point `2160,1764` and tile `20,10`. Use `{"at":"Pump House","mode":"near","x":2160,"y":1764}` to search by world coordinates. IDs are ranked by distance to the authored anchor.

For a terrain change, ask for `{"at":"Pump House","mode":"grid"}` first. Each screen uses zero-based columns 0–39 and rows 0–19. A tile is 16 pixels. On a writable server, preview `atlas_edit` with `{"at":"Pump House","patch":{"tiles":[[11,10,"###"]]}}`. Each triple writes a horizontal run. The preview shows before on the left and after on the right. To apply the change, call `atlas_edit` with `{"save":"<code>"}` and the game name if needed. Generated rooms, object markers and scripts require source edits. Atlas includes the best available source location. Check routes after changing collision.

For objects with `move` in their `mode:"info"` response, use a relative tile offset. Preview `{"at":"waterworks/pot-pump","patch":{"by":[1,0]}}` to move the pot one tile right. Positive y goes down. The destination must be an empty `.` or `:` on the same screen. Only unique, named placements with explicit coordinates support this edit. The source jump leads to the placement when available. Check wiring and playtest any affected puzzles.

For a road point, use `mode:"info"` to see editable fields. For example, `{"at":"main:2","patch":{"camp":true}}` previews adding a campfire through the editor compiler. The full editor workflow below remains available for larger changes.

From the engine checkout, `npm run library -- atlas world-404 --prepare` builds an optional local cache under `.hermatic/`. Run it after a large set of edits for fast jumps in future sessions. Use `node tools/cli/main.mjs library atlas world-404 --session` for JSON lines. An image request needs a new output path, for example `{"at":"Pump House","out":"/tmp/pump.png"}`.

With the compact engine host, keep a single agent session. Use `run {"survey":"waterworks"}` before a change and `run {"survey":"waterworks","since":"STAMP","show":true}` after saving it. Only changed views come back. With a prepared world, use `"survey":true` to compare all default cameras. A terrain save rechecks every camera that loads the affected land, including views across borders. A walking profile change leaves the old road alone. If the comparison exceeds its live limit, prepare the world again or use a smaller survey. Playtest the changed route separately.

An exact undo of a walking profile can reopen the prepared views immediately. Check `run {"cache":true}` after undo. A different height, another edit in the file or changed scenery can keep the cache out of date.

After an external scenery edit, use `edit {"refresh":true}` on a writable compact host or `npm run library -- atlas world-404 --refresh` from the updated engine checkout. The bridge isolates private walking files under `src/explore/` so the old road pictures can be reused. Shared changes redraw both. Recheck your original survey stamp. Use `--prepare` for an independent comparison.

## Inspect and test a draft

1. Call `world404_inspect` with `{}` to obtain the current `document`, its `revision`, and a summary of paths, camps, regions and scenery.
2. Call `world404_query` with `{"x":386,"radius":110}` to see the points, editable fields, scenery, vines and machines in a horizontal range measured in world pixels.
3. Make a copy of the full document, change the relevant fields, and pass the copy as `document` to `world404_validate`. This invokes the editor compiler and enforces the same 256 KiB formatted map limit as the editor writer.
4. Pass that same `document` to `world404_query`, `world404_playtest` or `world404_capture` to preview changes. Omitting it uses the saved map. These tools work in read-only mode.

For example, send this input to `world404_playtest` to travel from spawn to the roots and descend into Lantern Hollow on the original map.

```json
{
  "route": [{ "ticks": 190, "right": true }, { "ticks": 10 }, { "ticks": 260, "down": true }]
}
```

Each segment holds its selected controls for `ticks` simulation steps at 120 steps per second.
Use `left`, `right`, `jump`, `up`, `down` and `use`. Each segment starts a fresh press.
Jump, up and down also maintain their held state. A segment with only ticks releases every
control. The limit is 256 segments and 43,200 total ticks. Set `hour` in the range 0 to
less than 24 to choose a starting time.

Each run begins with a fresh game and reports the initial state, a checkpoint after each
segment, timed events, discoveries and the final state. The game never loads or writes a
player save. `world404_capture` accepts the same inputs and returns a PNG of the final scene
using the game renderer. It renders a single frame with a settled camera, without replaying
the full animation history. The default viewport is 1280 × 720. Pass `"phone": true` for
390 × 844. The capture build stays in memory and opens no listening port.

## Follow a village errand

Call `world404_query` with `{"x":1220,"radius":160}` to find Osa and the reed bed. Each result in `errands` gives a site ID, trail, terrain coordinates, interaction label, kind and any prerequisite. Follow the prerequisite first and use the action button while grounded on the named trail. Check the replay’s `errands` for completed IDs. The editor protects routes needed by these sites. The authored chains and their art live in `src/trails/districts/`.

## Explore the voyage

Call `world404_routes` with `{}` to read the jetty entrance sequence, terrain, interaction sites, transport and shortcut destinations. Use the following route with `world404_playtest` or `world404_capture` to reach the Forgotten Coast and disembark on the far bank.

```json
{
  "route": [
    { "ticks": 731, "right": true },
    { "ticks": 1, "use": true },
    { "ticks": 205, "right": true },
    { "ticks": 1, "use": true },
    { "ticks": 510, "right": true },
    { "ticks": 1, "use": true }
  ]
}
```

Use `world404_landscape_capture` with `{"id":"coast","x":720,"restored":true,"hour":22}` for a camera study. Set `phone` to true to check the narrow view. A study positions the camera and previews the repaired landscape. It leaves the signal, inventory and prompt unchanged. Use an input replay to prove a route is playable. These tools work in read-only mode.

The route guide lists salvage, stations, crossings and signals. Complete the local constellation before repairing each landmark. The voyage is authored in `src/frontier/`. The editor and `world404_write` change the mainland design document only.

## Save an approved draft

Omit `--read-only` at launch to enable `world404_write`. Supply the complete `document`
and the `revision` from the original inspection. The editor writer validates the map, checks
the previous document and atomically replaces only `src/trails/design.json`. The result contains
the new revision. If the revision is stale, inspect again and reconcile the new changes
before retrying. Review the resulting map diff and run `npm test` before pushing.
