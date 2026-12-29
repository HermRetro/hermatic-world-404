# World 4-04 design standards

These decisions apply across redesigns. They describe the experience we want, independent of the current map, camera, art assets and inventory. See [the design guide](docs/design-philosophy.md) for examples and the reasoning behind them.

## What players see

- **Let the background establish the place.** Use a recognisable silhouette, depth, light, weather and living behaviour. Leave enough stillness to notice a change. Preserve atmosphere when clearing the path.
- **Protect the playable space.** Keep the player, footing, landings, hazards, visible exits and usable parts distinct in motion. Give distant shapes a different visual treatment from surfaces the player can reach.
- **Give each decision room.** Show related causes and effects together. Separate unrelated actions by position, elevation, timing or approach. Allow quiet travel and genuine junctions. Judge what competes for attention. There is no fixed prop quota.
- **Make objects belong.** Group small details. Keep character and humour. Move scenery into depth or remove it when it adds confusion. Check support, attachments, collisions, clipping and occlusion through every relevant pose.
- **Respect the ground line.** The road is the surface. Rooms beneath it should feel underground, with a ceiling, depth and a believable source of light. Put other open-air shores at sea level. Reserve impossible geography for deliberate signs of corruption.
- **Give residents a route.** Place homes, work, deliveries and wildlife on ground that supports them. Keep entrances and landings clear, and let a player follow a local across the same threshold they use.
- **Give vertical routes a clear purpose.** Build the steps from the place itself. Where platforms carry the player up or down, leave out parallel ladders, vines and climbable chains. Reserve those for separate passages.

## What players discover

- **Reveal the world gradually.** Let players observe something safely before it matters. Give each arrival a legible next step and each commitment a fair recovery or onward route. Consider what a player arriving from another direction could know.
- **Make interaction predictable.** The visible contact, prompt and input must agree. Small adjustments at a natural stop must not silently switch to an unrelated action or start a journey.
- **Teach through consequences.** Let players form a theory, try it safely, recognise why it failed and try again. Give success a visible result they can inspect after the initial reaction.
- **Design tools around behaviours.** Teach a simple property, reuse it in a different context and allow consistent experiments. Keep deeper discoveries optional. A first journey should feel complete.
- **Keep the work original.** Learn from Animal Well’s handling of attention, space and discovery. Invent our own art, layouts, tools, creatures and puzzles.

## How we decide

Judge the actual approach with controls visible. Check desktop play, the non-playable phone fallback, relevant lighting, reduced motion and a silent playthrough. Verify the route, failed attempt, recovery, solution and return where applicable. Try a three-second first look with a new player. They should recognise safe ground and what deserves attention while still wondering how it works. Report observed results separately from proposals and untested assumptions.
