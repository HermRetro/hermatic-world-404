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
