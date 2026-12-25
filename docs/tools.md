# Trying things out

The tools stand in `tools/lands`. All of them take the name of a land, or `--bench <name>` for a small land made only for tests, `tests/lands/benches/<name>.js`; the head of each file lists every option. They name a square by its room, column and row there, and in brackets as `at(column, row)` counts it.

| when                                           | tool                                   | needs a browser |
| ---------------------------------------------- | -------------------------------------- | --------------- |
| after every change to a map or a part          | `check.mjs`                            | no              |
| to count squares, to begin a room              | `read.mjs`, `sketch.mjs`               | no              |
| to see how it hangs together                   | `plan.mjs`                             | no              |
| when a way or a puzzle is done                 | `explore.mjs`                          | no              |
| before a land is called finished               | `roam.mjs`, `whole.mjs`                | no              |
| to go through a whole land, or the whole world | `through.mjs`, `tour.mjs`              | no              |
| to see and hear it                             | `shoot.mjs`, `album.mjs`, `listen.mjs` | yes             |
| to see where a land goes over into the next    | `borders.mjs`                          | yes             |
| to play it like a stranger                     | `play/session.mjs`, `play/play.mjs`    | yes             |
| to be sure that nothing flickers               | `flashes.mjs`                          | yes             |
| to find floors on which nothing answers        | `barren.mjs`                           | no              |

A browser is Chromium, or the one that `BROWSER` names: `BROWSER=firefox` or `BROWSER=webkit` in front of any of these tools and tests.

## Is it in order

```
node tools/lands/check.mjs burrows
node tools/lands/check.mjs burrows --quiet
```

