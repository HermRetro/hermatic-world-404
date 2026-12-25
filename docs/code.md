# Where things are

The page, the desktop player and the editor all run the same game. Nothing in `src/` outside `src/page/`, `src/opening/` and `src/main.js` knows about buttons, dialogs or the address bar.

```
404.html               the missing page: what it says without scripts, the buttons, the journal
AGENTS.md              rules for whoever changes something here; AGENT-TOOLS.md, the adapter for agents
src/
  main.js              starts the opening, then fetches the game behind it
  native.mjs           the same for the desktop player
  opening/             the world being made while the game downloads, up to its first picture
  page/                the running page: loop, keyboard and touch, journal, maps, shelf, reader, styles
  native/              display, keys and layers of the desktop player
  game/                one game: rules of a step, saves and how they are joined, what counts as complete
  character/           the girl: figure, poses, stances, clothes, movement of the old trails
  scene/               one picture of the game: camera, title, crossings, order of the layers
  lighting/            lamps, mist, reflections and particles over the picture
  nature/              hour, weather, sky, wildlife, the seven hidden doors
  stream/              which parts are fetched when: browser.js in the page, rules.js in tests and tools
  art/                 the brush all pictures are painted with
  interiors/           the houses; interiors/rooms/ has one file for each
  frontier/            the voyage of twelve regions: art/, audio/, puzzles/, story/
  trails/              the old trails: design.json is the map, atlas.js answers for its ground
    regions/           the stretches of the road one after the other
    scenery/           what stands and moves along it
    branches/          the side trails above and below
    districts/         what is played and painted in the east, west, north and at the lake
    hollow/            Lantern Hollow
  lands/               everything built from squares
```

## The lands

```
src/lands/
  places.js            where every land lies and which are built; always loaded, so keep it small
  index.js             what the game calls: wake, near, explore, visit
  scene.js             paints every land in sight, in the order of the layers
  stance.js            how she looks from what she does; portrait.js, her large pictures
  map.js charted.js    the map of everywhere, and what is drawn on it once she has been there
  fires.js odds.js     every fire of the lands; the nineteen odd things
  lists.js letters.js  what the lands agreed on and the kit is handed; the postman's rounds
  notices.js           what she has seen and left standing, for the map
  words.js             every word of the interface, in one place for the writer
  shelf.js satchel.js  her keepsakes in the journal, and what she has with her
  squares/             every loose and great square: where it lies, where it belongs, its picture
  stops/               every stop of everything that travels, and their pictures
  sound/               all that is heard: feet, air of places, tunes, players; voices/ what things sound like
  road/                the old trails as a land: its things have no rooms
    vehicles/          what carries her through the rock from one old mouth to the other, one file for each
    pockets/           what lies in the hollows beside those ways
    homes/             what has fallen out of the road, what each piece mends, and the picture in the cabin
  between/             the ground of these hollows; no land with a name, and not on the map
  books/               papers that belong to the world and not to one land
  <land>/              one folder for each land
```

The nineteen lands: `blank/`, `burrows/`, `canopy/`, `clockwork/`, `deadair/`, `edge/`, `harbour/`, `marsh/`, `mines/`, `overflow/`, `samehill/`, `seam/`, `sleeper/`, `still/`, `thumbnail/`, `undercroft/`, `underside/`, `unfinished/`, `waterworks/`. What a folder of a land holds stands in `docs/lands.md`.

## The kit

