# Everybody and everything alive

People and what they carry about, animals, what goes on far behind and close in front of the picture, papers, finds, rides and the three ways to travel. Recipes that need several of these together stand [at the end](#recipes).

Other chapters: loads (crates, jars, the lantern she carries), gates, levers, plates and lifts are in [moving](moving.md); lamps, fire, water and weather in [water-light-sky](water-light-sky.md); tapes, tunes and squares in [strange](strange.md); sounds, painting and `w.play` in [look-and-sound](look-and-sound.md); lands, maps and signals in [lands](../lands.md).

- **What the examples look like.** `at(col, row, thing)` from `kit/place.js` counts squares from the land's upper left corner; a thing stands on the lower edge of its square, so on a floor whose first solid row is 36 it is at row 35. A letter in a map does the same. Texts are placeholders.
- **What a square means.** Unless a part says otherwise its square is the middle of its foot.
- **Imports.** All paths begin with `src/lands/`, written from a land's own folder as `../`.
- **Names.** `id` is what a save remembers, as `<land>/<id>`. An `id` with a colon (`odd:marsh`, `page:log-1`) is remembered as it is, for the whole world. Without an `id` a thing is known by its room and letter, and moving the letter forgets it.
- **Signals.** `sets: 'name'` belongs to the thing's own land. Where a table says "kept", the signal is in the save; everywhere else it is off again after loading, so put a lever, a letter or a paper between such a signal and anything that must stay open.
- **Pixels and squares.** `to`, `path` of a snake, `strolls` and the stops of a person count squares. Everything animals take (`nest`, `at`, `range`, `spots`, `holes`, `knows`) counts pixels, 16 to a square, right and down.
- Everything here sleeps farther than 900 by 620 px from her. Animals go home when she has not seen them for two seconds.

Contents: [people](#people), [animals](#animals), [behind and in front](#behind-and-in-front), [papers](#papers), [finds](#finds), [rides](#rides), [stops and travel](#stops-and-travel), [recipes](#recipes), [what surprises](#what-surprises).

## People

```js
import { person, letterFor, keepsakeFor, bagOf, handOver } from '../kit/parts/folk/person.js'
import { folk } from '../kit/parts/folk/folk.js'
```

### `person`

Somebody who stands where their square is, does their work, talks when she presses E, and may have a whole day of their own. 16 px wide, as tall as their look (28 to 46 px); stands on a floor with three open rows over it, and gets through two on the way. She can walk through them. Reach 22 px.

| option                   | default                        | meaning                                                                                                                                                                                 |
| ------------------------ | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `look`             | needed                         | the name for the save; a look from [the list](#looks) or one made with [`folk`](#folk). A wrong look throws with the list                                                               |
| `says`                   | `[]`                           | a list of [beats](#beats)                                                                                                                                                               |
| `mutters`                | none                           | beats they say to themselves while she is within 230 px: every 7 s when she sits, every 19 s otherwise                                                                                  |
| `chats`                  | none                           | `[[{ ada: 'Text.' }, { bram: 'Text.' }]]`: a talk with somebody else in the same land, overheard when she sits still and both are within 220 px and awake. The name is the other's `id` |
| `wants`                  | `{}`                           | `{ crate: 'Text.' }` or `{ crate: { say, sets, gives } }`: takes that load out of her hands for good. The key is what the load is (`crate`, `jar`, `loaf`) or its `id`                  |
| `act`                    | `'work'`                       | `work`, `sit`, `lie`, `doze`, `wave`, `point` (`up` from -1 to 1), `carry`                                                                                                              |
| `job`                    | the look's own                 | `writes reads stirs hammers sews sweeps ropes tunes fishes drinks polishes waters knits opens`                                                                                          |
| `holds`                  | nothing                        | to read: `letter upside newspaper book envelope`; to carry: `parcel case crate tray loaf bucket book box`                                                                               |
| `seat`, `on`             | on the ground                  | how many pixels above the ground they sit, or the `id` of a chair. If the chair is gone they stand                                                                                      |
| `strolls`                | none                           | `[-5, 4]`: to and fro between these squares                                                                                                                                             |
| `at`                     | none                           | other places by signal or hour, see below                                                                                                                                               |
| `route`                  | none                           | a whole day, see below. Not together with `at`                                                                                                                                          |
| `sleeps`                 | never                          | hours, `[23, 6]`. `lie` and `doze` are sleep as well                                                                                                                                    |
| `wears`                  | `{}`                           | `{ cap: 'given-cap' }`: put on while that signal holds. Only some looks can, see the list                                                                                               |
| `face`, `feels`, `works` | `1`, none, `true`              | the way they look; their first mood; `false` to only stand there                                                                                                                        |
| `voice`, `lines`         | the look's, the land's `texts` | a note; texts by name for beats with `line`                                                                                                                                             |
| `when`, `era`            | always                         | there while a signal holds; `era: 'then'` only on the old page                                                                                                                          |

```js
at(8, 35, person({ id: 'toma', look: 'toma', says: ['Text one.', ['Text two.', 'Text three.']] })),
```

- **On the button** stands Talk, Wake while they sleep, Give when she carries what they want or owes them a letter.
- **Keeps** `<land>/<id>/met`, `/has/<load>`, `/thanked/<load>` once the answer to it was heard, and `/gave/<gift>`: the name she got, or the `id` of the thing or paper (a thing without one is known by what it is). So beats may change places. Two things under one name throw: give each an `id`.
- **Owes** the answer to what it took until that was heard to the end, also after loading: it begins again by itself when she comes near, or with E. `sets`, `gives` and `then` come then.
- **Wakes** from `thud crack roar bell whistle pop` for 14 s, from E for 20 s.
- **`at`**: `[{ when: 'gate', hour: [22, 6], to: [12, 0], face: -1, act: 'sit' }]`. The first entry that holds counts, `to` in squares from the letter, with any of `act job seat on holds up`. They walk there at 34 px/s, through whatever is two rows high and past what she left lying; a wall stops them, a door that is shut they open. Where the way is longer than 150 px, more than 40 px up or down, or blocked, they are moved while nobody sees it.
- **Cannot**: swim, jump, open anything but doors, follow her, be pushed or hurt. No bed is drawn for `lie`: put something under them. Do not lead a route through a bolted `door` that is a puzzle, they open it from either side.

#### Beats

A beat is a text, a list of texts for one E after another, or an object. In a list `{ wyn: 'Text.' }` is a line of somebody else.

| it is said when                            | weight |                                                                                                                       |
| ------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------- |
| `carrying`                                 | 6      | `true` or the name of a load                                                                                          |
| `saw`                                      | 6      | what she did near them in the last 25 s: `splash throw swim climb ride sit crawl jump fall look` or any event or call |
| `has`, `when`, `found`, `gear`, `test`     | 5      | what she gave them; a signal; a name in the save (`'!sent:fen'` for not); a tool; `(w, it) => bool`                   |
| `stop`, `mood`, `quiet`, `dark`, `weather` | 4      | the `name` of the stop they are at; their mood; she sits; it is dark; `rain fog snow wind storm clear`                |
| `first`                                    | 3      | `true` never met, `false` met                                                                                         |
| `hour`                                     | 2      | `[22, 5]`                                                                                                             |
| `again`                                    | 1      | after so many talks                                                                                                   |

`say` (or `line`, a name in the land's `texts`) is the text. These happen once it was heard to the end: `sets` (kept, unless `keep: false`), `gives`, `feels`, `then(w, it)`. `gives` is a name with a colon (`'item:flag'`, added to the save), the name of a tool, a paper with `leaves`, or a thing, which lies down at her feet. After loading a thing lies beside the giver again, unless she gave it to somebody or put it into a `rest` that keeps it, in whatever land. `hail: true` they say it themselves when she comes within 96 px, `hail: 'now'` also as soon as it holds while she is there already; `once: true` never again.

All conditions of a beat have to hold. Of the beats not said yet the heaviest comes first, then the first in the list. When all was said the oldest comes again, but never the same twice within 25 s: then they only nod. She can leave in the middle; what hangs on the beat then waits until it was heard. An unknown word in a beat throws when the land is read.

#### A day

`route` is a list of stops by the hour, or an object with a clock of its own:

| in the object     | default                 |                                                                                                 |
| ----------------- | ----------------------- | ----------------------------------------------------------------------------------------------- |
| `stops`           | needed                  | the list                                                                                        |
| `clock`           | `'hour'`                | `'hour'`, `'visit'` (one stop for each time she comes to the land) or `(w, land, it) => number` |
| `every`           | 24 with the hour        | after how much the round begins again                                                           |
| `second`          | 75 with the hour        | how many seconds one of the clock lasts                                                         |
| `pace`            | 34                      | pixels a second                                                                                 |
| `strict`          | `false`                 | always exactly where the clock says, also backwards                                             |
| `excuse`, `waits` | `'Excuse me.'`, `false` | said when she stands in the way for 0.8 s; after 2.4 s they go round her, with `waits` never    |

A stop is `{ at: 12, to: [21, -3] }`: **when they set out** for it, not when they are there, and squares from the letter. Beside that `act job seat on holds up face`, `name` (for `stop` in a beat), `when`, `carries` (in the hands on the way there), `gone: true` (not to be seen) and `by`, the way there:

- nothing: they walk. Steps up to one square, natural or built, are walked, lone crates are climbed, a floor that bends (a bough, a hanging bridge) carries them too. Where a page has just taken the ground away they wait until it is back
- `[c, r]` a place to pass first
- `{ straight: [c, r] }` a ladder, a rope or stairs of boards, straight to that place
- `{ lift: 'id' }` a lift of the kit, taken to its other end

`at` has to rise from stop to stop, or it throws. So does a way that cannot be walked: "does not find the way", when the land is entered. A person with a `route` is awake wherever she is. Its ways are looked up one in a step: just after loading they are at the stop of the hour. If a `when` changes in her sight they may simply be elsewhere.

#### Looks

| can everything                                      | `ferryman osa pim beekeeper netboy ada bram ren clockmaker nell toma fen ash ori cal wyn luz sol hob mott una otis odile maybe visitor amble hodge forecaster presenter quizmaster gentleman lady sailor widow potted pigtails kite inspector burl pipkin pupil sheep bear marten rabbit delve curator foreman nurse digger gardener carpenter` |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| only a few drawings: no chair, nothing in the hands | `counter keeper stranger etta dot`                                                                                                                                                                                                                                                                                                              |

Some have a second name for the same drawing: `station` is the conductor, `osa` = `ferryman`, `ada` = `vane`, `bram` = `gauge`, `ren` = `diver`, `nell` = `mender`, `pim` = `postman`.

`wears`: `ash` hat, `cal` cap, `sol` nightcap, `maybe` nose, ink, full, `stranger` hat, `etta` wet, `burl` alone, bare, `hodge` scarf. For who belongs to which land, see the plan of the land.

### `letterFor`

The place where a letter to somebody ends up: on the wall, folded on a table. She stands near and presses Give, holds it out, they open it, read it and put it there. 16 by 24 px, reach 16; the thing hangs `up` px over the foot of its square, behind everybody. The person has to be in the same land with an `id` equal to `who`.

| option                          | default    |                                                                                        |
| ------------------------------- | ---------- | -------------------------------------------------------------------------------------- |
| `who`                           | needed     | the letter `letter:<who>` in the save. Afterwards `sent:<who>`, for the whole world    |
| `by`                            | `who`      | another `id`, a list (whoever is nearer) or `null`: nobody there, she posts it herself |
| `stays`                         | `'pinned'` | `pinned folded open framed plane boat none`, or `(b, x, y, w, t)`                      |
| `up`                            | `0`        | pixels over the ground                                                                 |
| `says`, `mumbles`               | none       | after reading; asleep                                                                  |
| `reads`                         | `2`        | seconds                                                                                |
| `reward`                        | none       | like `gives` of a beat: a name for the save, `'item:lamp'`, a tool, a paper, a thing   |
| `then(w, it)`, `wears`, `feels` | none       | what else happens; what they put on; a mood                                            |
| `asks`                          | `'Post'`   | the word on the button where nobody is                                                 |
| `open`                          | `true`     | `false`: she may not read it where it hangs                                            |
| `when`                          | always     |                                                                                        |

```js
at(32, 35, letterFor({ who: 'mott', stays: 'folded', says: 'Text one.' })),
```

It takes about 4 s, 1 s if they sleep. If she leaves before that, the letter is still hers. The words are in `books/texts.js`; `letterFor` sets no signal of its own: use `when: (w) => w.found.has('sent:fen')`, or `then`. Never move letters with `gives` or `wants`.

### `keepsakeFor`

The same for a thing she brings somebody: needs `item:<item>` in the save, no reading, and they put it on or away.

| option                            | default           |                                                 |
| --------------------------------- | ----------------- | ----------------------------------------------- |
| `who`, `item`                     | needed            | the `id` of the person, the name behind `item:` |
| `sets`                            | `'given-' + item` | kept; name it in the `wears` of the person      |
| `stays`                           | `'none'`          | as above                                        |
| `shows(b, x, y)`                  | nothing           | draws what she holds out                        |
| `says`, `reward`, `then`, `feels` | none              | as above                                        |

```js
at(16, 35, person({ id: 'sol', look: 'sol', act: 'sit', seat: 0, wears: { nightcap: 'given-nightcap' } })),
at(18, 35, keepsakeFor({ who: 'sol', item: 'nightcap', says: 'Text one.' })),
```

### `bagOf` and `handOver`

`bagOf(w)` lists the letters the postman could give her now, `handOver(w)` puts them into her bag and says which. There are more after 0, 2, 6, 15 and 16 letters she has brought round, see `src/lands/letters.js`; the last is his own. Only for the postman: `{ test: (w) => bagOf(w).length > 0, say: 'Text.', then: (w) => void handOver(w) }`.

### `folk`

Makes a new look, for somebody no list has: `folk({ tall, draw, size, steps, pace, parts, live, lamp, voice, sits })`. `size` is `[72, 64]`, `steps` 8 pictures a round, `pace` 6 of them a second, `tall` 36. Copy the file of a similar look in `kit/parts/folk/` and change it. Take a ready look whenever one will do.

## Animals

```js
import * as life from '../kit/parts/creatures/index.js'
```

What all of them take:

| option   | default         |                                                                                                                                            |
| -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `range`  | per kind        | how far they stray from home, in pixels to either side                                                                                     |
| `shy`    | 70, or per kind | how near she may come, running or jumping, before it frightens them. Whoever walks softly (110 px/s and less: tap the key, crawl) does not |
| `tune`   | any tune        | the name of the only tune it answers                                                                                                       |
| `naps`   | none            | hours it sleeps, `[22, 6]`                                                                                                                 |
| `when`   | always          | it is only there while the signal holds, and lets go of what it had                                                                        |
| `dye`    | its own         | other colours; ready ones are `coats`, `jay`, `jackdaw`, `snowy`, `rabbit`, `dove`                                                         |
| `turned` | `false`         | it lives on the ceiling                                                                                                                    |
| `minds`  | `true`          | `false`: does not look up when something is finished                                                                                       |
| `face`   |                 | the way it looks first                                                                                                                     |

`thud crack roar pop` frighten all of them, and keep sleepers awake for 20 s. No animal hurts her. She walks through them unless the text says that she can stand on one. **What an animal sets is not kept**, unless it says so.

### Which one

| wanted                                | take                                                                                                                                                                          |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| a weight that comes when she does not | [`mouse`](#mouse), [`hedgehog`](#hedgehog), [`cat`](#cat)                                                                                                                     |
| a weight or wall in her way           | [`goat`](#goat), [`boar`](#boar), [`goose`](#goose)                                                                                                                           |
| something to stand on                 | [`snail`](#snail), [`heron`](#heron), [`crab`](#crab), [`goat`](#goat), sleeping [`boar`](#boar)                                                                              |
| a lift or a throw                     | [`spider`](#spider), [`snail`](#snail); [`frog`](#frog) of size 2, [`web`](#web), [`mole`](#mole)                                                                             |
| to point at something                 | [`owl`](#owl) (one thing, until it is done), [`fish`](#fish), [`beetles`](#beetles), `perchers` far behind                                                                    |
| light and dark                        | [`bats`](#bats) put it out, [`taper`](#taper), [`moths`](#moths) seek it, [`fireflies`](#fireflies) bring it                                                                  |
| to carry a load where she cannot      | [`mouse`](#mouse), [`mole`](#mole), [`magpie`](#magpie), [`crab`](#crab), [`skip`](#skip)                                                                                     |
| only company                          | [`duck`](#duck), [`pigeon`](#pigeon), [`puffin`](#puffin), [`hare`](#hare), [`squirrel`](#squirrel), [`sheep`](#sheep), [`dog`](#dog), [`otter`](#otter), [`digger`](#digger) |

### `mouse`

Runs home to its nest when frightened, through a hole one square high, and carries off what weighs 0.5 or less. 10 by 8 px, weight 0.25.

`nest: 0` pixels to its side; `range: 70`; `stays: 4` seconds before it comes back; `gathers: true`, `false` leaves loads alone. It climbs steps of one square, not two. Not near a cat that is awake: it hides.

```js
m: life.mouse({ id: 'mouse', nest: 14 * 16, stays: 30 }),
```

### `mole`

A molehill. A load of weight 1 or less left on it comes up at the next hill, through any wall; she herself is only tossed up (450 px/s, about four squares). 14 by 12 px.

`holes: []` the other hills, `[[dx, dy]]` in pixels, each on a floor; `shy: 60`. It draws the hills itself.

```js
at(5, 55, life.mole({ id: 'mole', holes: [[96, 0]] })),
```

### `magpie`

Takes whatever shines, lying about or off her head, to its nest. It has one treasure at a time: for a second it lets go of the first, there where the second was. Sitting quietly near it for 3 s, she is brought it to look at. 12 by 12 px.

`nest: [0, 0]` pixels from its perch; `keen: 190` how far it sees. `lantern` and `jar` shine; give any other load `shiny: true`, a jar that is to be safe `shiny: false`. Its square is the perch: a ledge or a pole. She runs faster than it makes up its mind (0.8 s), so give it a bend or a stop in her way.

```js
m: life.magpie({ id: 'magpie', nest: [0, 0] }),
```

### `frog`

Size 1 (12 by 7 px, weight 0.4) leaps to a tune and away from her; size 2 is a toad (22 by 14 px, weight 0.8) whose back throws her up 128 px, eight squares.

`size: 1`; `range: 60`; `shy: 46`. A frog falls silent near a heron.

It **calls `croak`** every few seconds, heard 160 px away, but only while she sits still or is more than 90 px off. A [`listener`](strange.md#listener) with `tune: 'croak'` that near hears it. `when` makes it be there only at times: `when: (w) => w.weather() === 'rain'`. For a frog she records with a tape, or one that has to croak right beside her, take [`humming`](strange.md#humming).

```js
at(20, 55, life.frog({ id: 'toad', size: 2 })),
```

### `bats`

A cluster under the roof. Something loud sends it across to its other place, and its wind blows out flames on the way and calls `gust`. Hangs from the roof, 60 by 14 px.

`over: [160, 0]` the other place, which needs a roof as well; `count: 9`; `time: 1.5` seconds; `dip: 34` how far they come down on the way; `shy: 60`. They put out what is within 90 px of their way: raise `dip` in a high room.

```js
at(26, 41, life.bats({ id: 'bats', over: [160, 0] })),
```

### `taper`

A candle on the ground, 14 by 26 px, for wind and flames. Stands here because bats and moths go with it; for other fire see [water-light-sky](water-light-sky.md).

`lit: true`; `sets` a signal that is on while it burns, not kept: after loading it is again as `lit` says. Any flame lights it, bats and water put it out.

```js
at(31, 55, life.taper({ id: 'taper', sets: 'light' })),
```

### `moths`

A cloud of them that follows the nearest light, also the lantern she carries. Its square is the middle of the cloud, in the air.

`count: 14`; `keen: 230` how far they see a light; `sets` on while they are at `at: [dx, dy]` (within 30 px); `shows: [dx, dy]` a place they draw her eye to when they have no light. For moths that sit on a lamp and dim it take `flock({ art: 'moth', goal: 'lamp' })`.

```js
life.moths({ id: 'moths', dy: -40, sets: 'gathered', at: [13 * 16, 10] }),
```

### `fireflies`

They light a dark room, and come along with whoever has sat beside them, for `stays` seconds.

`count: 12`; `shine: 62` radius; `stays: 14`; `shy: 52`; `sets` and `at` as with moths; `shows`.

```js
at(42, 53, life.fireflies({ id: 'fireflies', sets: 'glowing', at: [128, 10] })),
```

### `snail`

Crawls along floors, up walls and along roofs, and carries her on its house. 18 by 14 px, a ledge she can jump onto; it carries her at once.

`speed: 15` pixels a second, 2.6 times that to a tune; `way: 1` or `-1`; `hang` to begin under the roof. It turns back at an edge of a page and draws in for 1.3 s when frightened. Slow: not as the only way over more than ten squares. `drawSnail(b, x, y, { dir, quarters, shy })` from `parts/creatures/snail.js` paints it alone, for a kind that goes a way of its own.

```js
at(56, 55, life.snail({ id: 'snail' })),
```

### `hedgehog`

Rolls up when she comes near, and then she rolls it before her by walking into it. 14 by 11 px, weight 0.5.

`range: 60`; `shy: 60`. For a plate of weight 0.5 or less. It uncurls when she has gone and leaves again.

```js
at(60, 55, life.hedgehog({ id: 'hedgehog' })),
```

### `boar`

Turns towards whatever is loud, paws the ground for 0.75 s and charges there at 215 px/s, for 4 s at most; takes crates along and breaks a `cracked` wall behind it. Weight 3, 34 by 21 px. Whoever stands in its way is thrown over its back, unhurt.

`range: 50`; `shy: 76`; `tune: 'lullaby'` sends it to sleep, and then she can stand on it; `sleeps: false` begins asleep. It backs away from open flames. A stone alone breaks a wall with `by: 2`; with `by: 3` only a boar does. She can jump over it. It goes home afterwards. Give it twelve level squares.

```js
b: life.boar({ id: 'boar' }),
```

### `spider`

Hangs from the roof and comes down on its thread in the dark. With her on its back it bows and climbs again, at 52 px/s. 22 by 14 px.

`drop: 96` how far below the roof it comes, in pixels; `shy: 56`. **Only where the light on it is under 0.3**: `dark: 0.8` or more, no lamp, no lantern in her hands. **She has to get on softly**: crawling, from a ledge level with its back, or with a leap straight up beside it; whoever runs at it within `shy` pixels, or leaps with a run, sends it up without her. `shy: 0` allows that too. Its back is 13 px over the end of `drop`; with a step of one square beside it, let it end 3 px over the lower floor. The edge she leaves it at has to lie three squares or more below the roof. `far.spider` is another one, close in front of the picture, that does nothing.

```js
s: life.spider({ id: 'spider', dx: 4, drop: 205 }),
```

### `web`

Lying, a net that throws her up (64 by 8 px, `force: 470` px/s, six and a half squares); with `upright: true` a wall of threads (26 by 48 px) in a passage. Any flame burns it for good.

`sets` a signal once it is burnt, **kept**: give it an `id`. An upright one needs a passage three squares high.

```js
at(66, 55, life.web({ id: 'web', upright: true, sets: 'burnt' })),
```

### `eel`

Swims to where a tune is played and gives power while it is there; a lamp drives it off. 12 by 7 px, only in water.

`range: 90`; `at: [dx, dy]` the place, `reaches: 24` how near, `sets` on while it is there; `stays: 9` seconds. She has to call it again: use `sets` for something she can pass in that time. The socket that is an eel is `socket({ look: 'eel' })`, see [moving](moving.md).

```js
S: eel({ id: 'eel', sets: 'power', at: [-60, 0] }), // bench creatures
```

### `fish`

A shoal that gathers round her when she hangs still in the water for 1.2 s, and then points.

`count: 14`; `range: 80`; `keen: 170`; `points: [dx, dy]` from its own square. A heron keeps it away.

```js
T: fish({ id: 'fish', points: [-200, 40] }), // bench creatures
```

### `heron`

Stalks after her while her back is turned, and is a post while she looks: she can stand on it, 44 px up. 16 by 44 px.

`near: 40` how close it comes; `range: 200`. In the dark she sees it only from 90 px. It wades but does not climb: lead it over level ground. Not beside frogs and fish that are needed.

```js
at(72, 55, life.heron({ id: 'heron' })),
```

### `crab`

Lives in a load and moves into a larger empty one, leaving the old one lying. Knock with E and it is shut for 4 s; its roof is a step, and after a second and a quarter of standing still it carries her along. 16 by 13 px.

`wears: jar()` any load, `null` for none; `keen: 160`; `likes` a list of loads, else any; `range: 50`; `shy: 54`. A house may weigh 1 and be 18 px wide at most, and has to be 1.12 times larger than the old one. What it wears works on: a lantern shines.

```js
i: crab({ id: 'large', wears: hatbox() }), // bench creatures
```

### `owl`

Stares at what she has missed, until it is done, and then at her with half an eye. 14 by 18 px, weight 0.6, on a perch.

`knows: [{ x, y, until }]` pixels from its perch and the signal that ends it; the first unfinished counts. `perches` other places to fly to; `shy: 34`; `sleepy`. It looks only while she is quiet, so put something to sit by near it.

```js
o: life.owl({ id: 'owl', knows: [{ x: 20 * 16, y: 16, until: 'read' }] }),
```

### `goat`

Fills a doorway up to three squares high and moves for something to eat. A box she can stand on, 20 by 17 px, weight 1.

`eats: ['loaf', 'paper', 'letter', 'page', 'book']`; `keen: 230` how far it smells; `stays: 5` seconds with a full mouth, then it goes back; `path` places it goes to by itself: `[dx, dy]`, `{ at: [dx, dy] }` or `{ on: 'id', sleeps, face }`; `sets` on once it has eaten, **not kept**. It does not eat from her hands: set the loaf down. The loaf has to lie more than `keen` from it at first. Not from below: she cannot lift it.

```js
g: life.goat({ id: 'goat' }),
```

### `cat`

Always on the other side: sits in whichever of its places is farthest from her, and changes over only while she cannot see it. Comes to her lap when she sits, and to the warmest lamp otherwise. 14 by 14 px, weight 0.5.

`spots: []` other places, `[[dx, dy]]`; `keen: 190`; `dye: life.coats.ginger` (`soot ginger brass damp socks cream bib hay rim`); `collar` a colour. It lies down on a plate if the warmest lamp is there.

```js
at(84, 55, life.cat({ id: 'cat', spots: [[-96, 0]], dye: life.coats.ginger })),
```

### `beetles`

Carry a picture together, square by square, at the other end of a road. Anything on the road stops them, she too.

`to: [120]` pixels to the side; `picture` rows of `P R T M C V`, a heart by itself; `count: 7`; `speed: 21`; `shy: 60`; `lamps: true` each has a light and hides it for 3 s when frightened; `sets` once whole, **kept only with `keep: true` and an `id`**. The road has to be unbroken ground. The heart takes 24 s over 64 pixels.

```js
at(90, 55, life.beetles({ id: 'beetles', to: [64], sets: 'heart' })),
```

### `skip`

A bird without one of its frames: every few seconds it is somewhere else, and so is whatever sits between its four corners, she too, through any wall. 10 by 10 px, weight 0.2.

`over: [96, 0]` the other place; `every: 6` seconds, `Infinity` only for a tune; `shy: 54`: she has to come softly.

```js
p: skip({ id: 'skip', over: [128, 0] }), // bench creatures
```

### `snake`

Made of squares: a bridge that travels along a path. Its square is where its head begins; every square of it is solid, 16 by 16 px, but it does not carry her along.

`path: [[8, 0]]` corners in **squares**; `loop: false`; `length: 5`; `period: 0.5` seconds a square; `tune: 'lullaby'`; `made` where its squares are from, see [strange](strange.md). It eats loads of 0.5 or less before its head and is one longer for each. Awake wherever she is.

```js
q: snake({ id: 'snake', path: [[0, -2], [4, -2], [4, 0]] }), // bench creatures
```

### `flock`

Many small ones as one thing: they come one by one, sit down on something, weigh on it and leave when it is loud.

| option                 | default          |                                                                                                                         |
| ---------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `art`, `n`             | `'finch'`, `8`   | `finch sparrow starling swallow gull paper moth mite hawkmoth bee light`                                                |
| `goal`                 | `null`           | `'her'`, `'lamp'` (the brightest), the `id` of a thing, `[dx, dy]`, `(it, w) => place`. Without one they fly to and fro |
| `near`                 | 160, lamp 230    | how far the goal may be                                                                                                 |
| `home`                 | its square       | where they come from, `[dx, dy]`; `false`: from beyond the picture                                                      |
| `each`, `weighs`       | per art          | what one weighs, 0.4 for a bird                                                                                         |
| `bold`, `timid`, `shy` | 3 s back, 60 px  | `bold` does not mind her. With `goal: 'her'` only a jump sends them off                                                 |
| `dims`                 | `true` for lamps | they darken what they sit on, also where a function says what that is                                                   |
| `sets`                 | none             | on while all of them sit. Not kept                                                                                      |

```js
a: flock({ id: 'finches', goal: 'her', n: 8, sets: 'finches', dx: 112, dy: -20, near: 200 }), // bench animals
```

`far.flock` is a flock far behind the picture.

### `duck`

`duck({ rubber: false, range: 60 })`, 14 by 12 px. Paddles, dives and follows whoever swims; on land it waddles. The rubber one minds nothing.

### `goose`

`goose({ room: 60, range: 48, tame: false })`, 26 px high. Pushes back whoever comes nearer than `room`, never farther than `range`; she can jump over it or sit down and be left alone. Hinders, does not block: not for a gate.

### `pigeon`

`pigeon({ range: 90 })`, 11 px high. Walks faster when it is loud. `dye: life.dove` is a dove.

```js
at(113, 55, life.pigeon({ id: 'pigeon' })),
```

### `puffin`

`puffin({ range: 40 })`, 10 by 16 px. Lies flat while it is loud.

### `hare`

`hare({ range: 90, den: 32 })`, 20 px high. Runs from noise, and with `den` (pixels to its side) goes to ground there, ears first out again. `dye: life.rabbit` is a rabbit.

```js
at(106, 55, life.hare({ id: 'hare', den: 32 })),
```

### `squirrel`

`squirrel({ range: 110 })`, 13 px high. Keeps to its floor, does not climb.

### `sheep`

`sheep({ range: 80 })`, 24 by 22 px. Several jump over nothing in the same place, one after another.

### `dog`

`dog({ range: 60, sees: 260, follows: false })`, 26 by 18 px. With `follows: true` it walks 48 px behind her as far as `range`: raise that too.

```js
at(100, 55, life.dog({ id: 'dog', follows: true, range: 200 })),
```

### `otter`

`otter({ range: 90 })`, 26 by 10 px. Lies on its back in water, lopes about on land.

### `digger`

`digger({ eyes: 170, face: 1 })`, 14 by 15 px. A mole at its heap that works only while she looks away. For a mole who talks take `person({ look: 'digger' })`.

### `hush`

`hush(w, { x, y, range: 900, seconds: 6 })` makes all animals round a place fall silent, for a moment that should be still.

## Behind and in front

```js
import * as far from '../kit/behind/index.js'
```

Always as `far.`: `flock`, `spider`, `door`, `page`, `squares`, `noise` and `arrow` are names of other parts as well.

### `withBackdrop`

Puts painted distance behind the `:` squares of a land, and everybody who lives there. Under `.` squares nothing of it is seen.

```js
export default far.withBackdrop(land, {
  layers: [{ name: 'far', depth: 0.8, y: floor - 70, art: far.hills({ air: far.airs.dusk.far }) }],
  actors: [far.somebody({ on: 'far', x: 7000, to: { x: 7200, y: floor }, sits: 'waves' })],
  front: [far.leaves({ rooms: 'The Bridge' })],
})
```

| of the plan | default |                                                |
| ----------- | ------- | ---------------------------------------------- |
| `layers`    | needed  | the farthest first                             |
| `actors`    | `[]`    | who lives in them                              |
| `front`     | `[]`    | actors nearer than she is, as dark as the room |
| `silence`   | `45`    | seconds between two large things               |

| of a layer      | default    |                                                                                                                                                                                            |
| --------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`          |            | for `on`                                                                                                                                                                                   |
| `depth`         |            | 0 moves with the world, 1 stands still                                                                                                                                                     |
| `y`             |            | the height in the world where its ground meets the picture when she stands level with it. Take the floor of the room, and 40 to 130 px less for far layers, or they hide behind the ground |
| `art`           | none       | one of [the pictures](#layers)                                                                                                                                                             |
| `rooms`         | everywhere | the `name` of a room or a list. An unknown one throws                                                                                                                                      |
| `drift`, `rise` | `0`        | pixels a second to the side, or `(w, t) => pixels` gone so far; how much it follows her up and down                                                                                        |
| `sways(w, t)`   | none       | pixels up and down                                                                                                                                                                         |

Everything of an actor's place is in **world pixels** (`x`, `y`, `hint`, `to`, `from`), as if it stood in the land. Four full layers in a room are the most a phone should paint. `backdrop(plan)` gives the same as `{ start, step, paint, front }` for a land that calls them itself. So on a far layer it moves with that layer: at `depth: 0.8` a column more to the right is only 3 px more in the picture.

### Layers

`air` colours a picture: `far.airs.<deep|dusk|ember|moss|high>.<far|mid|near>`, far ones in far layers. `seed` gives another of the same kind; two layers with the same art need two seeds. `up` and `down` say how far it goes.

| name        | what                             | options with their defaults                                          |
| ----------- | -------------------------------- | -------------------------------------------------------------------- |
| `hollow`    | only air, for the farthest layer | `high: 460, low: 200`                                                |
| `cavern`    | pillars, spikes, shafts of light | `pillars: 5, spikes: 34, shafts: 3, roof: 215` (0 none), `down: 150` |
| `rockface`  | a wall                           | `bed: 26`                                                            |
| `roots`     | hanging roots                    | `many: 5, thin: 26, high: 330, down: 130`                            |
| `fog`       | a bank; `drift` it               | `color, high: 90, down: 160, thick: 0.16`                            |
| `hills`     | hills with trees                 | `high: 24, trees: 0.6, peaks: 0, down: 260`                          |
| `woods`     | trunks                           | `trunks: 11, girth: 15, high: 330, down: 200`                        |
| `sea`       | water with cliffs                | `cliffs: 5, glint, down: 260`                                        |
| `clouds`    |                                  | `many: 15, down: 260`                                                |
| `ruins`     |                                  | `many: 5, down: 190`                                                 |
| `viaduct`   | for the `train`                  | `span: 80, tall: 240`                                                |
| `works`     | tanks and pipes                  | `tanks: 5, pipes: 7, up: 330, down: 170`                             |
| `clockwork` | turning wheels                   | `many: 8, turn: 0.6, up: 330, down: 170`                             |
| `city`      | for the `blackout`               | `towers: 19, lit: 0.2, hanging: 6, up: 330, down: 220`               |
| `shelves`   | endless shelves                  | `row: 40, lamps: 5`                                                  |
| `squares`   | an unfinished distance           | `gaps: 0.16, loose: 0.05`                                            |
| `page`      | lines of writing                 | `words, link`                                                        |
| `noise`     | grains                           | `thick: 0.4`                                                         |

### What all actors take

| option        | default           |                                                                                                          |
| ------------- | ----------------- | -------------------------------------------------------------------------------------------------------- |
| `on`          | the nearest layer | the `name` of a layer. An unknown one throws                                                             |
| `x`, `y`      |                   | world pixels; without `y` on the ground of the layer                                                     |
| `id`          | kind and number   | needed for what is kept: `<land>/behind/<id>`                                                            |
| `hint`        | none              | `{ x, y }` in the world: the place it points at while she sits still. The best way to help with a riddle |
| `air`, `seed` | the layer's       |                                                                                                          |
| `rooms`       | everywhere        | for those that pass                                                                                      |
| `comes`       | see below         | when a passing one appears                                                                               |

`comes: { rooms, quiet, dark, hour, weather, when, facing: 'away', from, every, perVisit, hears, still, after: 1, chance: 1, rest: 90, once }`. All of it has to hold for `after` seconds, then it comes with this `chance`, and not again for `rest` seconds. `from: 3` waits for her third visit to the land, `every: 2` takes every second one, `perVisit` once in each. `once: true` once in a save. Something with `when` or `hears` comes at once, everything else waits for the silence. Left alone, large things have `{ after: 6, chance: 0.4, rest: 150 }`: often nobody sees them, so nothing may depend on one.

`sets` of a passing actor is only kept with `once: true`.

Always there: `sleeper eyes copycat wanderer lanternFar perchers flock gardener door signaller shyworks tableau somebody windows`, `stilt` with `stands`. All others pass.

### `sleeper`

`far.sleeper({ on, x, hint })`: a face in the rock that breathes; something loud opens one eye.

### `eyes`

`far.eyes({ on, x, many: 7, w: 190, h: 84, every: 0.9, hollow: true, hint })`: pairs of eyes in a dark hollow. Shut when it is light or loud.

### `copycat`

`far.copycat({ on, x, span: 90, late: 0.5, until: 26, hint })`: does what she does, half a second late. With `late: 0` it is a reflection. With `wall: 1` it stands on a wall to its left, with `-1` on one to its right, and goes up and down there; give it a `y`.

### `wanderer`

`far.wanderer({ on, x, span: 260, hint })`: somebody with a lantern who walks when she walks and lifts it when she sits.

### `lanternFar`

The one who is always one land farther off: sit three seconds where `from` is and the lamp is lifted towards `hint`. Kept, and repeated whenever she sits there.

`id`, `from`, `hint` needed; `sets` a signal, kept; `x` where it is seen, a little beside the seat by itself; `air`, `lamp` colours. She has to sit within 44 px of `from`, and `:` squares have to be behind the seat. In a land its `id` is `'lantern:<land>'`. One in a land. The lantern she carries is a load, see [moving](moving.md).

```js
far.lanternFar({ on: 'far', id: 'lamp', from: ledge, hint: { x: ledge.x + 200, y: ledge.y }, sets: 'answered' }),
```

### `perchers`

`far.perchers({ on, x, many: 9, wide: 130, high: 58, hint })`: birds on a wire that all look at her, and at the `hint` when she sits.

### `far.flock`

`far.flock({ on, x, y, kind: 'fish', many: 54, span: [190, 44], brisk: 1, hint })`: a shoal; `fish`, `birds` or `moths`.

### `gardener`

`far.gardener({ on, x, id, grows: 4, high: 74, hint })`: a window whose plant grows with every visit to the land.

### `far.door`

`far.door({ on, x, id, stages: 4, sets })`: a little wider open at each visit to the land; at the last somebody stands in it and `sets` is on. Needs four visits: only for something nobody has to have.

### `signaller`

`far.signaller({ on, x, id, count: 0, high: 52, sets, hint })`: a lamp that blinks as often as something sounded near her; satisfied by exactly `count`.

### `shyworks`

`far.shyworks({ on, x, id, need: 24, sets })`: a machine that only runs while she looks away; finished after `need` seconds of that.

### `tableau`

`far.tableau({ on, x, stages, at, live })`: another picture each time she comes. `stages` are painters `(b, s, it)` or `null`; `at: (w) => n` chooses.

### `somebody`

`far.somebody({ on, x, to, walks: 'always', sits: 'looks', stays: 3, carries, head, pace: 11, size: 1 })`: a small figure with something to do. `walks` also `with`, `against`; `sits` also `sits`, `waves`; `carries` `suitcase ladder umbrella broom` or a painter; `head` `cap hat bare`.

### `windows`

`far.windows({ on, x, y, at: [[dx, dy]], size: [5, 7], lit, each, house: true, hint })`: lit windows that go dark while she runs. `lit: (w) => n` counts something instead, such as how many letters were brought.

### `stilt` and `strider`

`far.stilt({ on, tall: 210, pace: 21, hint, stands })` is the heron, large; `far.strider({ on, way: 1, pace: 30, tall: 176, hint })` only its legs. It is one animal: within one hour it is in one land only.

A land with a heron of its own asks `far.taken('stilt', w, land)` whether it is somewhere else, and calls `far.apart('stilt', w, land)` in every step it is seen.

### `leviathan`

`far.leviathan({ on, y, way: -1, pace: 17 })`: a village swimming by. Needs a high open room.

### `train`

`far.train({ on, way: 1, pace: 74, cars: 7, hint })`: best on a `viaduct`; stops with one window behind the `hint`.

### `threader`

`far.threader({ on, x, y, to, long: 620, time: 11, sag: 60, thick: 9 })`: something long from one hole to another; needs a `rockface`.

### `far.arrow` and `cursor`

`far.arrow({ on, x, y, size: 1, hint })` clicks a star; `far.cursor({ on, size: 3.4, twice, way, hint })` clicks and glides on. Once a day in the whole world, the cursor once in a save, from her third visit on. Decoration only.

### `passing`

`far.passing({ on, paint, wide: 100, way: 1, pace: 24, path, sits, flees, calls, calling: 120, large })`: whatever a land wants to have pass by. `paint({ d }, s, it)` draws round its foot at (0, 0), looking right. `sits` is `stops`, `slows`, `sinks` or `hurries`.

### `blackout`

`far.blackout({ on, pace: 85, lasts: 50, hint })`: the windows of a `city` go dark. `on` has to be a layer with a `city`.

### `dropout`

`far.dropout({ on, x, y, size: 24, after: 9 })`: a square falls out of the distance; its hole stays. Needs a place where the layer has something painted.

### `beast` and `legs`

In `front`: `far.beast({ way: -1, pace: 105, high: 150 })` and `far.legs({ way: 1, many: 2, pace: 150 })` go past before her and cover everything for a moment. Only in rooms without danger.

### `far.leaves`

In `front`: `far.leaves({ way: -1, many: 13 })`, a gust of leaves now and then. The leaves of a paper are [something else](#papers).

### `bough`, `far.spider`, `drops`

In `front`, always there: `far.bough({ x, y, way, long: 190 })`, `far.spider({ x, y, long: 150 })` that hangs before the picture and does nothing, `far.drops({ many: 24 })`.

## Papers

```js
import { sign } from '../kit/parts/notes/sign.js' // label, carving, poster, blackboard, note, book: each in its file
import { heightMarks } from '../kit/parts/notes/heights.js'
import { journal, paperOf } from '../kit/text/pages.js'
```

What can be read is a paper: `leaves`, one after the other, turned with left and right. A leaf is a text or `{ title, text, by, art(pen, w, h), tall: 60, shows }`. `shows` says in a sentence, with a capital and a full stop, what is drawn; `art` without it throws. [What the pen can do](#drawings-on-paper) stands below. A text too long for the view goes on over the page by itself, on a phone sooner than on a wide screen, so nothing may depend on where the page is turned. `w.read({ leaves, leaf: 3 })` opens it at the fourth of `leaves`, wherever that one has come to lie.

`look`: `letter torn postcard map tape ledger child slate night cookery notice blue old`. A `postcard` has been through the post; `stamp: 'fresh'` on its leaf leaves the postmark away, `stamp: false` the stamp as well.

What she has read is in her book for good, as `page:<id>`. **Something with `leaves` needs an `id`, or it can be read but is never in her book.** `check.mjs` says so.

Which: a few words on the way `sign`; the name of a thing `label`; words in the rock `carving`; large and coloured `poster`; something to take along `note`; many pages in one place `book`.

### Drawings on paper

The words of a land stand in its `texts.js`, what is drawn beside them in its `drawings.js`, by the same names. `papers` in `texts.js` says with `shows` what a drawing is of; whoever draws adds `tall` and `art`:

```js
// texts.js
export const papers = {
  plums: { title: 'Plums', look: 'cookery', text: 'Text one.', shows: 'A bowl of plums on a cloth.' },
}
// drawings.js
import { cream } from '../kit/text/tints.js'
export default {
  plums: {
    tall: 60,
    art(pen, width) {
      pen.from(width >> 1).ring(0, 30, 24, 10).use(cream).disk(-8, 28, 5).disk(6, 27, 5)
    },
  },
}
// where the things stand
import { drawn } from '../kit/text/pages.js'
const leaves = drawn(papers, drawings)
at(40, 75, note({ id: 'plums', look: papers.plums.look, leaves: leaves.plums })),
```

`tests/lands/drawings.test.mjs` finds both files by itself: every drawing needs a paper of that name with `shows`, and has to stay on its sheet.

All strokes return the pen, so they can be written one after the other. Coordinates are pixels, whole numbers.

| stroke                                                                |                                                                                                    |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `use('ink' \| 'second' \| 'faint' \| colour)`                         | the colour from now on, `use()` is ink again; papers have three of their own, more in `tints.js`   |
| `from(x, y)`                                                          | moves the zero: after `from(width >> 1)` a drawing lies round its middle on narrow sheets and wide |
| `ruler(true)`                                                         | straight lines, `ruler(false)` by hand again                                                       |
| `line(x, y, X, Y)`, `arrow(…)`, `dot(x, y, r)`                        |                                                                                                    |
| `path([x, y, x, y, …])`, `curve([…])`, `dotted([…], gap)`             | through many points: with corners, round, as dots                                                  |
| `fill([…])`, `shape([…], inside, round)`                              | a filled outline; the same with a line of ink round it                                             |
| `box(x, y, w, h)`, `ring(x, y, r, ry)`, `disk(x, y, r, ry)`, `arc(…)` | `ry` for an ellipse                                                                                |
| `hatch(x, y, w, h, gap)`                                              | shade                                                                                              |
| `words(text, x, y, options)`                                          | small letters                                                                                      |
| `glue(x, y, (b) => …)`                                                | a painted picture, with a brush                                                                    |
| `girl crumb tree house water star clock`                              | ready ones: she, a loose square, …; `(x, y, …)` is the foot                                        |

`mirrored(points)` and `placed(points, x, y, turn, large)` from `kit/text/sketch.js` make a whole outline of half a one, and turn and move one. Look at papers with `node tools/lands/papers.mjs out.png seam unfinished/jugs`, and with `--view 171` as on a phone.

### `sign`

Words that are read by standing there. Its foot stands on the ground.

| option                | default                |                                                                                                                            |
| --------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `text`                | needed                 |                                                                                                                            |
| `look`                | `'board'`              | `board`, `panel` (on the wall, `up: 30`), `stone`, `hung` (from the roof, `drop: 18`; swings and creaks when she bumps it) |
| `points`              | `0`                    | 1 or -1: an arrow                                                                                                          |
| `stuff`               | `'wood'`, panel teal   |                                                                                                                            |
| `width`, `up`, `font` | `120`, `17`, `'plain'` | the text breaks at `width` pixels                                                                                          |
| `lit`                 | `false`                | shines in the dark                                                                                                         |
| `leaves`, `paper`     | none, `'notice'`       | more to read with E, and its look                                                                                          |

As wide as its text and 13 px more. No upright wall is needed.

```js
at(11, 75, sign({ id: 'rules', text: 'RULES', look: 'panel', leaves: ['Text one.', 'Text two.'] })),
```

### `label`

`label({ text, look: 'stake', width: 70, up: 10 })`: `stake` in the ground; `tag`, `card`, `brass` on something, `up: 26`.

```js
at(17, 75, label({ text: 'JAM', look: 'tag' })),
```

### `carving`

`carving({ text, font: 'plain', width: 130, up: 28, glows: false })`: cut into the wall behind. Needs `.` squares, in the open there is no wall. With `glows: true`, or while the signal `glows` names is on, it can be read in the dark.

```js
at(23, 75, carving({ text: 'HERE', up: 28 })),
```

### `poster`

`poster({ look: 'rail', title, text, art(b, w, h), tones, width: 50, tall: 36, worn, up: 24, leaves, paper })`: looks `rail lost show tea sea`. On a wall; dark in the dark, so hang a lamp by it.

```js
at(30, 75, poster({ id: 'tea', look: 'tea', title: 'TEA', text: 'Text one.' })),
```

### `blackboard`

`blackboard({ text, leaves, art(pen), width: 84, tall, stand: true, up: 16 })`: with `stand: false` on the wall, `up: 28`.

```js
at(37, 75, blackboard({ id: 'sums', text: 'ONE AND ONE', leaves: 'Text one.' })),
```

### `note`

A paper that she picks up with E. While she sits still it glints, from up to two screens away.

| option          | default          |                                                                                                          |
| --------------- | ---------------- | -------------------------------------------------------------------------------------------------------- |
| `id`, `leaves`  | needed           | `leaves` also as one text; without them it is a paper of the world, see below                            |
| `title`, `look` | none, `'letter'` |                                                                                                          |
| `lies`          | `'flat'`         | `flat leaning pinned crack bottle boat`: 9, 11, 46, 38, 10, 15 px high; `pinned` and `crack` want a wall |
| `stays`         | `false`          | it is left there and can be read again                                                                   |
| `sets`          | none             | kept                                                                                                     |
| `when`          | always           |                                                                                                          |

```js
q: note({ id: 'note', title: 'Title', leaves: 'Text one.', sets: 'read' }),
```

Behind a `?` it does not glint before that was entered.

A page of the five books, a loose note or a letter in `src/lands/books/texts.js` has its words and its look there: only say which, as `'page:nell-7'`. The words may still be on their way when she picks it up; it opens as soon as they have come.

```js
at(70, 73, note({ id: 'page:nell-1', lies: 'pinned' })),
```

### `journal`

`journal(id, { title, look, pages: { first: 'Text.' } })` gives papers by name, to be laid down with `note(log.first)`. Their ids are `<journal>-<name>`. In her book they are bound together as soon as she has one. Call it once, outside the land. A page that somebody goes on writing on is `(w) => leaves`.

`paperOf(id)` is a paper by its id, `has(w, id)` whether she has read it, `collected(w)` all of them.

### `book`

`book({ id, title, leaves, look, on: 'lectern', cover: 'brown', sets })`: is read where it lies and can be opened again. `leaves` may be `(w) => [...]`. `on: 'shelf'` lies on something: give `dy`. Covers `red teal violet brown`. 22 by 33 px, on a shelf 8 px high.

```js
at(45, 75, book({ id: 'guests', title: 'Guests', on: 'lectern', cover: 'teal', leaves: 'Text one.' })),
```

### `heightMarks`

`heightMarks({ id, from: 6, to: 9, last, says })`: a doorpost with a stroke for each year, 14 by 52 px, and the first and last age on small boards at its left side. Where the last is hers a new one appears once she stands against it for 1.2 s; kept.

```js
at(51, 75, heightMarks({ id: 'marks', from: 6, to: 9 })),
```

## Finds

Each in its file under `kit/parts/finds/`: `find odd plinth shelf skysquare cup gift girl done rings`.

### `find`

A small treasure for this land. It shows itself over her head and is kept as `<land>/<id>`.

| option  | default        |                                                                                                                        |
| ------- | -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `id`    | needed         | without a `look` also what it is: `spoon`, `spoon-2`                                                                   |
| `look`  | from the `id`  | `key button marble coin acorn spoon shell feather egg bell bottle tooth stamp bolt thimble star`                       |
| `name`  | none           | written over it for a moment                                                                                           |
| `way`   | the look's own | `take` by touch, `pull` with three times E, `roll` away from quick feet, `drift` up when she runs past, `listen` first |
| `range` | `44`           | how far it rolls                                                                                                       |
| `sets`  | none           | kept                                                                                                                   |

By themselves `egg bell thimble` are touched, `key spoon bottle tooth bolt` pulled, `button marble coin acorn` roll, `feather stamp` drift, `shell star` are listened to.

```js
at(76, 75, find({ id: 'feather', name: 'a feather' })),
```

### `odd`

The one odd thing of a land, out of `src/lands/odds.js`: hers by a touch, also with full hands. Kept as `odd:<land>`. It gleams within 210 by 120 px.

`odd(odds.marsh)`, with `sets` or `when`: `odd({ ...odds.marsh, when: 'answered' })`. Never make up another one; each land has exactly one.

```js
import { odds } from '../odds.js'
c: odd(odds.edge),
```

### `plinth`

Shows an odd thing under glass once she has it, with a card that is wrong and on a later visit one that is right: `plinth(odds.edge)`, 28 by 24 px. It fills when she comes within 30 px, the card opens within 17 px. For the museum of the burrows. `oddCount(w)` says how many she has.

### `shelf`

A shelf on the wall that fills with what she has found. **Its square is the middle of its lower edge**, and it hangs exactly there: two rows above the floor.

`ids` the finds: `'spoon'` of this land, `'edge/spoon'` of another, `'edge/old:key'` if the id does not say the look; `across: 6`; `sets` once it is full, kept. Only for [`find`](#find), not for odd things.

```js
s: shelf({ id: 'board', ids: ['spoon', 'guide-life/button'], sets: 'complete' }),
```

### `skySquare`

`skySquare({ sky: 'rain' })`: a square of weather to take along, `sky:rain` in the save. `rain snow wind fog storm stars`. One of each in the world; lies behind a `weatherDoor`.

```js
at(82, 75, skySquare({ sky: 'rain' })),
```

### `cup`

`cup({ warm: false, glaze, says })`, 12 by 9 px: a cup somebody has left, warm or cold. Glazes `white blue red green`. Can only be looked at. Give it a table or a ledge.

```js
at(56, 75, cup({ warm: true, glaze: 'green' })),
```

### `setting`

`setting({ id, look: 'second', card })`, 78 by 30 px: a table laid for two; `second` one place is untouched, `gone` one has left, `kept` one is kept free, with a name on the `card`. Its top is a ledge 21 px up.

```js
at(62, 75, setting({ id: 'table', look: 'second', card: 'YOU' })),
```

### `gift`

One of her three tools: `gift({ gear: 'umbrella', from: 'case', sets, when })`. She presses Take and holds it up for 2.3 s; `gear:umbrella` in the save. `gear`: `handheld cable umbrella`; `from`: `case nest box hands` (50, 28, 34, 40 px high), or a drawing of your own, `{ h, up, paint(b, x, y, open), glass? }`, on which it lies `up` pixels high; reach 16. `sets` is kept. Each tool lies in one land only. If she already has it, it is not there.

```js
g: gift({ gear: 'umbrella', from: 'case', sets: 'taken' }),
```

### `girlThen`

`girlThen({ id: 'girl:one', does: 'look', face: 1, sits: false, deep: 0, sets })`: the other girl, only on the old page (`then`), seen through the handheld. `look feed fish draw wait`. If she is watched for 0.9 s she waves, once; that is kept.

```js
at(88, 75, girlThen({ id: 'girl:guide', does: 'look' })),
```

### `done`

`done(w, it, { x, y, sets })` in a part of your own: something is finished for good. One ring, one sound, the animals near it look up. Paint it changed by `w.kept(it)`. Kept; a second call does nothing and returns false. Needs an `id`.

`ring(w, land, x, y, { from: 5, to: 46, lasts: 0.9 })` in `kit/ring.js` is the ring alone. For notes to hear take `w.play`, see [look-and-sound](look-and-sound.md).

## Rides

```js
import { cart, summon } from '../kit/parts/rides/index.js'
```

A ride carries her along a line through the space in between. It waits where it was left and comes when she calls it from its other end. Its square is where it stands at first. The examples are those of `tests/lands/benches/rides.js`, where every ride is taken both ways.

| all of them take | default         |                                                                                                                                                                                          |
| ---------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `to`             | needed          | `[squares right, squares down]` from its square to **the floor at the other end**, or a list of such points on the way; a third number rounds that corner. Or `{ x, y }`, `{ trail, x }` |
| `from`           | its square      | another start                                                                                                                                                                            |
| `far`            | `false`         | waits at the other end at first                                                                                                                                                          |
| `when`           | always          | stuck until then                                                                                                                                                                         |
| `halfway`        | none            | `[right, down]`: a ledge where she can jump off and call it again; as `{ x, y, when }` only there once its signals are on                                                                |
| `held`           | none            | a signal: until then it stays at its first end and does not come when she rings; on for good once she has set out from there                                                             |
| `sets`           | none            | once she has ridden from one end to the other, kept                                                                                                                                      |
| `into`           | none            | the land its other end lies in                                                                                                                                                           |
| `bore`           | `true`          | the tunnel goes through whatever it crosses, houses as well; `false` draws none                                                                                                          |
| `trestles`       | 58 or 66        | pixels between what holds the rails of a `cart` or the trough of a `slide` or `flume` up in the open; `false` for none, where the land shows what does it                                |
| `brisk`, `calls` | `1`, the ride's |                                                                                                                                                                                          |

Without a key a ride goes at 0.6 of its speed: holding the way makes it faster, the other way turns it round, Jump lets go in the open. In rock it draws its own tunnel, so nobody has to dig one in the map. Both ends need floor and three open rows. Never past a [bolted](moving.md) gate: a ride ignores gates. `summon(it, 0)` or `(it, 1)` sends an empty one to an end. For a vehicle of your own see `ride` in `kit/parts/rides/ride.js`. With `even: true`, there or in the options of one ride, it keeps its full speed whether she pushes or not.

| wanted                                  | take                                                                                                                           |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| over a gap or through a hill, both ways | `cart`; `ropeway` and `zip` over the open; `bird` and `boat` only in the open; `tunnel` through earth; `tube` round any corner |
| up and down                             | `bucket` far, `pole` fast, `paddles` without waiting, `leaf` for quiet; `balloon` needs nine open rows                         |
| only down                               | `slide`, `flume`                                                                                                               |

From `tube` and `tunnel` she cannot jump off on the way.

For a vehicle of your own, `ride` in `kit/parts/rides/ride.js` lists every hook of a drawing. Among them: `ledge(b, halt, it, w, t)` draws what stands at a halfway instead of the post with a lamp, `bore.look` says what it is dug through (`materials` and `back`), `atop: true` draws the vehicle before the old doors and arches of the road, and whoever writes one of `it.halts` into `it.trip.stopAt` has it stop there and let her off.

### `cart`

A mine cart on rails, 48 by 26 px; 68 px of room over its line. `bells: []` and `beams: []`, squares to the right of the start: bells to reach for (Up), beams to duck under (Down).

```js
k: cart({ id: 'cart', to: [24, 0], bells: [12], sets: 'crossed' }),
```

### `bucket`

A tub on a chain, straight up or down, with another as its counterweight on the side of `side: 1`. Leave five rows over the upper end for its wheel. Loads in it make it sink faster and rise slower. `b: bucket({ id: 'bucket', to: [0, 43] })`

### `ropeway`

A basket on a cable, which runs 72 px over the points. `sag` in pixels, `bells`. `r: ropeway({ id: 'ropeway', to: [76, 0], bells: [30, 34, 38] })`

### `zip`

A coat hanger on a slanting rope, 50 px over the points; fast down, hand over hand up. `z: zip({ id: 'zip', to: [16, 20] })`

### `pole`

A brass pole through a floor; at both ends at once. `o: pole({ id: 'pole', to: [0, 43] })`

### `paddles`

An endless chain of pails without a button; she jumps on and off. Not a ride with `sets`. `turn: 1` rises on the right, `gap` squares between pails, `speed: 62`, `holds` what lies in them. Three open squares on either side. `p: paddles({ id: 'paddles', to: [0, -23] })`

### `slide`

A chute, down only. `back: true` (or a signal) puts a rope in it to climb up again. Without that build another way back. `s: slide({ id: 'slide', to: [[6, 14], [2, 30], [9, 43]] })`

### `flume`

A log in running water, down only; it is hauled up again by itself. `f: flume({ id: 'flume', to: [[8, 3], [14, 14], [26, 20]] })`

### `tube`

A pipe that sucks a capsule through; may turn any way, and she cannot get out on the way. With `buried: true` it runs unseen between its two mouths, through rock and behind whatever rooms lie on its way. `t: tube({ id: 'tube', to: [[0, -6], [16, -6], [16, -15], [90, -15], [96, -23], [104, -23]] })`

### `boat`

Rows over water between two shores, follows its level, is stuck without any. `rocks: []` squares from the start, pushed off with Down or Up; `moor: 4` squares from shore to boat where the water is a pool. `g: boat({ id: 'boat', to: [31, 0], rocks: [16] })`

### `balloon`

A basket under a balloon; needs nine open rows over its foot. Holding the way up burns, hot enough to light a fire. `l: balloon({ id: 'balloon', to: [[0, -10], [65, -20]], halfway: [13, -7] })`. Not the balloon that comes to a [`flagpole`](#flagpole).

### `bird`

A heron as tall as a gate, with a saddle. Open air all the way; it never goes through rock. `h: bird({ id: 'bird', to: [96, 0] })`

### `leaf`

A leaf as large as a bed, straight down while she lies still; Left and Right hold it back. `w: leaf({ id: 'leaf', to: [0, 23] })`

### `tunnel`

A mole's way through the earth between two hills; she crawls in and is a bulge until she is out. `m: tunnel({ id: 'tunnel', to: [22, 0] })`

## Stops and travel

```js
import { flagpole, moleStop, platform } from '../kit/parts/travel/index.js'
```

Three nets that cross the whole world. A land only sets the pole, the hill or the platform; every stop is written down once in `src/lands/stops/index.js`, with its land, the place she stands, its picture and its name, which is shown and said when it is chosen. **A stop that is not in that list throws; the lists are full, so take the names from there**: `moles` stops at `burrows waterworks undercroft mines clockwork marsh road`, `balloon` at `harbour marsh canopy edge burrows`, `coach` at `rail veranda harbour edge`. The thing has to stand at the place the list gives.

She learns a stop by coming within 40 px of it, and may go there from any other of the same net. Left and Right choose, E goes, Down gets out. `sets` on all three: a signal of its land, kept, once she has **come** by it.

### `moleStop`

`moleStop({ stop, side: 1, sets })`: a platform six squares wide, its square in the middle, and a hill with the hole that reaches ten squares to `side`. Behind the hole 350 px of rock have to be free of rooms, or open ground to go down under. E rings, reach 30.

```js
m: moleStop({ stop: 'cave', side: -1 }), // bench travel
```

### `flagpole`

`flagpole({ stop, set: [3, 0], tall: 5, up: 400, rope: false, side: 1, sets })`: needs `item:flag`. `set` is where the basket comes down, squares from the foot. The sky over it has to be open for `up` pixels; with `rope: true` only the basket comes down, for a shaft.

### `platform`

`platform({ stop, side: 1, when, sets })`: twelve squares wide, its square in the middle. E raises the signal and the coach comes. Without `when` or an open stop the arm is stuck.

Rooms for these three stand in `tests/lands/benches/travel.js`.

## Recipes

Every room is 40 by 20 squares. A map shows its lowest rows; the first of them goes on above, up to a roof one square thick. All of them stand in `tests/lands/benches/guide-life.js` and are played with keys in `tests/lands/guide-life.test.mjs`. To see one:

```
node tools/lands/shoot.mjs out.png --bench guide-life --at=<140000 + 640 * n + 16 * col>,<6404 + 260> --keys ":60"
```

### Somebody with a day

He hammers from six, sets out for his chair at twelve and lies down after ten in the evening; each place has its own line. The chair is a thing of its own, and he stands if she has taken it. Steps of one square need no `by`.

```
#......................................#
#.......................s..............#
#.....................=====............#
#....................======............#
#..n................=======............#
========================================
========================================
========================================
```

```js
things: {
  n: person({
    id: 'bram',
    look: 'bram',
    route: [
      { at: 6, to: [0, 0], job: 'hammers', name: 'work' },
      { at: 12, to: [21, -3], act: 'sit', on: 'chair', job: 'reads', holds: 'newspaper' },
      { at: 22, to: [4, 0], act: 'lie' },
    ],
    says: ['Text one.', { stop: 'work', say: 'Text two.' }, { hour: [22, 6], say: 'Text three.' }],
  }),
  s: chair({ id: 'chair' }),
},
```

### A letter that opens something

She brings the letter, he reads it and hangs it up beside him, and the gate opens. `sent:fen` is in the save, so the gate stays open. The square of the letter is the place on the wall.

```
#............................=.........#
#......................................#
#......................................#
#..........T..f..............g.........#
========================================
========================================
========================================
```

```js
things: {
  f: person({ id: 'fen', look: 'fen', face: -1, says: ['Text one.'] }),
  T: letterFor({ who: 'fen', stays: 'pinned', up: 20, says: 'Text two.' }),
  g: gate({ when: (w) => w.found.has('sent:fen'), tall: 3 }),
},
```

### A wish

He wants the crate, keeps it and thanks her: `sets` in a wish is kept. Later he talks about it (`has`). A crate goes home when it is left out of sight, so there is always one until he has it.

```
#............................=.........#
#......................................#
#......................................#
#.....c.........h............g.........#
========================================
========================================
========================================
```

```js
things: {
  c: crate({ id: 'crate' }),
  h: person({
    id: 'hodge',
    look: 'hodge',
    face: -1,
    says: ['Text one.', { has: 'crate', say: 'Text three.' }],
    wants: { crate: { say: 'Text two.', sets: 'thanked' } },
  }),
  g: gate({ when: 'thanked' }),
},
```

### Overhearing two

Sitting still she hears them; the one who sees her coming greets her. Put a hint in a `chat`, never the only one: it is said again, but only to somebody who sits.

```
#......................................#
#......................................#
#......................................#
#..............a..b....................#
========================================
========================================
========================================
```

```js
things: {
  a: person({
    id: 'cal',
    look: 'cal',
    chats: [[{ cal: 'Text one.' }, { wyn: 'Text two.' }]],
    says: [{ hail: true, say: 'Text three.' }, 'Text four.'],
  }),
  b: person({ id: 'wyn', look: 'wyn', face: -1, job: 'knits', says: ['Text five.'] }),
},
```

### A mouse on the plate

She frightens it, it runs home through its hole one square high and rests on the plate for 30 seconds, and she goes back through the open gate. For a place she has to stay in, let the plate `keep` or let the gate lead to a lever.

```
#...=...............======.............#
#...................======.............#
#...................======.............#
#...g........m.............p...........#
========================================
========================================
========================================
```

```js
things: {
  g: gate({ when: 'pressed' }),
  m: life.mouse({ id: 'mouse', nest: 14 * 16, stays: 30 }),
  p: plate({ sets: 'pressed', weight: 0.2 }),
},
```

### A trade

The bird takes the lantern off her head when she waits. She fetches the jar, comes near, and the bird lets go of the lantern to take that. The jar lies more than 190 px from the perch, or the bird has it first.

```
#......................................#
#.............m........................#
#...........-----......................#
#......................................#
#......................................#
#..l...............................j...#
========================================
========================================
========================================
```

```js
things: {
  l: lantern({ id: 'lantern' }),
  m: life.magpie({ id: 'magpie', nest: [0, 0] }),
  j: jar({ id: 'jar' }),
},
```

### The goat in the doorway

The loaf lies out of its reach; set down (Down and E) 9 squares away it brings the goat out, and she is past it while it chews. The doorway is three squares high, the highest a goat can fill.

```
#...........................===........#
#...........................===........#
#...........................===........#
#......................................#
#......................................#
#...b........................g.........#
========================================
========================================
========================================
```

```js
things: { b: loaf({ id: 'loaf' }), g: life.goat({ id: 'goat' }) },
```

### Moths to a gate in the dark

They follow the lantern she carries. While they are at the crystal the gate is open. Not kept: when she goes on with the lantern they come along and it shuts behind her, so here she sets the lantern down first.

```
#............................=.........#
#......................................#
#......................................#
#..l......m..................g.........#
========================================
========================================
========================================
```

```js
dark: 0.85,
things: {
  l: lantern({ id: 'lantern' }),
  m: [
    life.moths({ id: 'moths', dy: -40, sets: 'gathered', at: [13 * 16, 10] }),
    lamp({ look: 'crystal', dx: 13 * 16, when: 'gathered' }),
  ],
  g: gate({ when: 'gathered' }),
},
```

### A boar and a wall

She goes over its back, waits until it is home, and throws the stone at the wall from a run. The thud calls the boar, and the wall is broken for good. With `by: 3` the stone alone is not enough. Twelve level squares between the two.

```
#............................===.......#
#............................===.......#
#......................................#
#......................................#
#..s........b.................c........#
========================================
========================================
========================================
```

```js
things: {
  s: stone({ id: 'stone' }),
  b: life.boar({ id: 'boar' }),
  c: cracked({ id: 'wall', h: 3, by: 3 }),
},
```

### Up on a spider

From the step she crawls onto its back (Down and right) and stays still; it carries her above the edge, and she jumps off. Whoever jumps at it sends it up without her, and so does any light.

```
########################################
#..........s...........................#
#......................................#
#......................................#
#......................................#
#......................................#
#..............=========================
#..............=========================
#..............=========================
#..............=========================
#..............=========================
#..............=========================
#..............=========================
===========....=========================
========================================
========================================
========================================
```

```js
dark: 0.85,
things: { s: life.spider({ id: 'spider', dx: 4, drop: 205 }) },
```

### An owl that knows

While she sits it stares at the wall on the right. `?` looks like rock, `,` stays covered until she is in it. With the paper read the owl looks at her.

```
#..............................=========
#...............................?,,,,,,=
#............o..................?,,,,,,=
#...........---.................?,,q,,,=
#..............................=========
#..............................=========
========================================
========================================
========================================
```

```js
things: {
  o: life.owl({ id: 'owl', knows: [{ x: 20 * 16, y: 16, until: 'read' }] }),
  q: note({ id: 'note', title: 'Title', leaves: 'Text one.', sets: 'read' }),
},
```

### A light far off that answers

The room has a `name`, its air is `:`. She sits down by the chair for three seconds, the lamp goes up, and only then the odd thing lies on the right. The land is wrapped in [`withBackdrop`](#withbackdrop) with the `lanternFar` shown there; `from` is the floor by the chair, `sets: 'answered'`.

```
#::::::::::::::::::::::::::::::::::::::#
#::::::::::::::::::::::::::::::::::::::#
#::::::::::::::::::::::::::::::::::::::#
#::::::::::s::::::::::::::::o::::::::::#
========================================
========================================
========================================
```

```js
things: { s: chair({ id: 'seat' }), o: odd({ ...odds.marsh, when: 'answered' }) },
```

### A tool, and what is said about it

The note in the lid is only there once the case is open. Conditions of one beat all have to hold, so the second text waits for the umbrella and for a second meeting.

```
#......................................#
#......................................#
#......................................#
#.....p......g...n.....................#
========================================
========================================
========================================
```

```js
things: {
  p: person({
    id: 'nell',
    look: 'nell',
    says: ['Text one.', { gear: 'umbrella', first: false, say: 'Text two.' }],
  }),
  g: gift({ gear: 'umbrella', from: 'case', sets: 'taken' }),
  n: note({ id: 'lid', leaves: 'Text three.', when: 'taken' }),
},
```

### Finding and showing

The shelf knows its finds as `<land>/<id>`; this land is called `guide-life`. The odd thing goes under the glass, not on the shelf.

```
#......................................#
#......................s...............#
#......................................#
#..a......b......c..............p......#
========================================
========================================
========================================
```

```js
things: {
  a: find({ id: 'spoon', name: 'a spoon' }),
  b: find({ id: 'button', name: 'a button' }),
  c: odd(odds.edge),
  s: shelf({ id: 'board', ids: ['spoon', 'guide-life/button'], sets: 'complete' }),
  p: plinth(odds.edge),
},
```

### A log in pieces

Two sheets of one journal, one on the ground, one on the wall, and a stand where whatever she has lies open together. `log` is `journal('log', { title: 'The Log', look: 'ledger', pages: { first: 'The first page.', second: 'The second page.' } })`.

```
#......................................#
#......................................#
#......................................#
#....s......q......r........l..........#
========================================
========================================
========================================
```

```js
things: {
  s: sign({ text: 'THIS WAY', points: 1 }),
  q: note(log.first),
  r: note({ ...log.second, lies: 'pinned' }),
  l: book({
    id: 'lectern',
    title: 'The Log',
    on: 'lectern',
    leaves: (w) =>
      ['first', 'second'].map((one) =>
        w.found.has('page:log-' + one) ? paperOf('page:log-' + one).leaves[0] : 'Nothing yet.',
      ),
  }),
},
```

### A ride over a gap

`to` leads to the floor of the other side. The bell hangs over the middle, Up reaches it. Whoever jumps off lands in the thorns and is wound back to where she got in.

```
#......................................#
#......................................#
#......................................#
#....k.................................#
=========.................==============
=========.................==============
=========.................==============
=========^^^^^^^^^^^^^^^^^==============
```

```js
things: {
  k: cart({ id: 'cart', to: [24, 0], bells: [12], sets: 'crossed' }),
},
```

## What surprises

- `console.log(it)` prints the whole world, for minutes. Print `it.x`, `it.name`.
- `at` of a stop is the hour somebody **sets out**. At 12 sharp he is still at work.
- Things animals and `moths` set are gone when they leave. A gate behind such a signal shuts again, behind her as well: leave a way back, or let the gate lead to something that is kept.
- `letterFor` finds its person by `id`. A person with the look `fen` and the id `keeper` never gets a letter for `fen`, unless `by: 'keeper'`.
- `hint`, `x`, `to` of actors are world pixels, `at` and `path` of animals are pixels from their square, `to` of rides and people are squares from theirs.
- A `flock` without a `goal` never sits, and without `sets` nobody knows.
