# Where things are

The desktop browser and native player share the exploration game. The editor and tools for the earlier road use separate development entries. Keep browser input and dialogs in `src/page/` and the opening in `src/opening/`.

```
404.html               the missing page, desktop game canvas, controls and map
AGENTS.md              rules for whoever changes something here; AGENT-TOOLS.md, the adapter for agents
src/
  main.js              leaves phones on the missing page and starts the desktop opening
  native.mjs           exploration in the native desktop player
  explore/             desktop exploration, terrain, movement, crossings and the map
    scenery/           the layered world, original land art and animated backgrounds
  opening/             the world being made while the game downloads, up to its first picture
  page/explore.js      desktop game loop, keyboard, map and pause dialog
  road-entry.js        the earlier game in editor/road.html.txt
  road-native.mjs      earlier native journal and simulation fixture
  native/              display, keys and layers of the desktop player
  game/                one game: rules of a step, saves and how they are joined, what counts as complete
    notes.js           what a field note holds and how two copies of the journal are joined
  character/           the girl: figure, poses, stances, the drawings of her run, clothes and what she
                       does when nobody asks anything of her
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
  map.js charted.js    the map of everywhere, and what is drawn on it once she has been there
  fieldbook.js         the pages she adds herself, kept in the same order on the page and the desktop
  sketchbook.js        the pencils and the little copy of each drawing on a pin or a picture frame
  pins.js              where her pins sit on the maps and how the threads run between them
  fires.js odds.js     every fire of the lands; the nineteen odd things
  lists.js letters.js  what the lands agreed on and the kit is handed; the postman's rounds
  notices.js           what she has seen and left standing, for the map
  words.js             every word of the interface, in one place for the writer
  shelf.js satchel.js  her keepsakes in the journal, and what she has with her
  squares/             every loose and great square: where it lies, where it belongs, its picture
  stops/               every stop of everything that travels, and their pictures
  sound/               all that is heard: feet, air of places, tunes, players; voices/ what things sound like
  road/                the old trails as a land: its things have no rooms
    footsteps.js       the stretches of grass she treads down and the places she likes to sit
    second-post.js     when a reply comes to the cabin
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
  stairs.js            up and down a step of one square without a jump
  climb.js floors.js   ropes; ground that is curved or leans
  boxes.js             solid boxes and what pushes against them
  steer.js             how anything that lives walks, flies, swims and sees
  stance.js            how she looks from what she does; portrait.js, her large pictures
  rewind.js            what happens instead of dying
  bits.js ring.js      dust, sparks and drops; one ring that goes out and is gone
  tunes.js             the tunes by name
  keys.js sense.js     which way she is told to go; which way is down for a body
  numbers.js hours.js  small sums; whether an hour lies between two others
  renamed.js           says the new name to whoever still writes an old option
  her/                 which drawing of her that is: steps, feet, what comes after, low, water, ropes, rides
  gear/                what her hands can do: carry, stick, handheld, cable, umbrella
  paint/               ground, walls, water, darkness, leaves, decorations, the old page and the console that
                       shows it; patience.js says how much of a frame goes into pictures made once
  behind/              far places that move: layers/ and actors/ behind and before a land
  screen/              effects over the whole picture or a part of it
  text/                letters, papers, speech, sketches in papers
  parts/               what stands in a land
    switches/          levers, buttons, plates, dials, valves, wires and logic
    gates/             doors, gates, hatches, cracked walls
    movers/            lifts, springs, seesaws, swings, wheels, whatever carries and moves; machinery.js has the
                       iron parts, decks and chains that gates and switches are made of too
    pieces/            large shapes that are pushed, turned and fitted
    loads/             crates, stones, balls, jars: whatever she can carry, and who holds it
    currents/          belts, drafts, wind and warm air, pouring water
    water/             vessels, ice, mirrors, water with two sides
    sockets/           wires and pipes to plug together
    instruments/       light, lenses, keyholes and singing things to play with
    tapes/             tapes, chimes, echoes and those who listen
    notes/             signs, books, posters, blackboards, carvings
    lamps/             lamps and windows
    fire/              fires, braziers, whatever burns
    finds/             what is found or mended, and `done` for the end of a puzzle
    places/            a place that is something by itself: to sit, to arrive at, to listen, where it drips
    squares/           loose squares, their holes and the great ones
    oddities/          signs that something is wrong with the world
    creatures/         animals; being.js is where a new one begins
    folk/              person.js and all people, what they do all day and how they talk
    rides/             boats, balloons, rails, slides, zip lines; ride.js puts them together
    travel/            journeys between lands
    views/             small pictures of other places
```

