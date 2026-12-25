# Where things are

The page, the desktop player and the editor all run the same game. Nothing in `src/` outside `src/page/`, `src/opening/` and `src/main.js` knows about buttons, dialogs or the address bar.

```
404.html               the missing page: what it says without scripts, the buttons, the journal
src/
  main.js              starts the opening, then fetches the game behind it
  opening/             the world being made while the game downloads, up to its first picture
  page/                the running page: loop, keyboard and touch, journal, map, styles
  native.mjs, native/  the same for the desktop player
  game/                one game: rules of a step, saves, what counts as complete
  character/           the girl: body, poses, drawings
  scene/               one picture of the game: camera, backdrop, title, order of the layers
  lighting/            lamps, mist, reflections and particles over the picture
  nature/              hour, weather, sky, wildlife, the seven hidden doors
  trails/              the old trails: the edited map, its regions, scenery, side trails, Lantern Hollow
  interiors/           the houses
  frontier/            the voyage of twelve regions
  lands/               everything built from squares: the shared kit, then one folder for each land
  stream/              which parts are fetched when
  art/                 the brush all pictures are painted with
editor/                the map editor of the old trails (development only)
tools/                 builds, checks, the agent adapter; tools/lands/ looks after the lands
tests/                 the same folders as src/; tests/helpers/ opens lands, rooms and the built page
docs/lands.md          how a land is written
```

Rules that keep it that way:

- A file does one thing and has a name that says which. When it needs a second heading, it wants to be two files.
- `lands/kit/` never imports a land. A part that two lands use belongs in the kit, a part of one land stays in its folder.
- Texts people read stand in `texts.js` of their land, apart from the rules that show them.
- What a save remembers is a name. Names with a colon (`square:burrows-1`) belong to the whole world, names with a slash (`burrows/giant`) to a land.
- Whatever is not needed at Sunset Lake is imported through `stream/`, never from `main.js` or `page/`.
