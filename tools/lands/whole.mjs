// Holds finished lands against what they promised each other.
//
//   node tools/lands/whole.mjs                every land that is built
//   node tools/lands/whole.mjs marsh road     these lands
//
// It looks for every loose square and its hole, every leaf, tool, letter, fire and stop in the land that
// promised it, at the place that the game's own lists name: whoever moves one changes the list as well. It
// says what is missing, what is there twice, what nobody agreed on, and which openings between two lands are
// not where they should be. The promises stand in agreed.mjs and in the lists named there.
import { parseArgs } from 'node:util'
import { newGame } from '../../src/game/index.js'
import { fires } from '../../src/lands/fires.js'
import { lands as places, places as everywhere } from '../../src/lands/places.js'
import { stops } from '../../src/lands/stops/index.js'
import { colOf, rowOf, size, solid, ledge } from '../../src/lands/kit/tiles.js'
import { big } from '../../src/lands/kit/parts/squares/big.js'
import { greatHole } from '../../src/lands/kit/parts/squares/great-hole.js'
import { hole } from '../../src/lands/kit/parts/squares/hole.js'
import { greats, squares } from '../../src/lands/squares/list.js'
import { lands as country } from '../../src/stream/rules.js'
import { letters, pages, passages, seats, signals, sources } from './agreed.mjs'
import { load, started } from './read.mjs'
import { signalsOf } from './specs.mjs'

const all = [...everywhere.map(({ id }) => id), 'road']
// How far a thing may stand beside its place in a list, in pixels.
const near = 24

/** Everything a land promised: `{ name, x, y }`, without a place where none is agreed. */
export function promisesOf(id) {
  const named = (kind, names = []) => names.map((name) => ({ name: kind + name }))
  const placed = (kind, side) =>
    Object.entries(squares)
      .filter(([, one]) => one[side][0] === id)
      .map(([art, { [side]: place }]) => ({ name: kind + art, x: place[1], y: place[2] }))
  const [x, y] = seats[id] ?? []
  return [
    ...placed('square:', 'lies'),
    ...placed('hole:', 'home'),
    // By the signal that it sets once it is home.
    ...named('road/home-', greats[id] && [id]),
    ...named('great hole:', id === 'road' ? Object.keys(greats).filter((art) => greats[art].home) : []),
    ...fires.filter(({ land }) => land === id),
    // Where she stands there. The post, the pole or the platform itself is a few steps beside it.
    ...stops
      .filter(({ land }) => land === id)
      .map(({ net, id, x, y }) => ({ name: 'stop:' + net + '/' + id, x, y, near: 160 })),
    ...named('page:', pages[id]),
    ...named('', sources[id]),
    ...named(
      'sent:',
      Object.keys(letters).filter((who) => letters[who].includes(id)),
    ),
    ...named('odd:', id === 'burrows' ? [] : [id]),
    ...named('girl:', id === 'road' ? [] : [id]),
    { name: 'lantern:' + id, x, y },
  ]
}

const [cut, wound, heavy] = [hole({}), greatHole({ art: 'seam' }), big({ art: 'seam' })].map(
  ({ kind }) => kind,
)

// A land may give a great square or a hole ways of its own and leave the rest to the kit.
const made = (kind, base) => kind === base || Object.getPrototypeOf(kind) === base

/** The names by which the world knows a thing. */
export function namesOf(it) {
  const { kind, art, name } = it
  const fire = /^fire-(\d+)$/.exec(name)?.[1]
  return [
    /^(page|gear|item|tape|sky|odd|girl):/.test(name) && name,
    kind.square && art && 'square:' + art,
    made(kind, cut) && art && 'hole:' + art,
    kind === wound && 'great hole:' + art,
    made(kind, heavy) && art && 'road/home-' + art,
    kind.net && it.stop && 'stop:' + kind.net + '/' + it.stop,
    fire && 'fire:' + it.land.id + '-' + fire,
    name === 'tape-' + it.tune && 'tape:' + it.tune,
    /^sent:/.test(it.gives) && it.gives,
  ].filter(Boolean)
}

/** What a land has by these names, as a list of places for each. */
function belongings(land) {
  const has = new Map()
  const note = (name, place) => has.set(name, [...(has.get(name) ?? []), place])
  for (const it of land.things)
    // What sits on something that moves is nowhere in particular.
    for (const name of namesOf(it))
      note(name, { when: it.when, ...(!it.place && { x: it.homeX, y: it.homeY }) })
  // The same lantern can be looked at from several places. The first one is where the world counts it.
  for (const it of land.state.behind?.far ?? [])
    if (/^lantern:/.test(it.name) && !has.has(it.name)) note(it.name, it.from)
  return has
}

