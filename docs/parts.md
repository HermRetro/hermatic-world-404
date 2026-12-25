# Every ready part

One line for everything the kit has ready. Look here before you build anything: what you need is probably there, and an option for a ready part is better than a second part.

**How to use the guide**

1. Read [the lands](lands.md) once, completely: how a land is written, what her body can do, how things work.
2. Search this page for the word you have in mind, also for its neighbours: "bridge", "lift", "secret", "rain". If the word is not here, see [other names, and what there is not](#other-names-and-what-there-is-not).
3. Follow the link. Every part has a heading of its own in one of five chapters, with its options, an example and what it cannot do. Read the first section of that chapter too, it says what holds for all parts in it.
4. Look at the recipes at the end of the chapters. They are whole rooms, and each of them is played by a test, so they can be copied.
5. Put a room together with the tools: `check.mjs`, `explore.mjs` and `shoot.mjs`, see [trying things out](tools.md).

| chapter                                       | what is in it                                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [the lands](lands.md)                         | maps, signs, her body and its measures, options every thing takes, the world `w`, rules, tools                                 |
| [moving](parts/moving.md)                     | loads, switches, gates, lifts and swings, belts, wind, sockets for the cable, solid pieces that move                           |
| [water, light, sky](parts/water-light-sky.md) | water that rises, ice, fire, lamps, the dark, hour and weather                                                                 |
| [life](parts/life.md)                         | people, letters, animals, what lives in the distance, papers and signs, finds, rides, stops                                    |
| [strange](parts/strange.md)                   | pages, hidden corners, ground that changes, loose squares, the four instruments, tapes and tunes, what is wrong with a picture |
| [look and sound](parts/look-and-sound.md)     | rock, walls, boards, furniture, which colours can be read, voices, music, the air of a place                                   |

**The words of the guide.** A _thing_ is what a function of the kit returns, and it stands in a _square_ of 16 pixels. A _room_ is 40 by 20 squares, one screen. A _signal_ is a name that is on or off: `sets: 'gate'` turns it on, `when: 'gate'` waits for it, `keep: true` puts it into the save. The _foot_ of a thing is the middle of its lower edge. A _page_ is another version of the ground of a room; the _old page_ is the one she sees through her handheld. _She_ is the girl who is played. Down makes her sit, E uses whatever is near.

The last column is the file below `src/lands/kit/`: `parts/loads/crate.js` is `import { crate } from '../kit/parts/loads/crate.js'` in `src/lands/<land>/`. Where the chapters write `life.` or `far.`, they mean `import * as life from '../kit/parts/creatures/index.js'` and `import * as far from '../kit/behind/index.js'`.

Jump to: [ground and signs of a map](#ground-and-the-signs-of-a-map), [stand on](#something-she-can-stand-on-that-moves), [ride](#something-that-takes-her-far), [throw her up, let her swing](#something-that-throws-her-up-or-lets-her-swing), [carry](#something-to-carry-push-or-put-down), [switch](#something-that-switches), [open](#something-that-opens-or-is-in-the-way), [water](#water), [fire](#fire), [light and dark](#light-and-dark), [weather and wind](#hour-weather-and-wind), [people](#somebody-who-lives-there), [animals](#animals), [distance](#something-that-lives-in-the-distance), [read](#something-to-read), [find](#something-to-find-or-to-be-given), [secrets](#secrets-and-ground-that-changes), [strange things](#something-that-is-wrong-with-the-world), [sounds and tunes](#sounds-tunes-and-riddles-for-the-ear), [her tools](#what-wants-a-tool-of-hers), [look](#how-it-looks), [sound of a place](#how-it-sounds), [make one](#making-a-part-of-your-own), [other names](#other-names-and-what-there-is-not), [a room step by step](#a-room-step-by-step).

## Ground and the signs of a map

These are no parts but signs in the map of a room, see [rooms](lands.md#rooms): rock and slopes `# & @ /`, stairs of `#`, built walls `= % +`, boards one can jump through `-` `_` (tap Down to drop), ropes `|` `!`, ladders `$`, thorns or spikes `^`, still water `~`, the wall behind `.`, open sky `:`, hidden corners `?` `,`.

| part                                                                                                        | what it is for                                                                                                                                    | from                    |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| [`at`](parts/moving.md#what-holds-for-all-of-them)                                                          | sets things down by column and row instead of by a letter in a map                                                                                | `place.js`              |
| [a floor that is not flat](parts/strange.md#floor)                                                          | `floor` of a kind of your own: a hill that breathes, a hull, the back of something large                                                          |                         |
| [`piece`](parts/moving.md#piece)                                                                            | a solid piece of the land that moves with all that is in it: a carriage, a storey, a raft, a wall that slides, a drawbridge that goes up and down | `parts/pieces/index.js` |
| [`spotOf`](parts/moving.md#piece), [`runClock`](parts/moving.md#piece), [`setClock`](parts/moving.md#piece) | where something in a piece is now; one clock for many pieces, forwards and backwards: a falling tower, a ring of carriages                        | `parts/pieces/index.js` |

## Something she can stand on that moves

| part                                      | what it is for                                                                                                      | from                       |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| [`lift`](parts/moving.md#lift)            | platform on a path: elevator, ferry over a gap, bridge that comes down; by itself, by a signal or when she steps on | `parts/movers/lift.js`     |
| [`pan`](parts/moving.md#pan)              | floor on chains that rises and sinks with the weight on it: a scale, a balance, a counterweight                     | `parts/movers/pan.js`      |
| [`walker`](parts/moving.md#walker)        | floor that goes only as she behaves: while she walks, while she sits, while nobody looks                            | `parts/movers/walker.js`   |
| [`bob`](parts/moving.md#bob)              | floor at the end of a long rod that she swings herself with left and right                                          | `parts/movers/bob.js`      |
| [`pendulum`](parts/moving.md#pendulum)    | platform that swings by itself                                                                                      | `parts/movers/pendulum.js` |
| [`wheel`](parts/moving.md#wheel)          | big wheel with platforms that stay level: a mill wheel, a paddle wheel                                              | `parts/movers/wheel.js`    |
| [`seesaw`](parts/moving.md#seesaw)        | plank on a stone; a load that falls on one end throws whoever stands on the other                                   | `parts/movers/seesaw.js`   |
| [`crumble`](parts/moving.md#crumble)      | boards that shake, fall and come back: a rotten bridge                                                              | `parts/movers/crumble.js`  |
| [`belt`](parts/moving.md#belt)            | conveyor belt, also through a hole too low for her                                                                  | `parts/currents/belt.js`   |
| [`paddles`](parts/life.md#paddles)        | endless chain of pails, a paternoster: she jumps on and off                                                         | `parts/rides/index.js`     |
| [`snail`](parts/life.md#snail)            | crawls over floors, walls and roofs and carries her on its house                                                    | `parts/creatures/index.js` |
| [`snake`](parts/life.md#snake)            | a travelling bridge made of squares                                                                                 | `parts/creatures/index.js` |
| [`spider`](parts/life.md#spider)          | comes down from the roof in the dark and takes her up on its back                                                   | `parts/creatures/index.js` |
| [`heron`](parts/life.md#heron)            | follows behind her back and is a post she can stand on while she looks                                              | `parts/creatures/index.js` |
| [`crab`](parts/life.md#crab)              | lives in a load, its roof is a step that walks                                                                      | `parts/creatures/index.js` |
| [`selection`](parts/strange.md#selection) | a piece with a dashed line round it that she slides along, square by square, as a step                              | `parts/oddities/fallen.js` |
| [`big`](parts/strange.md#big)             | a great square, five by five, that she sits on and that flies home with her                                         | `parts/squares/big.js`     |

## Something that takes her far

A ride has two ends and is called from either. All of them take `to`, see [rides](parts/life.md#rides).

| part                                                           | what it is for                                                                              | from                    |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------- |
| [`cart`](parts/life.md#cart)                                   | mine cart on rails, with bells to reach for and beams to duck under                         | `parts/rides/index.js`  |
| [`bucket`](parts/life.md#bucket)                               | tub on a chain up and down a shaft, a well                                                  | `parts/rides/index.js`  |
| [`ropeway`](parts/life.md#ropeway)                             | basket on a cable, a cable car                                                              | `parts/rides/index.js`  |
| [`zip`](parts/life.md#zip)                                     | coat hanger on a slanting rope: fast down, slowly up                                        | `parts/rides/index.js`  |
| [`pole`](parts/life.md#pole)                                   | brass pole through a floor, both ways                                                       | `parts/rides/index.js`  |
| [`slide`](parts/life.md#slide)                                 | chute, down only, or with a rope to climb back                                              | `parts/rides/index.js`  |
| [`flume`](parts/life.md#flume)                                 | log in running water, down only                                                             | `parts/rides/index.js`  |
| [`tube`](parts/life.md#tube)                                   | pipe that sucks a capsule through, round any corner                                         | `parts/rides/index.js`  |
| [`boat`](parts/life.md#boat)                                   | rows over water between two shores and rises with it                                        | `parts/rides/index.js`  |
| [`balloon`](parts/life.md#balloon)                             | basket under a balloon, with a stop halfway; its flame can light things                     | `parts/rides/index.js`  |
| [`bird`](parts/life.md#bird)                                   | a heron as tall as a gate, with a saddle                                                    | `parts/rides/index.js`  |
| [`leaf`](parts/life.md#leaf)                                   | leaf as large as a bed that sinks to the ground with her                                    | `parts/rides/index.js`  |
| [`tunnel`](parts/life.md#tunnel)                               | a mole's way through the earth between two hills                                            | `parts/rides/index.js`  |
| [`ride`](parts/life.md#rides), [`summon`](parts/life.md#rides) | a vehicle of your own on a line; calls a ride from somewhere else, with a lever or a person | `parts/rides/index.js`  |
| [`moleStop`](parts/life.md#molestop)                           | stop of the moles: fast travel between lands under the ground                               | `parts/travel/index.js` |
| [`flagpole`](parts/life.md#flagpole)                           | stop of the balloon: she hoists her flag and it comes                                       | `parts/travel/index.js` |
| [`platform`](parts/life.md#platform)                           | station with a signal arm where the coach stops                                             | `parts/travel/index.js` |
| [a hall without an end](parts/strange.md#shift)                | `w.shift`: also a door that leads back into the same room                                   |                         |

## Something that throws her up or lets her swing

| part                                 | what it is for                                                                                            | from                       |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------- |
| [`spring`](parts/moving.md#spring)   | bounces her each time she lands: a trampoline, a mattress, a mushroom                                     | `parts/movers/spring.js`   |
| [`swing`](parts/moving.md#swing)     | rope with a knot that she catches and drives, jumps off with all its speed                                | `parts/movers/swing.js`    |
| [`thermal`](parts/moving.md#thermal) | column of warm air that lifts her under the open umbrella                                                 | `parts/currents/winds.js`  |
| [`draft`](parts/moving.md#draft)     | fan or grating that blows light things up, and her when she glides                                        | `parts/currents/draft.js`  |
| [`frog`](parts/life.md#frog)         | size 2 is a toad whose back throws her eight squares up; size 1 croaks when all is still, leaps to a tune | `parts/creatures/index.js` |
| [`web`](parts/life.md#web)           | lying it is a net that throws her up, upright a wall that burns                                           | `parts/creatures/index.js` |
| [`mole`](parts/life.md#mole)         | molehill that tosses her up, and sends a load through the earth to its next hill                          | `parts/creatures/index.js` |

## Something to carry, push or put down

She carries one thing, on her head. See [loads](parts/moving.md#loads) for what all of them do.

| part                                   | what it is for                                                                                   | from                       |
| -------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------- |
| [`crate`](parts/moving.md#crate)       | wooden box: a step, a weight of 1, a raft that floats                                            | `parts/loads/crate.js`     |
| [`barrel`](parts/moving.md#barrel)     | rolls away when she walks into it, and downhill                                                  | `parts/loads/barrel.js`    |
| [`ball`](parts/moving.md#ball)         | three squares high: she pushes it, or rides on it like on a rolling boulder                      | `parts/loads/ball.js`      |
| [`stone`](parts/moving.md#stone)       | weighs 2, sinks, breaks weak walls and floors                                                    | `parts/loads/stone.js`     |
| [`hatbox`](parts/moving.md#hatbox)     | a hedgehog sleeps in it and wakes from noise                                                     | `parts/loads/hatbox.js`    |
| [`chair`](parts/moving.md#chair)       | a seat, for her or for somebody of the land                                                      | `parts/loads/chair.js`     |
| [`gnome`](parts/moving.md#gnome)       | a garden gnome that always faces her                                                             | `parts/loads/gnome.js`     |
| [`jar`](parts/moving.md#jar)           | glass jar that breaks and spills when thrown                                                     | `parts/loads/jar.js`       |
| [`lantern`](parts/moving.md#lantern)   | light to carry, hang up or put down                                                              | `parts/loads/lantern.js`   |
| [`loaf`](parts/moving.md#loaf)         | bread, so light that a fan lifts it; bait for a goat                                             | `parts/loads/loaf.js`      |
| [`roadsign`](parts/moving.md#roadsign) | a signpost that points home wherever it is                                                       | `parts/loads/roadsign.js`  |
| [`rest`](parts/moving.md#rest)         | a place that waits for one certain load and sets a signal: a shrine, a niche, a hook, a pedestal | `parts/loads/rest.js`      |
| [`load`](parts/moving.md#load)         | a load of your own: another look, weight, what it does when it lands                             | `parts/loads/load.js`      |
| [`lay`](parts/moving.md#load)          | lays a load on a thing from your own rules, also while both are asleep                           | `parts/loads/holders.js`   |
| [`square`](parts/strange.md#square)    | a loose square of the page that runs after her, and can be carried and thrown as well            | `parts/squares/square.js`  |
| [`hedgehog`](parts/life.md#hedgehog)   | rolls up, and she rolls it before her onto a light plate                                         | `parts/creatures/index.js` |

## Something that switches

All set a signal with `sets`. What answers says `when`.

| part                                                                        | what it is for                                                               | from                         |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------- |
| [`lever`](parts/moving.md#lever)                                            | on and off with E; levers with the same signal move together                 | `parts/switches/lever.js`    |
| [`button`](parts/moving.md#button)                                          | on for some seconds: a timer, a race against a gate                          | `parts/switches/button.js`   |
| [`cord`](parts/moving.md#cord)                                              | pulled from the roof, with E or in a jump: a bell pull                       | `parts/switches/cord.js`     |
| [`plate`](parts/moving.md#plate)                                            | pressure plate, down while enough weight rests on it                         | `parts/switches/plate.js`    |
| [`valve`](parts/moving.md#valve)                                            | wheel she turns by holding E: a crank, a tap                                 | `parts/switches/valve.js`    |
| [`dial`](parts/moving.md#dial)                                              | drum with pictures: a combination lock of several of them                    | `parts/switches/dial.js`     |
| [`drawSnail`](parts/life.md#snail)                                          | paints the snail alone, for a kind that goes a way of its own                | `parts/creatures/snail.js`   |
| [`picture`](parts/moving.md#picture), [`pictures`](parts/moving.md#picture) | draws the pictures of the dials anywhere, as a clue on a wall                | `parts/switches/pictures.js` |
| [`order`](parts/moving.md#order)                                            | signals in the right order, with lamps that count; a wrong one puts them out | `parts/switches/logic.js`    |
| [`all`](parts/moving.md#all)                                                | one signal once several others hold: this and that                           | `parts/switches/logic.js`    |
| [`wire`](parts/moving.md#wire)                                              | line along the wall that shows what belongs to what                          | `parts/switches/wire.js`     |
| [`brazier`](parts/water-light-sky.md#brazier)                               | a fire that is a switch: torches that have to be lit                         | `parts/fire/brazier.js`      |
| [`rest`](parts/moving.md#rest)                                              | a load in its place as a switch: a key that is no key                        | `parts/loads/rest.js`        |
| [`sings`](parts/strange.md#sings)                                           | notes in the right order as a switch                                         | `parts/tapes/sings.js`       |
| [`listener`](parts/strange.md#listener)                                     | a sound or a tune as a switch: hears a bell, a croak, a song                 | `parts/tapes/listener.js`    |
| [`socket`](parts/moving.md#socket)                                          | power through the cable as a switch or a battery                             | `parts/sockets/socket.js`    |
| [`keyhole`](parts/strange.md#keyhole)                                       | wound up with her key, runs for some seconds: a clockwork                    | `parts/instruments/index.js` |
| [`signaller`](parts/life.md#signaller)                                      | a lamp far off that counts knocks and is satisfied by the right number       | `behind/index.js`            |

## Something that opens, or is in the way

| part                                            | what it is for                                                                                     | from                         |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------- |
| [`gate`](parts/moving.md#gate)                  | slides away while its signal is on: a portcullis, bars, a sluice; never squeezes anybody           | `parts/gates/gate.js`        |
| [`door`](parts/moving.md#door)                  | opened with E: a shortcut that opens from one side only, a locked door, a door that answers knocks | `parts/gates/door.js`        |
| [`hatch`](parts/moving.md#hatch)                | two flaps in a floor that fall open, by a signal or by hand: a trapdoor                            | `parts/gates/hatch.js`       |
| [`coil`](parts/moving.md#coil)                  | a rope rolled up on an edge or under a roof, let down for good: a way back up                      | `parts/gates/coil.js`        |
| [`cracked`](parts/moving.md#cracked)            | weak wall or floor, broken for good by a stone or a boar                                           | `parts/gates/cracked.js`     |
| [`smash`](parts/moving.md#cracked)              | breaks such a place from a rule of your own                                                        | `parts/gates/cracked.js`     |
| [`knockable`](parts/moving.md#knockable)        | makes something painted answer to knocking: a wardrobe, the side of a coach                        | `parts/gates/knocks.js`      |
| [`weatherDoor`](parts/moving.md#weatherdoor)    | stone door that opens to rain, snow or wind                                                        | `parts/gates/weatherdoor.js` |
| [`icicles`](parts/moving.md#icicles)            | curtain of ice that breaks when she runs into it                                                   | `parts/movers/icicles.js`    |
| [`burnable`](parts/water-light-sky.md#burnable) | brambles, a rope, a web, paper: burns away for good                                                | `parts/fire/burnable.js`     |
| [`rings`](parts/strange.md#rings)               | something that hums and gives way when she strikes her tuning fork                                 | `parts/instruments/index.js` |
| [`boar`](parts/life.md#boar)                    | charges at whatever is loud and breaks what stands behind it                                       | `parts/creatures/index.js`   |
| [`goat`](parts/life.md#goat)                    | fills a doorway until something to eat lies elsewhere                                              | `parts/creatures/index.js`   |
| [`goose`](parts/life.md#goose)                  | pushes her back, but can be jumped over                                                            | `parts/creatures/index.js`   |
| [`gapDoor`](parts/strange.md#gapdoor)           | a door that never opens; somebody looks back through the slit                                      | `parts/oddities/signs.js`    |

## Water

Still water is `~` in the map, see [which water](parts/water-light-sky.md#which-water).

| part                                                         | what it is for                                                                                                                          | from                       |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| [`basin`](parts/water-light-sky.md#basin)                    | a pit that fills and empties with signals: a lock, a cistern, a flood that lifts a crate                                                | `parts/currents/basin.js`  |
| [`vessel`](parts/water-light-sky.md#vessel)                  | water over one or more rooms whose level the land decides; with a current, with ice, with two sides, or as a ball that hangs in the air | `parts/water/vessel.js`    |
| [`pour`](parts/water-light-sky.md#pour)                      | water that falls from a pipe or the roof: a jet, a waterfall that puts out fire                                                         | `parts/currents/pour.js`   |
| [`mirror`](parts/water-light-sky.md#mirror)                  | reflection in the water; it may show something that is not there                                                                        | `parts/water/mirror.js`    |
| [ice](parts/water-light-sky.md#ice)                          | `ice` of a `vessel`: a pond that freezes over and bears her                                                                             |                            |
| [`gapFall`](parts/strange.md#gapfall)                        | a waterfall with one dry square in it, painted only                                                                                     | `parts/oddities/light.js`  |
| [`fish`](parts/life.md#fish)                                 | a shoal that gathers round her and points                                                                                               | `parts/creatures/index.js` |
| [`eel`](parts/life.md#eel)                                   | comes to a tune and gives power while it is there                                                                                       | `parts/creatures/index.js` |
| [`otter`](parts/life.md#otter), [`duck`](parts/life.md#duck) | swimmers without a task                                                                                                                 | `parts/creatures/index.js` |

## Fire

| part                                                                                                                                                                                                               | what it is for                                                                           | from                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | -------------------------- |
| [`campfire`](parts/water-light-sky.md#campfire)                                                                                                                                                                    | where she rests and the game goes on from: a checkpoint; hours pass while she sits there | `parts/fire/campfire.js`   |
| [`brazier`](parts/water-light-sky.md#brazier)                                                                                                                                                                      | basket, bowl or torch that burns and sets a signal                                       | `parts/fire/brazier.js`    |
| [`wick`](parts/water-light-sky.md#wick)                                                                                                                                                                            | fuse that carries a flame along a path                                                   | `parts/fire/wick.js`       |
| [`burnable`](parts/water-light-sky.md#burnable)                                                                                                                                                                    | something that burns away                                                                | `parts/fire/burnable.js`   |
| [`taper`](parts/life.md#taper)                                                                                                                                                                                     | a candle that wind blows out                                                             | `parts/creatures/index.js` |
| [`stick`](parts/water-light-sky.md#stick)                                                                                                                                                                          | the burning stick she takes from a fire                                                  | `gear/stick.js`            |
| [`spread`](parts/water-light-sky.md#something-of-your-own-that-burns), [`tinder`](parts/water-light-sky.md#something-of-your-own-that-burns), [`flame`](parts/water-light-sky.md#something-of-your-own-that-burns) | fire in a part of your own                                                               | `parts/fire/flames.js`     |

## Light and dark

| part                                                                                                                | what it is for                                                                                     | from                         |
| ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------- |
| [`lamp`](parts/water-light-sky.md#lamp)                                                                             | every lamp that hangs, stands or sits on a wall, with moods: flickers, is shy, goes on by a signal | `parts/lamps/lamp.js`        |
| [`glow`](parts/water-light-sky.md#glow)                                                                             | moss, mushrooms, crystals, a firefly that shine                                                    | `parts/lamps/glow.js`        |
| [`window`](parts/water-light-sky.md#window)                                                                         | a lit window with somebody behind the curtain; E knocks                                            | `parts/lamps/window.js`      |
| [`lantern`](parts/water-light-sky.md#lantern)                                                                       | the light she carries                                                                              | `parts/loads/lantern.js`     |
| [`squareLamp`](parts/strange.md#squarelamp)                                                                         | a lamp with square light                                                                           | `parts/oddities/light.js`    |
| [`fed`](parts/moving.md#fed)                                                                                        | row of lamps in cages that come on one after another: it shows that something works                | `parts/sockets/fed.js`       |
| [`lensRing`](parts/strange.md#lensring)                                                                             | ring that turns light into a beam she aims                                                         | `parts/instruments/index.js` |
| [`beam`](parts/strange.md#lensring), [`beamAt`](parts/strange.md#lensring), [`turnBeam`](parts/strange.md#lensring) | a ray of light in a part of your own                                                               | `parts/instruments/index.js` |
| [`fireflies`](parts/life.md#fireflies)                                                                              | light a dark room and follow whoever sat with them                                                 | `parts/creatures/index.js`   |
| [`moths`](parts/life.md#moths)                                                                                      | follow the nearest light, also hers                                                                | `parts/creatures/index.js`   |
| [the dark](parts/water-light-sky.md#dark)                                                                           | how dark a room is, a field of the room                                                            |                              |

## Hour, weather and wind

| part                                                         | what it is for                                                                                                               | from                        |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| [hour, weather](parts/water-light-sky.md#whour-and-wweather) | `w.hour()` and `w.weather()`: what time it is and whether it rains or snows, for any `when`: `(w) => w.weather() === 'rain'` |                             |
| [`sky`](parts/water-light-sky.md#sky)                        | a land with a weather, an hour or stars of its own                                                                           |                             |
| [to make it rain](parts/water-light-sky.md#wsky)             | `w.sky.setWeather('rain', 60)` and `w.sky.setHour(22)`: rain, wind, fog, snow, a storm or an hour by order                   |                             |
| [4:04](parts/water-light-sky.md#beat)                        | `beat`: what a land does once a night at 4:04                                                                                |                             |
| [`gust`](parts/moving.md#gust)                               | wind over open ground that carries her umbrella                                                                              | `parts/currents/winds.js`   |
| [`thermal`](parts/moving.md#thermal)                         | warm air that rises                                                                                                          | `parts/currents/winds.js`   |
| [`draft`](parts/moving.md#draft)                             | a fan, up, down or to the side                                                                                               | `parts/currents/draft.js`   |
| [`washing`](parts/moving.md#washing)                         | clothes on a line that show the wind                                                                                         | `parts/currents/washing.js` |
| [`fogfield`](parts/strange.md#fogfield)                      | fog in a room that lamps open                                                                                                | `screen/effects.js`         |
| [`stuckRain`](parts/strange.md#stuckrain)                    | rain that hangs in the air until she moves                                                                                   | `parts/oddities/stuck.js`   |
| [`skySquare`](parts/life.md#skysquare)                       | a square of weather to take along, for a `weatherDoor`                                                                       | `parts/finds/skysquare.js`  |

## Somebody who lives there

| part                                                                                        | what it is for                                                                                                                                               | from                    |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| [`person`](parts/life.md#person)                                                            | anybody: stands or sits, works, talks, wants something, trades, has a day with places and hours. Dialogue, a wish (a quest), gifts and moods are its options | `parts/folk/person.js`  |
| [`looks`](parts/life.md#looks)                                                              | all the faces there are: ferryman, postman, beekeeper, clockmaker, diver, mole, bear, twins, children and sixty more                                         | `parts/folk/index.js`   |
| [`folk`](parts/life.md#folk)                                                                | draws somebody no list has                                                                                                                                   | `parts/folk/folk.js`    |
| [`letterFor`](parts/life.md#letterfor)                                                      | where a letter to somebody ends up; what opens by a letter                                                                                                   | `parts/folk/person.js`  |
| [`keepsakeFor`](parts/life.md#keepsakefor)                                                  | the same for a thing she brings somebody                                                                                                                     | `parts/folk/person.js`  |
| [`bagOf`](parts/life.md#bagof-and-handover), [`handOver`](parts/life.md#bagof-and-handover) | the postman's bag                                                                                                                                            | `parts/folk/person.js`  |
| [`girlThen`](parts/life.md#girlthen)                                                        | the other girl on the old page, who waves                                                                                                                    | `parts/finds/girl.js`   |
| [`bygone`](parts/strange.md#bygone)                                                         | somebody who lived here once, only to be seen through the handheld                                                                                           | `parts/tapes/bygone.js` |
| [`somebody`](parts/life.md#somebody)                                                        | a small figure far off with something to do                                                                                                                  | `behind/index.js`       |
| [`window`](parts/water-light-sky.md#window)                                                 | somebody behind a curtain                                                                                                                                    | `parts/lamps/window.js` |

## Animals

All from `parts/creatures/index.js`. Which one for which task stands [here](parts/life.md#which-one).

| part                                                                                                                                                                                                                   | what it is for                                                                  | from                       |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------- |
| [`mouse`](parts/life.md#mouse)                                                                                                                                                                                         | steals light things, runs home through a hole one square high, rests on a plate | `parts/creatures/index.js` |
| [`mole`](parts/life.md#mole)                                                                                                                                                                                           | sends a load through the earth                                                  | `parts/creatures/index.js` |
| [`digger`](parts/life.md#digger)                                                                                                                                                                                       | a mole who works only while she looks away                                      | `parts/creatures/index.js` |
| [`magpie`](parts/life.md#magpie)                                                                                                                                                                                       | takes what shines, and trades                                                   | `parts/creatures/index.js` |
| [`frog`](parts/life.md#frog)                                                                                                                                                                                           | frog or toad: croaks, leaps to a tune, bounces her                              | `parts/creatures/index.js` |
| [`bats`](parts/life.md#bats)                                                                                                                                                                                           | a cluster under the roof that noise sends across; its wind blows out flames     | `parts/creatures/index.js` |
| [`moths`](parts/life.md#moths)                                                                                                                                                                                         | a cloud that follows light and can rest on a place                              | `parts/creatures/index.js` |
| [`fireflies`](parts/life.md#fireflies)                                                                                                                                                                                 | a swarm that shines                                                             | `parts/creatures/index.js` |
| [`snail`](parts/life.md#snail)                                                                                                                                                                                         | a slow lift along walls and roofs                                               | `parts/creatures/index.js` |
| [`hedgehog`](parts/life.md#hedgehog)                                                                                                                                                                                   | rolls up                                                                        | `parts/creatures/index.js` |
| [`boar`](parts/life.md#boar)                                                                                                                                                                                           | charges at noise                                                                | `parts/creatures/index.js` |
| [`spider`](parts/life.md#spider), [`web`](parts/life.md#web)                                                                                                                                                           | a lift in the dark; a net or a wall of threads                                  | `parts/creatures/index.js` |
| [`eel`](parts/life.md#eel)                                                                                                                                                                                             | power, called by a tune                                                         | `parts/creatures/index.js` |
| [`fish`](parts/life.md#fish)                                                                                                                                                                                           | a shoal that points                                                             | `parts/creatures/index.js` |
| [`heron`](parts/life.md#heron)                                                                                                                                                                                         | a post while she looks, nearer when she does not                                | `parts/creatures/index.js` |
| [`crab`](parts/life.md#crab)                                                                                                                                                                                           | changes its house                                                               | `parts/creatures/index.js` |
| [`owl`](parts/life.md#owl)                                                                                                                                                                                             | stares at what she has missed: a hint                                           | `parts/creatures/index.js` |
| [`goat`](parts/life.md#goat)                                                                                                                                                                                           | stands in the doorway, eats paper                                               | `parts/creatures/index.js` |
| [`cat`](parts/life.md#cat)                                                                                                                                                                                             | always on the other side, comes to her lap and to warmth                        | `parts/creatures/index.js` |
| [`beetles`](parts/life.md#beetles)                                                                                                                                                                                     | carry a picture together, square by square                                      | `parts/creatures/index.js` |
| [`skip`](parts/life.md#skip)                                                                                                                                                                                           | a bird that is suddenly elsewhere, with whatever sits round it: a teleporter    | `parts/creatures/index.js` |
| [`snake`](parts/life.md#snake)                                                                                                                                                                                         | a bridge of squares that travels                                                | `parts/creatures/index.js` |
| [`flock`](parts/life.md#flock)                                                                                                                                                                                         | many small ones that sit down on something and weigh on it                      | `parts/creatures/index.js` |
| [`duck`](parts/life.md#duck), [`goose`](parts/life.md#goose), [`pigeon`](parts/life.md#pigeon), [`puffin`](parts/life.md#puffin)                                                                                       | fowl; `dye: life.dove`, and jay, jackdaw and snowy owl as other coats           | `parts/creatures/index.js` |
| [`hare`](parts/life.md#hare), [`squirrel`](parts/life.md#squirrel), [`sheep`](parts/life.md#sheep), [`dog`](parts/life.md#dog), [`otter`](parts/life.md#otter)                                                         | to live there; a dog may follow her, a hare in the coat of a rabbit has a den   | `parts/creatures/index.js` |
| [`hush`](parts/life.md#hush)                                                                                                                                                                                           | makes all animals near a place fall silent                                      | `parts/creatures/index.js` |
| [`coats`](parts/life.md#which-one), [`jay`](parts/life.md#which-one), [`jackdaw`](parts/life.md#which-one), [`snowy`](parts/life.md#which-one), [`rabbit`](parts/life.md#which-one), [`dove`](parts/life.md#which-one) | other colours for animals, given as `dye`                                       | `parts/creatures/index.js` |

## Something that lives in the distance

Behind `:` squares, or nearer than she is. All from `behind/index.js`, see [behind and in front](parts/life.md#behind-and-in-front).

| part                                                                                                                                                                                                                                                                                                                                                                          | what it is for                                                                                                                               | from              |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| [`withBackdrop`](parts/life.md#withbackdrop)                                                                                                                                                                                                                                                                                                                                  | wraps a land and gives it distance: layers, actors, front                                                                                    | `behind/index.js` |
| [`hollow`](parts/life.md#layers), [`cavern`](parts/life.md#layers), [`rockface`](parts/life.md#layers), [`roots`](parts/life.md#layers), [`fog`](parts/life.md#layers), [`hills`](parts/life.md#layers), [`woods`](parts/life.md#layers), [`sea`](parts/life.md#layers), [`clouds`](parts/life.md#layers), [`ruins`](parts/life.md#layers), [`viaduct`](parts/life.md#layers) | layers: air, caves, a wall of rock, hanging roots, fog, hills with trees, a forest, a sea with cliffs, clouds, ruins, a bridge for the train | `behind/index.js` |
| [`works`](parts/life.md#layers), [`city`](parts/life.md#layers), [`clockwork`](parts/life.md#layers), [`shelves`](parts/life.md#layers), [`squares`](parts/life.md#layers), [`page`](parts/life.md#layers), [`noise`](parts/life.md#layers)                                                                                                                                   | layers: tanks and pipes, a town with lit windows, turning wheels, endless shelves, an unfinished distance, writing, grains                   | `behind/index.js` |
| [`airs`](parts/life.md#layers)                                                                                                                                                                                                                                                                                                                                                | ready colours for layers: deep, dusk, ember, moss, high                                                                                      | `behind/index.js` |
| [`sleeper`](parts/life.md#sleeper), [`eyes`](parts/life.md#eyes), [`copycat`](parts/life.md#copycat), [`wanderer`](parts/life.md#wanderer)                                                                                                                                                                                                                                    | a face in the rock; eyes in the dark; somebody who does what she does; somebody with a lantern                                               | `behind/index.js` |
| [`lanternFar`](parts/life.md#lanternfar)                                                                                                                                                                                                                                                                                                                                      | a lamp far off that answers when she sits                                                                                                    | `behind/index.js` |
| [`perchers`](parts/life.md#perchers), [`far.flock`](parts/life.md#farflock)                                                                                                                                                                                                                                                                                                   | birds on a wire that all look at her; shoals and flocks                                                                                      | `behind/index.js` |
| [`gardener`](parts/life.md#gardener), [`far.door`](parts/life.md#fardoor), [`shyworks`](parts/life.md#shyworks), [`tableau`](parts/life.md#tableau)                                                                                                                                                                                                                           | a plant that grows, a door that opens wider, a machine that works, a scene that changes with every visit                                     | `behind/index.js` |
| [`windows`](parts/life.md#windows), [`blackout`](parts/life.md#blackout), [`dropout`](parts/life.md#dropout)                                                                                                                                                                                                                                                                  | lit windows that go dark; a whole town; a square that falls out of the distance                                                              | `behind/index.js` |
| [`stilt`](parts/life.md#stilt-and-strider), [`strider`](parts/life.md#stilt-and-strider), [`leviathan`](parts/life.md#leviathan)                                                                                                                                                                                                                                              | the heron on long legs; a village swimming by                                                                                                | `behind/index.js` |
| [`train`](parts/life.md#train), [`threader`](parts/life.md#threader), [`passing`](parts/life.md#passing)                                                                                                                                                                                                                                                                      | a train; something long from hole to hole; whatever you paint passing by                                                                     | `behind/index.js` |
| [`far.arrow`](parts/life.md#fararrow-and-cursor), [`cursor`](parts/life.md#fararrow-and-cursor)                                                                                                                                                                                                                                                                               | the pointer of a mouse in the sky, once a day                                                                                                | `behind/index.js` |
| [`beast`](parts/life.md#beast-and-legs), [`legs`](parts/life.md#beast-and-legs), [`far.leaves`](parts/life.md#farleaves), [`bough`](parts/life.md#bough-farspider-drops), [`far.spider`](parts/life.md#bough-farspider-drops), [`drops`](parts/life.md#bough-farspider-drops)                                                                                                 | before the picture, nearer than she is                                                                                                       | `behind/index.js` |
| [`apart`](parts/life.md#stilt-and-strider), [`taken`](parts/life.md#stilt-and-strider)                                                                                                                                                                                                                                                                                        | for a land with a heron of its own: there is only one at a time                                                                              | `behind/index.js` |

## Something to read

Words are written by the writer into `texts.js`, never by you.

| part                                                                     | what it is for                                                             | from                        |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------- | --------------------------- |
| [`sign`](parts/life.md#sign)                                             | read by standing there: a signpost, a board, a hanging sign                | `parts/notes/sign.js`       |
| [`label`](parts/life.md#label)                                           | the name of a thing: a tag, a card                                         | `parts/notes/label.js`      |
| [`carving`](parts/life.md#carving)                                       | words cut into the wall, may glow                                          | `parts/notes/carving.js`    |
| [`poster`](parts/life.md#poster)                                         | large and coloured, with a picture                                         | `parts/notes/poster.js`     |
| [`blackboard`](parts/life.md#blackboard)                                 | chalk, on a stand or a wall                                                | `parts/notes/blackboard.js` |
| [`note`](parts/life.md#note)                                             | a paper to take along: a letter, a clue, a page of a diary or of the books | `parts/notes/note.js`       |
| [`journal`](parts/life.md#journal)                                       | several papers bound together                                              | `text/pages.js`             |
| [`book`](parts/life.md#book)                                             | read where it lies, on a stand or a shelf                                  | `parts/notes/book.js`       |
| [`drawn`](parts/life.md#drawings-on-paper)                               | puts drawings to papers; what the pen can do                               | `text/pages.js`             |
| [`paperOf`](parts/life.md#journal), [`collected`](parts/life.md#journal) | which papers she has read                                                  | `text/pages.js`             |
| [`heightMarks`](parts/life.md#heightmarks)                               | a doorpost with a stroke for each year                                     | `parts/notes/heights.js`    |
| [`small`](parts/look-and-sound.md#small)                                 | a map, a model or a window that shows a place as it is now, with her on it | `parts/views/small.js`      |

## Something to find, or to be given

| part                                                           | what it is for                                                                              | from                       |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------- |
| [`find`](parts/life.md#find)                                   | a small treasure of the land: a key, a coin, a feather. Also as a reward in a secret corner | `parts/finds/find.js`      |
| [`odd`](parts/life.md#odd)                                     | the one odd thing each land has                                                             | `parts/finds/odd.js`       |
| [`plinth`](parts/life.md#plinth)                               | shows an odd thing under glass, for a museum                                                | `parts/finds/plinth.js`    |
| [`shelf`](parts/life.md#shelf)                                 | a shelf that fills with her finds                                                           | `parts/finds/shelf.js`     |
| [`gift`](parts/life.md#gift)                                   | one of her tools: umbrella, cable, handheld                                                 | `parts/finds/gift.js`      |
| [`skySquare`](parts/life.md#skysquare)                         | a square of weather                                                                         | `parts/finds/skysquare.js` |
| [`tape`](parts/strange.md#tape)                                | a cartridge with a tune                                                                     | `parts/tapes/tape.js`      |
| [`square`](parts/strange.md#square)                            | a loose square that belongs into a hole                                                     | `parts/squares/square.js`  |
| [`cup`](parts/life.md#cup), [`setting`](parts/life.md#setting) | a cup somebody has left; a table laid for two                                               | `parts/finds/cup.js`       |
| [`done`](parts/life.md#done)                                   | the ring and the sound of something finished for good: end every puzzle with it             | `parts/finds/done.js`      |

## Secrets, and ground that changes

| part                                                                          | what it is for                                                                 | from                         |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------- |
| [hidden corners](parts/strange.md#veils)                                      | secret rooms and secret passages behind rock that looks solid                  |                              |
| [pages](parts/strange.md#pages)                                               | another version of a room: the lever that turns it, day and night, dream       |                              |
| [to change a page](parts/strange.md#change)                                   | `w.change` writes what pages read and keeps her out of the rock                |                              |
| [to rewrite squares](parts/strange.md#put)                                    | `w.plane.put` changes squares for good: a wall that opens, a bridge that stays |                              |
| [the old page](parts/strange.md#the-old-page)                                 | what was here once, seen and walked on through the handheld                    |                              |
| [`hole`](parts/strange.md#hole)                                               | the clean cut a loose square is missing from; opens things when it is filled   | `parts/squares/hole.js`      |
| [`outline`](parts/strange.md#outline), [`outlined`](parts/strange.md#outline) | a white line that is there once she pours ink into it: a step, a bridge        | `parts/instruments/index.js` |
| [`pour`](parts/strange.md#outline), [`drain`](parts/strange.md#outline)       | fills or empties an outline from a rule                                        | `parts/instruments/index.js` |
| [upside down](parts/strange.md#turn)                                          | `w.turn` lets her, a load or an animal fall the other way: walking on the roof |                              |
| [places that look the same](parts/strange.md#shift)                           | `w.shift` moves her unseen to a place that looks the same                      |                              |

## Something that is wrong with the world

One on a screen at most, see [oddities](parts/strange.md#oddities).

| part                                                                                                                                                                                                                   | what it is for                                                                                                  | from                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| [`copies`](parts/strange.md#copies)                                                                                                                                                                                    | the same thing several times; they bow when she passes one                                                      | `parts/oddities/copies.js`                           |
| [`lostPointer`](parts/strange.md#lostpointer)                                                                                                                                                                          | the pointer of a mouse in the grass that clicks something far away                                              | `parts/oddities/fallen.js`                           |
| [`loadingWell`](parts/strange.md#loadingwell)                                                                                                                                                                          | a well that fills while she sits by it                                                                          | `parts/oddities/fallen.js`                           |
| [`tooltip`](parts/strange.md#tooltip)                                                                                                                                                                                  | a yellow label that comes up after a while                                                                      | `parts/oddities/fallen.js`                           |
| [`wrongShadow`](parts/strange.md#wrongshadow), [`catShadow`](parts/strange.md#catshadow)                                                                                                                               | a shadow that is an arrow; a shadow without a cat                                                               | `parts/oddities/shadows.js`                          |
| [`oldMirror`](parts/strange.md#oldmirror)                                                                                                                                                                              | a mirror with her in it, a second late                                                                          | `parts/oddities/shadows.js`                          |
| [`lateTracks`](parts/strange.md#latetracks)                                                                                                                                                                            | footprints that come after her                                                                                  | `parts/oddities/shadows.js`                          |
| [`slippedTile`](parts/strange.md#slippedtile), [`swappedSign`](parts/strange.md#swappedsign), [`lostPicture`](parts/strange.md#lostpicture)                                                                            | a picture with one tile out of place; a sign with its halves swapped; a picture that never arrived              | `parts/oddities/signs.js`                            |
| [`scrollbar`](parts/strange.md#scrollbar)                                                                                                                                                                              | a picture longer than its frame                                                                                 | `parts/oddities/signs.js`                            |
| [`stuckClock`](parts/strange.md#stuckclock), [`stuckBird`](parts/strange.md#stuckbird)                                                                                                                                 | stand still until she sits with them                                                                            | `parts/oddities/signs.js`, `parts/oddities/stuck.js` |
| [`sameLeaf`](parts/strange.md#sameleaf)                                                                                                                                                                                | the same leaf falls again and again                                                                             | `parts/oddities/stuck.js`                            |
| [`zone`](parts/strange.md#zone)                                                                                                                                                                                        | one or more of the following effects in one spot; they also work for a whole room or land with `look.screen`    | `screen/zone.js`                                     |
| [`tear`](parts/strange.md#tear), [`ripple`](parts/strange.md#ripple), [`smear`](parts/strange.md#smear), [`mirror`](parts/strange.md#mirror), [`shuffled`](parts/strange.md#shuffled), [`rush`](parts/strange.md#rush) | rows that slide, the picture under water, wet paint, upside down, in the wrong order, running past              | `screen/effects.js`                                  |
| [`trails`](parts/strange.md#trails), [`late`](parts/strange.md#late), [`elsewhere`](parts/strange.md#elsewhere)                                                                                                        | what moves leaves pictures behind; what was there a moment ago; another part of the picture, as on a television | `screen/effects.js`                                  |
| [`mosaic`](parts/strange.md#mosaic)                                                                                                                                                                                    | coarse blocks that lamps make sharp                                                                             | `screen/effects.js`                                  |
| [`snow`](parts/strange.md#snow)                                                                                                                                                                                        | a dead channel, where only what moves can be seen                                                               | `screen/effects.js`                                  |
| [`tones`](parts/strange.md#tones), [`fourTones`](parts/strange.md#tones), [`blueprint`](parts/strange.md#tones), [`paper`](parts/strange.md#tones)                                                                     | a picture in few inks; the green of the handheld, white on blue, black and white                                | `screen/effects.js`                                  |
| [`missing`](parts/strange.md#missing), [`swapped`](parts/strange.md#swapped)                                                                                                                                           | one colour gone; colours in another order                                                                       | `screen/effects.js`                                  |

## Sounds, tunes and riddles for the ear

| part                                    | what it is for                                              | from                         |
| --------------------------------------- | ----------------------------------------------------------- | ---------------------------- |
| [`listener`](parts/strange.md#listener) | opens when it hears one sound to its end                    | `parts/tapes/listener.js`    |
| [`humming`](parts/strange.md#humming)   | something with a sound of its own that she can record       | `parts/tapes/humming.js`     |
| [`chime`](parts/strange.md#chime)       | a bell for E, or for a throw                                | `parts/tapes/chime.js`       |
| [`echo`](parts/strange.md#echo)         | a shell that says again what it heard, farther on           | `parts/tapes/echo.js`        |
| [`sings`](parts/strange.md#sings)       | voices in a row for a tune in the right order               | `parts/tapes/sings.js`       |
| [`tape`](parts/strange.md#tape)         | a tune to find                                              | `parts/tapes/tape.js`        |
| [`judge`](parts/strange.md#sings)       | how many notes of a round were right, in a part of your own | `parts/tapes/sings.js`       |
| [`rings`](parts/strange.md#rings)       | five dashes round what her fork can loosen                  | `parts/instruments/index.js` |
| [`tunes`](parts/strange.md#tunes)       | the songs of the world and their notes                      | `tunes.js`                   |
| [a note](parts/look-and-sound.md#wplay) | a note that belongs to a riddle, heard and seen: `w.play`   |                              |

## What wants a tool of hers

Never let the only way out need a tool she may not have, see [what her tools do](parts/moving.md#what-her-tools-do-to-all-this).

| part                                                                                                                  | what it is for                                          | from                                                 |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------- |
| [`socket`](parts/moving.md#socket)                                                                                    | where the cable goes in: a battery, a lamp, a machine   | `parts/sockets/socket.js`                            |
| [`ring`](parts/moving.md#ring)                                                                                        | a hook under the roof to throw the cable over and swing | `parts/sockets/ring.js`                              |
| [`exchange`](parts/moving.md#exchange)                                                                                | a telephone exchange with many sockets and pictures     | `parts/sockets/exchange.js`                          |
| [`handheld`](parts/strange.md#handheld)                                                                               | what the handheld shows, plays and records              | `gear/handheld.js`                                   |
| [`keyhole`](parts/strange.md#keyhole), [`lensRing`](parts/strange.md#lensring), [`outline`](parts/strange.md#outline) | for her key, her lens, her ink                          | `parts/instruments/index.js`                         |
| [`rings`](parts/strange.md#rings)                                                                                     | for her tuning fork                                     | `parts/instruments/index.js`                         |
| [`gust`](parts/moving.md#gust), [`thermal`](parts/moving.md#thermal), [`draft`](parts/moving.md#draft)                | for the umbrella                                        | `parts/currents/winds.js`, `parts/currents/draft.js` |

## How it looks

| part                                                                                                                                                                         | what it is for                                                                                        | from                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------- |
| [`look`](parts/look-and-sound.md#look)                                                                                                                                       | all fields of `look.js`: materials, back, passes, water, screen                                       |                        |
| [`earth`](parts/look-and-sound.md#earth), [`masonry`](parts/look-and-sound.md#masonry), [`timber`](parts/look-and-sound.md#timber), [`plate`](parts/look-and-sound.md#plate) | rock, bricks, planks and metal for the solid signs                                                    | `paint/matter.js`      |
| [`backing`](parts/look-and-sound.md#backing)                                                                                                                                 | the wall behind the rooms                                                                             | `paint/matter.js`      |
| [`tint`](parts/look-and-sound.md#a-material-of-your-own), [`speck`](parts/look-and-sound.md#a-material-of-your-own)                                                          | for a material of your own                                                                            | `paint/raster.js`      |
| [`fittings`](parts/look-and-sound.md#fittings)                                                                                                                               | makes boards, ropes, ladders and thorns visible: every look needs it                                  | `paint/fittings.js`    |
| [`growth`](parts/look-and-sound.md#growth)                                                                                                                                   | grass, roots, spikes and stones along the rock                                                        | `paint/fittings.js`    |
| [`torn`](parts/look-and-sound.md#torn-and-seams), [`seams`](parts/look-and-sound.md#torn-and-seams)                                                                          | uneven ends of walls in the open, and of one ground on another                                        | `paint/edges.js`       |
| [`layered`](parts/look-and-sound.md#layered-and-buried), [`buried`](parts/look-and-sound.md#layered-and-buried)                                                              | layers in deep rock, and things that lie in it                                                        | `paint/sunk.js`        |
| [the country of the old page](parts/look-and-sound.md#look)                                                                                                                  | `former`: what the handheld's window shows behind open air                                            |                        |
| [`clockChain`](parts/look-and-sound.md#fittings)                                                                                                                             | the chain of the clockwork for climbing squares, `fittings({ vine: clockChain })`                     | `paint/links.js`       |
| [`sling`](parts/look-and-sound.md#fittings)                                                                                                                                  | draws a rope in a pass of your own                                                                    | `paint/fittings.js`    |
| [`decor`](parts/look-and-sound.md#decor)                                                                                                                                     | furniture, a machine, a tree: anything that only stands there                                         | `paint/decor.js`       |
| [`toy`](parts/look-and-sound.md#toy)                                                                                                                                         | something small that answers E and is what it was before: a till that opens, a coat that shakes hands | `parts/toy.js`         |
| [`still`](parts/look-and-sound.md#still)                                                                                                                                     | a drawing made once, for use in `paint`                                                               | `paint/decor.js`       |
| [`small`](parts/look-and-sound.md#small)                                                                                                                                     | a picture of a place                                                                                  | `parts/views/small.js` |
| [behind and before all things](parts/look-and-sound.md#looklife-and-lookfront)                                                                                               | `look.life` and `look.front`: drawn every frame behind and before her                                 |                        |

## A place that is something by itself

| part                                             | what it is for                                                                     | from                        |
| ------------------------------------------------ | ---------------------------------------------------------------------------------- | --------------------------- |
| [`seat`](parts/look-and-sound.md#seat)           | somewhere to sit down and stay: a bench, a chair, the back of something that moves | `parts/places/seat.js`      |
| [`reached`](parts/look-and-sound.md#reached)     | a place that counts, for good, once she has stood or sat there                     | `parts/places/reached.js`   |
| [`overheard`](parts/look-and-sound.md#overheard) | voices from behind a wall or out of a pipe, one line after another                 | `parts/places/overheard.js` |
| [`drip`](parts/look-and-sound.md#drip)           | water that drips from a roof onto whatever stands under it                         | `parts/places/drip.js`      |

## How it sounds

| part                                               | what it is for                                                 | from                 |
| -------------------------------------------------- | -------------------------------------------------------------- | -------------------- |
| [`sound`](parts/look-and-sound.md#sound)           | the voice of a land: music, air, steps                         |                      |
| [music](parts/look-and-sound.md#music-by-place)    | another music for a room or a time                             |                      |
| [air](parts/look-and-sound.md#air)                 | the small noises of a place: drips, ticks, wind                |                      |
| [steps](parts/look-and-sound.md#steps)             | how her feet sound on what                                     |                      |
| [a noise](parts/look-and-sound.md#wnoise)          | `w.noise`: a sound for her ears                                |                      |
| [a call](parts/look-and-sound.md#wcall)            | `w.call`: a sound that animals and listening things hear       |                      |
| [a tone that lasts](parts/look-and-sound.md#whold) | `w.hold`: a tone that lasts                                    |                      |
| [`source`](parts/look-and-sound.md#source)         | a place that sounds by itself: a drip, a radio behind the wall | `../sound/source.js` |
| [listen.mjs](parts/look-and-sound.md#listenmjs)    | a picture of what is heard                                     |                      |

## Making a part of your own

First see [a kind of your own](lands.md#what-everybody-agreed-on).

| part                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | what it is for                                          | from                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------- |
| [`load`](parts/moving.md#load)                                                                                                                                                                                                                                                                                                                                                                                                                                            | something to carry                                      | `parts/loads/load.js`       |
| [`person`](parts/life.md#person)                                                                                                                                                                                                                                                                                                                                                                                                                                          | somebody; `folk` draws them                             | `parts/folk/person.js`      |
| [`ride`](parts/life.md#rides)                                                                                                                                                                                                                                                                                                                                                                                                                                             | a vehicle                                               | `parts/rides/index.js`      |
| [`passing`](parts/life.md#passing)                                                                                                                                                                                                                                                                                                                                                                                                                                        | something that goes by                                  | `behind/index.js`           |
| [`being`](lands.md#what-everybody-agreed-on)                                                                                                                                                                                                                                                                                                                                                                                                                              | an animal: clock, ears, fear and the way home are there | `parts/creatures/being.js`  |
| [`deck`](parts/moving.md#making-a-machine-of-your-own), [`bar`](parts/moving.md#making-a-machine-of-your-own), [`chain`](parts/moving.md#making-a-machine-of-your-own), [`rope`](parts/moving.md#making-a-machine-of-your-own), [`cog`](parts/moving.md#making-a-machine-of-your-own), [`casing`](parts/moving.md#making-a-machine-of-your-own), [`floorUnder`](parts/moving.md#making-a-machine-of-your-own), [`roofOver`](parts/moving.md#making-a-machine-of-your-own) | drawing and moving machines                             | `parts/movers/machinery.js` |
| [`spread`](parts/water-light-sky.md#something-of-your-own-that-burns), [`tinder`](parts/water-light-sky.md#something-of-your-own-that-burns), [`flame`](parts/water-light-sky.md#something-of-your-own-that-burns)                                                                                                                                                                                                                                                        | burning                                                 | `parts/fire/flames.js`      |
| [light](parts/water-light-sky.md#a-light-of-your-own)                                                                                                                                                                                                                                                                                                                                                                                                                     | shining                                                 |                             |
| [water](parts/water-light-sky.md#asking-about-water)                                                                                                                                                                                                                                                                                                                                                                                                                      | being water                                             |                             |
| [`alive`](parts/strange.md#snow)                                                                                                                                                                                                                                                                                                                                                                                                                                          | living things that can be seen on a dead channel        | `screen/alive.js`           |

## Other names, and what there is not

| you look for                                   | take                                                                                                                                                                                                                                                  |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| drawbridge, bridge                             | a [`lift`](parts/moving.md#lift) as wide as the gap that comes down, or a [`piece`](parts/moving.md#piece); nothing turns on a hinge. Also `crumble`, `snake`, `outline`, a bridge on [the old page](parts/strange.md#2-a-bridge-that-was-there-once) |
| elevator, moving platform, ferry               | [`lift`](parts/moving.md#lift), [`pendulum`](parts/moving.md#pendulum), [`boat`](parts/life.md#boat)                                                                                                                                                  |
| stairs, ramp, slope                            | signs of the map: `#`, `/`, `[`, see [rooms](lands.md#rooms)                                                                                                                                                                                          |
| ladder, rope, vine                             | `$` and `\|` in the map, painted by [`fittings`](parts/look-and-sound.md#fittings); prefer stairs                                                                                                                                                     |
| trampoline, jump pad, catapult, cannon         | [`spring`](parts/moving.md#spring), [`frog`](parts/life.md#frog) of size 2, [`web`](parts/life.md#web), [`seesaw`](parts/moving.md#seesaw)                                                                                                            |
| teleporter, portal, warp                       | [`mole`](parts/life.md#mole) for loads, [`tunnel`](parts/life.md#tunnel), [`skip`](parts/life.md#skip), [`w.shift`](parts/strange.md#shift)                                                                                                           |
| key and lock                                   | a [`rest`](parts/moving.md#rest) that takes one load, a [`door`](parts/moving.md#door) with `when`; the [key](parts/strange.md#keyhole) she finds only winds things up                                                                                |
| timer, countdown                               | [`button`](parts/moving.md#button), [`brazier`](parts/water-light-sky.md#brazier) with `seconds`, [`keyhole`](parts/strange.md#keyhole)                                                                                                               |
| pump, sluice, dam, flood                       | [`basin`](parts/water-light-sky.md#basin), [`vessel`](parts/water-light-sky.md#vessel), driven by a `valve` or a `lever`                                                                                                                              |
| spikes, danger, pit                            | `^` in the map. She is never killed: she is wound back to safe ground                                                                                                                                                                                 |
| enemy, monster, fight, health, lives           | there is none and there will be none. [`boar`](parts/life.md#boar) and [`goose`](parts/life.md#goose) hinder, what is large lives [far off](parts/life.md#behind-and-in-front)                                                                        |
| character, villager, dialogue, quest, shop     | [`person`](parts/life.md#person) with `says`, `wants`, `route`                                                                                                                                                                                        |
| checkpoint, save point                         | [`campfire`](parts/water-light-sky.md#campfire); the game saves by itself                                                                                                                                                                             |
| map, television, telescope, window into a land | [`small`](parts/look-and-sound.md#small), [`elsewhere`](parts/strange.md#elsewhere), `w.glance`                                                                                                                                                       |
| furniture, table, tree, machine for the eye    | [`decor`](parts/look-and-sound.md#decor); a table she can stand on is [recipe 8](parts/look-and-sound.md#8-floors-that-sound)                                                                                                                         |
| shadow, reflection                             | [`wrongShadow`](parts/strange.md#wrongshadow), [`mirror`](parts/water-light-sky.md#mirror), [`oldMirror`](parts/strange.md#oldmirror)                                                                                                                 |
| secret room, hidden passage                    | [`?` and `,`](parts/strange.md#veils) in the map                                                                                                                                                                                                      |
| inventory, coins                               | she carries one load; small things are [`find`](parts/life.md#find), tools and papers are in her satchel                                                                                                                                              |
| combination lock, code                         | [`dial`](parts/moving.md#dial) with [`all`](parts/moving.md#all), [`order`](parts/moving.md#order), [`door`](parts/moving.md#door) with `code` for knocks                                                                                             |

## A room, step by step

_A drawbridge that a frog opens when it rains._ There is no such part, and it needs none. This is how to get there with this page.

1. **What opens?** Under "bridge" stands a `lift` as wide as the gap. With `when` it goes to the far end of its `path` while the signal is on. So its home is the closed bridge, level with the floor, its path leads up, and it waits for `'!bridge'`: up as long as there is no signal.
2. **What does the frog do?** [`frog`](parts/life.md#frog) croaks every few seconds while she sits still. Under "listener" stands what makes a signal of a croak. It hears it 160 px away, ten squares.
3. **When it rains?** Any `when` may be a question to the world: `(w) => w.weather() === 'rain'`. With it the frog is only there while it rains. Rain needs a room under the open sky, so its air is `:` and there is no roof.
4. **Can she be stuck?** `listener` keeps what it heard, so the bridge stays down, in the save as well. Whoever falls into the gap lands in thorns and is wound back. A fire is near where hours can pass, and with them the weather.
5. **Does she understand it?** The flower stands beside the bridge and hums when it is touched, the frog can be seen and heard. In a land somebody would say a word about frogs and rain.

```js
import { campfire } from '../kit/parts/fire/campfire.js'
import { frog } from '../kit/parts/creatures/index.js'
import { lift } from '../kit/parts/movers/lift.js'
import { listener } from '../kit/parts/tapes/listener.js'

const raining = (w) => ['rain', 'storm'].includes(w.weather())

const room = {
  at: [0, 0],
  name: 'The Drawbridge',
  map: `
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
:::f:::::r::e:::::::::::::::::::::::::::
##############:::::b::::::##############
##############::::::::::::##############
##############::::::::::::##############
##############::::::::::::##############
##############^^^^^^^^^^^^##############
########################################
########################################
########################################
  `,
  things: {
    f: campfire({ n: 1 }),
    r: frog({ id: 'frog', range: 24, when: raining }),
    e: listener({ id: 'flower', tune: 'croak', sets: 'bridge' }),
    b: lift({ path: [[0, -5]], when: '!bridge', wide: 12 }),
  },
}
```

To make it rain while you try it: `node tools/lands/shoot.mjs out.png --bench guide --at=<x>,<y> --weather rain`. In a land of its own the weather is what [`sky`](parts/water-light-sky.md#sky) says, or what it happens to be.