`check.mjs` takes about a second and finds what can be seen without playing. Every line ends with a word in brackets. If something is meant to be like that, write the word into the room, alone or with a place: `fine: ['pit 12,18', 'gap']`. Ground that a painted stand carries needs no such word when the look names the stand, see `stands` in [the rules](lands.md#look).

- the text: `size`, `sign`, `letter`, `overlap`, `grid`, `place`, `matter` (a sign or wall that `look` has no material for), `page` (a page that is drawn wrong, shown by nobody or asked for and never drawn), `text` (too long for its place, or asked of `texts.js` by a name it does not have)
- the parts: `when` (it waits for something that is neither a signal, a list of them nor a function), `option` (no part and no thing knows it, or the world uses the name for something else, with the file and line and what was perhaps meant), `kind`, `id` (used twice, or missing where something is kept or can be read), `raise` and `broken` (it cannot be set down or drawn, for example with a `style` that does not exist), `signal` (waited for and never set, or the other way round), `sound` (a voice, a tune, an air or a sound that lasts which does not exist, with what was perhaps meant)
- where they stand: `float` (no ground, wall or roof that holds it), `rock` (a letter in the rock), `crowd` (two in one place), `top` (a box that ends between two pixels, which carries nobody), `piece` (its window, its chains, its beginning), `under` (it hangs over a floor so low that she has to crawl under it or cannot pass), `today` (a door, a gate or a flap that is only there now, `era: 'now'`, while the old page is open in its place: whoever has the handheld walks through; draw its squares in `then`, or say that it is fine), `water` (a vessel that ends in the open), `ride` (an end in rock or over nothing)
- the ground: `edge` (rooms and lands that do not meet), `island` (also a block alone at the lower edge, with nothing painted below it), `boards`, `low`, `gap`, `step` (natural ground one square above a built floor: it looks like a slope and is a wall), `thorns`, `shut`, `pocket`, `pit`, `empty`

It looks at the land as it is in the beginning: a piece that runs into something on its way is for the next tools. An option that another part would know is found, a wrong value only if the part refuses it. Of a name that code puts together from pieces, like `'call-' + side`, it knows the beginning or the end, and takes every signal for meant that fits. Posts, strings and walls that are only painted hold nothing for it: that is what `fine` is for, with a note of what holds the place.

## Reading, drawing and planning

```
node tools/lands/read.mjs burrows 1,0
node tools/lands/read.mjs burrows 1,0 --page then
node tools/lands/read.mjs burrows 2,1 --frame
node tools/lands/plan.mjs plan.png burrows
node tools/lands/plan.mjs plan.png burrows --area 1,0,2,2 --scale 12 --page then
node tools/lands/plan.mjs world.png --world
```

`read.mjs` prints a room with rulers and says what every letter stands for; `--frame` gives an empty room that is open where its neighbours are. `sketch.mjs` carves round caves, halls and shafts into maps, to go on by hand.

`plan.mjs` draws a land small: things with their ids, a dotted line from what sets a signal to what waits for it, the blocks, bending floors, ropes and water that parts bring along, the way of every ride and lift, and dots where a piece with a `path` is in its next ten seconds. Seams between rooms are green where both sides are open and red where one is. Red corners are errors of `check.mjs`, yellow ones warnings. With `--page` the squares that differ have a light edge.

## Can she get there, and back

```
node tools/lands/explore.mjs burrows --gear umbrella
node tools/lands/explore.mjs burrows --from=-3000,850 --on gate,flood
node tools/lands/explore.mjs burrows --each --gear all --picture reached.png
```

`explore.mjs` lets her real body try every way, from the first campfire or from `--from`. She pulls levers, holds valves, takes rides, carries loads to what weighs or waits for them, walks on pieces in every place they have been in, on every page that has shown, on floors that bend, on ropes that things hang, in water that rises, turned over, and under the open umbrella up warm air. She gets off a ride at a ledge on its way. With `--gear handheld` the old page is a country of its own near everything that differs on it: she walks there, climbs what was there and puts the screen away wherever there is room. It says which rooms and things she reached and which she did not, where she is caught, by which edges and rides the land is left, and what she could only do by leaving things as they were.

- `--gear` is what she has: `handheld`, `cable`, `umbrella`, `key`, `fork`, `lens`, `ink`, `flag`, or `all`. Try a land with what she must have when she comes, not with everything.
- `--on` sets signals from the beginning, `--shut` leaves only those: so one sees what lies behind one door.
- `--found marsh/bell`, `--kept '{"t":24}'` and `--change '{"channel":2}'` are what she has done before, what the land remembers and what is different in it now, as for `shoot.mjs`: a land with channels or hours of its own is asked once for each.
- `--each` goes on from a floor of every room she did not get to.
- `--seconds` is how long the computer may work on it, 200 if nothing is said. A large land takes one to four minutes and less than half a gigabyte. If the time ran out it says so, and then a room that was not reached means nothing: give it more time, or one part of the land with `--from`. The steps it counts are the same on every computer, the seconds are not. In a test `explore()` throws instead, unless it is asked for what it has so far (`partly: true`).

What it does not know it lists at the end, under "not tried": sounds and tunes, light, the hour, the weather, sitting still, throwing, people who go about. Open what waits for those with `--on`. Under "taken for granted" stands what it believed without having seen it. It believes only what had a word for her where she stood. What is only there to be looked at, a lamp on a beam, is not called out of reach, and a door that has let in somebody else (`it.guest`) is no way for her. A leap that only works from the last four pixels of the ground is named as such, with the number of places behind it: she makes it, a person hardly ever. It does not know about time either: a gate that shuts after two seconds counts as open long enough, and is listed so. What it calls unreachable is nearly always so; whether something reachable is also pleasant only playing tells.

```
node tools/lands/roam.mjs burrows --gear all --seed 7
node tools/lands/whole.mjs burrows
```

`roam.mjs` plays with random keys, forty seconds in every room: she runs, leaps, taps Down to drop and holds it to sit or crawl, lifts, lays, throws, climbs her cable, opens the umbrella, turns the handheld. In the middle of each room the game is saved and loaded. It says what broke and with which keys, where she did not get away, where she was inside rock, on which page and in whose, which rooms are slow, and which things she never used: those nobody has tried. It sets her down in every room, also in those she cannot get to: where there is rock all around, it says that the room is closed, and `explore.mjs` knows the others. The same `--seed` plays the same way again. It exits with 1 only for errors.

`whole.mjs` holds finished lands against what they promised each other: loose squares and their holes, leaves, tools, letters, fires, stops, signals and the openings between them, each in its place. The promises stand in `tools/lands/agreed.mjs` and in the lists of the game named there. A finished land is written down in `tests/lands/whole.test.mjs` and keeps its word from then on.

## Is there always something

```
node tools/lands/barren.mjs burrows
node tools/lands/barren.mjs burrows --rooms "2,1 3,1" --least 1.5
```

`barren.mjs` takes a few seconds and finds the floors on which nothing is within reach: no thing that answers E, no find, nobody, no mark and no mechanism. For every room it says how many seconds of floor there are and how many of them lie bare, then every stretch of two seconds or more (`--least`), and the longest one on the way from each entrance to each other one, the dozen worst (`--all`). What only moves or sounds counts half and is said apart. Last come the things that are drawn, at hand from the floor, and have no answer to E, or none now. Nobody has to give all of them one: look whether somebody would try.

It knows things only. A drawing that belongs to `look`, or something happening behind the picture, is no company for it. How the land is when she comes is said as for `explore.mjs` (`--gear`, `--found`, `--on`, `--kept`, `--change`), and `--over` asks the roofs. The ways are reckoned by squares, so it does not know whether a leap is made or a ride comes, and where only a ride could lead on, a stretch ends.

## From one end to the other

```
node tools/lands/through.mjs burrows
node tools/lands/tour.mjs
node tools/lands/tour.mjs burrows marsh --without gear:umbrella
```

`through.mjs` lets her come into a land by every way that leads there, first with nothing in her hands: she has to find a way out again. Then she comes with every tool, tape and letter and with everything other lands could have done for this one, and has to get into every room and to all the land has promised. What she never got is listed, with the reason. A room that is nothing but sky is not asked for. The lines of `tests/lands/ways` say what only a thought finds out; a great square that sails home is named there by its signal, `road/home-marsh`.

`tour.mjs` sets out from a new game. She goes into every land that is open to her, keeps what she finds, opens or is given there, and goes back wherever something new helps, until nothing new is left. What every round brought is the shape of the adventure, and what she never got is a fault in it. `--without` leaves something lying, to see what hangs on it.

Neither can have a thought. What takes one, a tune, an hour, a riddle whose answer is in the picture, stands as a line in `tests/lands/ways/<land>.js`, see [the page there](../tests/lands/ways/README.md). Whoever builds a riddle writes its line and a test that plays it with keys.

## How it looks and sounds

```
node tools/lands/shoot.mjs out.png --bench ground --at=16100,6600 --keys "right:120"
node tools/lands/shoot.mjs out.png --land burrows --at=-3000,850 --keys ":60 right:90 right+jump:40"
node tools/lands/shoot.mjs out.png --land burrows --at=-3000,850 --keys "right:240" --every 40
node tools/lands/shoot.mjs out.png --land burrows --sheet 0.5 --area=-3280,644,-2000,1284
node tools/lands/shoot.mjs out.png --bench pages --at=36100,6600 --change '{"channel":2}'
node tools/lands/album.mjs folder burrows --hours 12,23
node tools/lands/borders.mjs folder burrows --hours 12,23
node tools/lands/papers.mjs out.png seam unfinished/jugs
node tools/lands/listen.mjs out.png --land burrows --at=-3000,850 --keys "right:240 down:600"
```

`shoot.mjs` takes one picture, a strip of them (`--every`) or a whole land small (`--sheet`). The land has lived for half a second before the first picture and the first key, so that its things are there; `--after 3` waits longer, for something that comes. `--at` is a place in the world or the id of a thing she is set down upon, `--at=raft`; with `--over` she begins turned over, under whatever is above that place.

`borders.mjs` shows every way from one land into another from both sides, and both ends of every ride, nine to a sheet; with names only theirs, with `--single` each in full size. It needs both lands in one checkout. How two of them meet stands in [look and sound](parts/look-and-sound.md#where-two-lands-meet).

Keys are held for so many steps, 120 a second, and tapped without a number: `down` drops her through boards, `down:90` sits her down, `down+use` lays a load at her feet. `right:@212` is held until she is in column 212 of the land, `:@gate` waits until this signal is on and `:@!gate` until it is off. `album.mjs` takes every room of a land as she sees it, without the buttons, and lays them out nine to a sheet; `--keys "right:20 left:20"` are held just before, for a land that looks different while she walks. Both know `--size 390x844` (a phone) and, like `flashes.mjs`, how the land is when she comes:

- `--hour`, `--weather`, `--gear`, `--calm` (reduced motion)
- `--on gate,flood`: signals that were on before she came, so their doors stand open already. For what other lands have solved, or finds, use `--found on:marsh/bell,square:marsh-1`, the names in a save
- `--kept '{"t":24}'` is what the land remembers, `--change '{"channel":2}'` what changes in it now (a page, a channel), `--visits 3` how often she has been there

To see a door open, let her pull its lever: `--keys "use" --every 20`.

`papers.mjs` shows papers with their drawings as they lie open, `--view 171` as on a phone. `listen.mjs` writes down what a walk sounds like and draws its pitches.

```
node tools/lands/flashes.mjs burrows --weather storm
```

`flashes.mjs` lets every room live for a few seconds and counts how often each part of the picture goes bright and dark again. More than three times a second on a large part can bring on a fit: that is DANGER and may never be. A flicker is a weaker change on a smaller part, our own measure. The first second of a room does not count, while the camera glides to its place. In a room that is all air the camera goes alone, and she waits on the nearest floor. It never glances at what opens elsewhere. Look at a land with everything switched on (`--on`) and in a storm as well.

## Playing by hand

```
node tools/play/session.mjs anna --size 1280x720
node tools/play/play.mjs anna ":1200 right:240" out.png
node tools/play/play.mjs anna "right+jump:40 :30" out.png --every 10
node tools/play/play.mjs anna --keep anna.json
node tools/play/play.mjs anna --end
```

`session.mjs` holds the finished page open under a name of your own, which counts in this checkout only, and belongs into the background. `play.mjs` presses keys in it and brings back the picture, and in words what is not in the picture: where she is, the hour and the weather, what E would do, what is said, what she hears and from which side, and the text of an open page. Time passes only while keys are sent, so there is as much of it to think as one likes. This is how somebody who has never seen a land finds out whether it can be understood. Keys are written as for `shoot.mjs`.

A session begins at the missing page like every visit, or with `--land marsh --at=-4000,500` in the middle of the world, with `--gear` and `--found`, at an `--hour`, in a `--weather`, on a phone with `--size 390x844`, with `--calm`. `--save anna.json` goes on from what `--keep` wrote down.

## In a test

`tests/helpers/land.mjs` puts her in a bench without a picture: `const { h, w, run, thing, events } = open(bench, { x, y, gear: ['cable'] })`, then `run('right+jump', 40)`. `upon: 'flap'` instead of `x` and `y` sets her down on top of a thing; by a place in the air above it she would fall through a closed flap, because the ground of the map is looked for below. Where `y` is the top of a thing, up to four pixels off, she stands on it. A thing that lies on a piece is placed by the piece until it is lifted, so let her carry it instead of setting its `x` and `y`. The tools can be asked as well: `check(def)` gives a list of problems, `explore(def, { from, gear })` what was reached. Compare things in a test with `===` or by name; a failing `assert.equal` on a thing or a land prints the whole world.