## Around it

```
docs/                  lands.md the rules for a land, tools.md how to try it out, parts.md every ready part, parts/ a chapter for each
editor/                the map editor of the old trails (development only)
tools/                 builds, exports and checks
  agent/               the adapter for agents
  atlas/               fast world views, source locations and previews of map edits
  lands/               pictures, checks and plans of lands; agreed.mjs is what they promised each other
    faults/            what check.mjs looks for, one file for each kind of fault
  play/                the finished page held open, for somebody who plays it by hand
tests/                 exploration in explore/ and the same folders as src/: character/, frontier/, game/, interiors/, nature/, page/, scene/, trails/
  helpers/             land.mjs opens a land, lane.mjs a bare one to measure her in, room.mjs an empty room for the
                       tools, site.mjs the built page
  lands/               lands and their tools; kit/ the kit; benches/ small lands only for tests, see below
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

## The benches

`tests/lands/benches/` holds lands that are only there to try parts on. The page of the game never sees them. `node tools/lands/album.mjs <folder> --bench <name>` and the other tools of [trying things out](tools.md) open one by its name.

| Bench                                                                                          | What it is for                                                                        |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **her**                                                                                        |                                                                                       |
| `body`                                                                                         | her body on floors that bend, turn over and grow, and what she wears                  |
| `cable`                                                                                        | sockets, rings and what the cable swings from, pulls and reaches over                 |
| `ground`                                                                                       | the squares themselves: slopes, boards, a ladder, a rope, a crawl; also for the tools |
| `hands`                                                                                        | what she lifts, throws and lights: loads, fires and every lamp                        |
| `handheld`                                                                                     | the old page through the handheld                                                     |
| `stances`                                                                                      | every stance of her, one after another                                                |
| **parts**                                                                                      |                                                                                       |
| `machines`                                                                                     | switches, gates, wires, currents and belts                                            |
| `movers`                                                                                       | what answers to weight, stillness and a clock, and floors that break                  |
| `pieces`                                                                                       | rooms and houses that move                                                            |
| `loads`                                                                                        | loads that fall upwards, lie on each other, roll and break                            |
| `rides`                                                                                        | boats, balloons, rails, slides and zip lines inside a land                            |
| `travel`                                                                                       | journeys from one land to another                                                     |
| `water`                                                                                        | every water, a room for each                                                          |
| `places`                                                                                       | ropes let down, hatches by hand, seats, places to reach, voices behind a wall, drips  |
| `keepsakes`                                                                                    | what stays done: doors, gates, bells and notes that a save knows                      |
| `instruments`                                                                                  | keyholes, tuning, beams and boxes to look into                                        |
| `squares`                                                                                      | the loose squares of the world, on shelves and in yards                               |
| **who lives there**                                                                            |                                                                                       |
| `creatures`                                                                                    | the first animals, from the mole to the sea                                           |
| `animals`                                                                                      | flocks, goats, hares, dogs and others that came later and keep company                |
| `people`                                                                                       | people with a day, letters, gifts and a clock that runs backwards                     |
| `faces`                                                                                        | everybody in every pose, only to look at                                              |
| `words`                                                                                        | whoever has something to say, and whatever is read                                    |
| **light, sound and picture**                                                                   |                                                                                       |
| `sound`                                                                                        | places where something sounds, near, behind rock and far off                          |
| `hearing`                                                                                      | slow sound that has to arrive together, and what swallows it                          |
| `ears`                                                                                         | listeners, choirs and bells that take notes and give them                             |
| `behind`                                                                                       | distances behind a room, and who lives in them                                        |
| `sky`                                                                                          | the open air: hours, rain and fog                                                     |
| `pages`                                                                                        | other pages of the ground, and squares that are put while she stands there            |
| `glitch`                                                                                       | every effect of the falling page, oddities and finds                                  |
| `screen`                                                                                       | effects over the whole picture, and a way without an end                              |
| **page and tools**                                                                             |                                                                                       |
| `interface`                                                                                    | the map and the journal                                                               |
| `explore`                                                                                      | the tools of `tools/lands`: a gate, a lift, a gap, a cellar without a way out         |
| **the guide**                                                                                  |                                                                                       |
| `guide`                                                                                        | the room that [every ready part](parts.md) builds step by step                        |
| `guide-moving`, `guide-life`, `guide-strange`, `guide-look-and-sound`, `guide-water-light-sky` | the rooms of the chapters in `docs/parts/`                                            |

A new part goes on the bench of its neighbours. A new bench gets its line here; `tests/lands/book.test.mjs` asks for it.