```
src/lands/kit/
  world.js             everything outside the houses; one step of it, in order
  world/               what w can do, one file for each concern: signals, things, moving, water, words ...
  tiles.js place.js    the signs of a map; things set down by square
  ground.js plane.js   slopes out of steps; all loaded lands as one surface
  body.js walk.js      her body and any other; walking, jumping, swimming
  climb.js floors.js   ropes; ground that is curved or leans
  boxes.js             solid boxes and what pushes against them
  steer.js             how anything that lives walks, flies, swims and sees
  ride.js rewind.js    being carried along a line; what happens instead of dying
  bits.js tunes.js     dust, sparks and drops; the tunes by name
  gear/                what her hands can do: carry, stick, handheld, cable, umbrella
  paint/               ground, walls, water, darkness, leaves, decorations, the old page; patience.js says how
                       much of a frame goes into pictures that are made once
  behind/              far places that move: layers/ and actors/ behind and before a land
  screen/              effects over the whole picture or a part of it
  text/                letters, papers, speech, sketches in papers
  parts/               what stands in a land
    switches/          levers, buttons, plates, dials, valves, wires and logic
    gates/             doors, gates, hatches, cracked walls
    movers/            lifts, springs, seesaws, swings, wheels, whatever carries and moves
    pieces/            large shapes that are pushed, turned and fitted
    loads/             crates, stones, balls, jars: whatever she can carry, and who holds it
    currents/          belts, drafts, pouring water
    water/             vessels, ice, mirrors, water with two sides
    sockets/           wires and pipes to plug together
    instruments/       light, lenses, keyholes and singing things to play with
    tapes/             tapes, chimes, echoes and those who listen
    notes/             signs, books, posters, blackboards, carvings
    lamps/             lamps and windows
    fire/              fires, braziers, whatever burns
    finds/             what is found or mended, and `done` for the end of a puzzle
    squares/           loose squares, their holes and the great ones
    oddities/          signs that something is wrong with the world
    creatures/         animals; being.js is where a new one begins
    folk/              people, what they do all day and how they talk
    rides/             boats, balloons, rails, slides, zip lines; ride.js puts them together
    travel/            journeys between lands
    views/             small pictures of other places
    machinery.js people.js winds.js   wheels and pistons to look at; plain figures; moving air
```

## Around it

```
docs/                  lands.md the rules for a land, tools.md how to try it out, parts.md every ready part, parts/ a chapter for each
editor/                the map editor of the old trails (development only)
tools/                 builds, exports and checks
  agent/               the adapter for agents
  lands/               pictures, checks and plans of lands; agreed.mjs is what they promised each other
    faults/            what check.mjs looks for, one file for each kind of fault
  play/                the finished page held open, for somebody who plays it by hand
tests/                 the same folders as src/: character/, frontier/, game/, interiors/, nature/, page/, scene/, trails/
  helpers/             land.mjs opens a land, lane.mjs a bare one to measure her in, site.mjs the built page
  lands/               lands and their tools; kit/ the kit; benches/ small lands only for tests
  tools/               the tools and the adapter
assets/                pictures and the font of the page
scripts/               releasing
vendor/                the engine, pinned to one build
```

Rules that keep it that way:

- A file does one thing and has a name that says which. When it needs a second heading, it wants to be two files. About 400 lines are the most.
- `lands/kit/` never imports a land and names none; what lands agreed on is handed to it, see `lands/lists.js`. A part that two lands use belongs in the kit, a part of one land stays in its folder. A land never imports another land.
- Lists that all lands share (`places.js`, `fires.js`, `stops/`, `lands/squares/list.js`, `tools/lands/agreed.mjs`) are changed one line at a time and never sorted anew: others change them at the same moment.
- Texts people read stand in `texts.js` of their land, apart from the rules that show them. The words of the interface, what stands on the use button and what is told to whoever cannot see, stand in `src/lands/words.js`; the kit asks for them by name.
- What a save remembers is a name. Names with a colon (`square:burrows-1`) belong to the whole world, names with a slash (`burrows/giant`) to a land.
- Rules run without a browser: `stream/rules.js` loads them for tests and tools. Painting reads the rules and never changes them.
- Whatever is not needed at Sunset Lake is imported through `stream/`, never from `main.js` or `page/`.
- A new folder gets its line here; `tests/lands/book.test.mjs` asks for it.