// Somebody who moves has a place for his letter in either home, and only one of the two is ever there.
const either = ([a, b, more]) =>
  !more && typeof a.when === 'string' && typeof b.when === 'string' && opposite(a.when, b.when)
const opposite = (a, b) => a === '!' + b || b === '!' + a

// Rewards and what lies in a drawer are no things yet. They are named where they are made.
const makers = { square: 'square', hole: 'hole', tape: 'tape', sky: 'skySquare', sent: 'letterFor' }
function mentions(source, name) {
  const [, kind, own] = /^([^:]*):(.*)$/.exec(name) ?? []
  const made = makers[kind] && new RegExp('\\b' + makers[kind] + "\\(\\{[^}]*'" + own + "'")
  return source.includes("'" + name + "'") || !!made?.test(source)
}

/** What is missing in a land, stands somewhere else or was never spoken of. */
function finds({ def, source }, land, tell) {
  const has = belongings(land)
  const promised = promisesOf(def.id)
  for (const { name, x, y, near: far = near } of promised) {
    const places = has.get(name)
    if (!places && !mentions(source, name)) tell('has no ' + name)
    if (places?.length > 1 && !either(places)) tell('has ' + name + ' ' + places.length + ' times')
    const [at] = places ?? []
    if (x === undefined || at?.x === undefined) continue
    if (Math.hypot(at.x - x, at.y - y) > far)
      tell('has ' + name + ' at ' + at.x + ',' + at.y + ', but the list says ' + x + ',' + y)
  }
  for (const name of has.keys()) {
    if (promised.some((one) => one.name === name)) continue
    const owner = all.find((id) => promisesOf(id).some((one) => one.name === name))
    tell('has ' + name + ', ' + (owner ? 'which belongs to ' + owner : 'which nobody agreed on'))
  }
}

/** Signals a land set for others, and names of the whole world that it waits for. */
function agreements({ def, source }, tell) {
  const { sets, asks } = signalsOf(def, source)
  for (const name of signals[def.id] ?? [])
    if (!sets.has(def.id + '/' + name)) tell('never sets ' + def.id + '/' + name)
  for (const name of asks.keys()) if (!known.has(name)) tell('waits for ' + name + ', which nobody has')
}
const known = new Set(
  all
    .flatMap((id) => promisesOf(id).map(({ name }) => name))
    .concat(Object.keys(squares).map((art) => 'home:' + art))
    .concat(Object.keys(letters).map((who) => 'letter:' + who)),
)

/** Whether a land is open where it goes over into another: null, or what is in the way. */
function closed({ sheet, col0, row0 }, { x, floor, y, from, to }, side) {
  const bitsAt = (px, py) => {
    const i = (rowOf(py) - row0) * sheet.cols + colOf(px) - col0
    return sheet.owner[i] >= 0 ? sheet.bits[i] : solid
  }
  const half = size / 2
  if (x !== undefined) {
    const own = x + side * half
    if ([1, 2, 3, 4].some((n) => bitsAt(own, floor - n * size + half) & solid)) return 'shut'
    return bitsAt(own, floor + half) & (solid | ledge) ? null : 'without a floor'
  }
  for (let px = from + half; px < to; px += size) if (bitsAt(px, y + side * half) & solid) return 'shut'
  return null
}

function seams(w, tell) {
  for (const passage of passages)
    for (const [n, id] of passage.lands.entries()) {
      const land = w.lands.get(id)
      const wrong = land?.sheet && closed(land, passage, n ? 1 : -1)
      if (!wrong) continue
      const { lands, x, floor, y, from, to } = passage
      const where =
        x === undefined ? 'x ' + from + '..' + to + ', y ' + y : 'x ' + x + ', floor ' + floor
      tell(id, 'is ' + wrong + ' at ' + where + ', on the way to ' + (lands[1 - n] ?? 'another land'))
    }
}

/** What is wrong with finished lands, one sentence each. `loaded` is what read.mjs gives for them. */
export function faults(loaded) {
  const w = country().wake(newGame())
  const list = []
  const tell = (id, text) => list.push(id + ' ' + text)
  for (const one of loaded) {
    const { id } = one.def
    finds(one, w.lands.get(id) ?? w.raise(one.def), (text) => tell(id, text))
    agreements(one, (text) => tell(id, text))
  }
  seams(w, tell)
  return list
}

async function main() {
  const { positionals } = parseArgs({ allowPositionals: true })
  const names = positionals.length ? positionals : places.map(({ id }) => id)
  const found = faults(await Promise.all(names.map((id) => load(id))))
  console.log(found.join('\n') || 'All of it is there: ' + names.join(', '))
  process.exitCode = found.length ? 1 : 0
}

if (started(import.meta)) await main()
