// Where she walks and nothing is within reach: floors without a thing that answers E, a find, a person, an animal,
// a mark or a mechanism, room by room, and the longest such stretch on the way from each entrance to each other.
//
//   node tools/lands/barren.mjs overflow
//        [--least 2]      only stretches of so many seconds at a run
//        [--rooms 2,1]    only these rooms, by column and row
//        [--all]          every way between two entrances, not only the dozen longest stretches on them
//        [--over]         turned over, along the roofs
//        [--gear ...] [--found ...] [--on ...] [--kept ...] [--change ...] [--bench ...]
//                         how the land is, as for explore.mjs
//
// What only moves or sounds in the picture counts half and is said apart: `4.0 s, 2.0 of them beside something that
// only moves or sounds` weighs as much as 3 s with nothing. Then it names what looks like a thing and has no
// answer: drawn, at hand from the floor, and E does nothing with it nor with anything that lies on it.
//
// It knows only things. What `look` paints into the ground, the far pictures and what other lands reach over the
// border are not among them. The ways are reckoned by squares (footways.mjs): whether a leap is made or a ride
// comes is a matter for explore.mjs. Where only a ride or a mechanism can lead on, a stretch ends.
import { parseArgs } from 'node:util'
import { climb, colOf, hidden, leftOf, rowOf, size, solid, water } from '../../src/lands/kit/tiles.js'
import { answerOf, withPaper } from './answers.mjs'
import { beginnings } from './beginnings.mjs'
import { footways } from './footways.mjs'
import { gearIn, savedAs } from './gear.mjs'
import { poseOf } from './poses.mjs'
import { prober } from './prober.mjs'
import { load, placeName, started } from './read.mjs'
import { waysInto, waysOf } from './through.mjs'
import { viewer } from './views.mjs'
import { ceilings, goals } from './walker.mjs'
import { body, open, reopen } from './world.mjs'

const stature = 34
const jump = 62
// Nobody walks past a thing without a glance to the side.
const aside = 24
// Smaller than this it is a detail of something else.
const least = 8

/**
 * Everything about a land that lies within reach of its floors.
 * @param {any} def
 * @param {{ gear?: string[], found?: string[], on?: string[], kept?: any, change?: any, over?: boolean,
 *   enters?: any[] }} options
 */
export function barren(
  def,
  { gear = [], found = [], on = [], kept = {}, change = {}, over = false, enters = [] } = {},
) {
  const { w, land } = open(def, gear, found)
  reopen(w, land, { found: [...w.found], kept, change })
  const { cols, rows, owner } = land.sheet
  const count = cols * rows
  const views = viewer(w, land)
  const probe = prober(w, land, gear, views, { kept, change }, { steps: 0 })
  probe.settle(on)
  const leaf = views.list.at.now

  // ---- what is where

  const known = withPaper(() =>
    land.things.filter((it) => !it.gone && !it.away && w.here(it, false)).map(about),
  )
  function about(it) {
    const spots = probe.spots.get(it.id) ?? [[it.x, it.y]]
    // She stands before it with empty hands.
    w.hero = { ...body(it.x, it.y), ground: { kind: 'ground' }, turned: over }
    w.waken(w.hero)
    w.gather()
    return { it, spots, covered: w.covered(it), ...answerOf(it, w, { roams: spots.length > 1 }) }
  }

  // ---- the floors

  const poses = land.things.filter((it) => !it.gone && !it.away).map((it) => poseOf(w, it))
  Object.assign(w, { boxes: [], floors: [], ropes: [], pools: [], columns: null })
  views.show(views.list.at)
  const floors = (over ? ceilings : goals)(w, land, leaf)
  // Below the lowest row of a land in the sky there is no ground, whatever the squares say.
  const beyond = over ? -cols : cols
  for (let i = 0; i < count; i++)
    if (!(leaf.bits[i] & (solid | water | climb)) && !(owner[i + beyond] >= 0)) floors[i] = 0
  const goal = floors.slice()
  if (!over) for (const pose of poses) for (const i of deck(pose)) floors[i] = 1
  views.show(null)
  // The top of whatever carries her: a table, a bridge that is a thing.
  function deck({ boxes, floor }) {
    const tops = boxes
      .filter((b) => b.right - b.left >= size)
      .flatMap((b) => across(b.left, b.right, () => b.top))
    const bent = floor
      ? across(floor.left, floor.left + floor.heights.length, (x) => floor.heights[x - floor.left])
      : []
    return [...tops, ...bent].filter((i) => i >= 0 && owner[i] >= 0 && !(leaf.bits[i] & solid))
  }
  function across(left, right, heightAt) {
    const list = []
    for (let c = colOf(left + size / 2); leftOf(c) + size / 2 <= right; c++) {
      const y = heightAt(leftOf(c) + size / 2)
      if (y !== null && y !== undefined) list.push(indexAt(leftOf(c), y - 1))
    }
    return list
  }
  function indexAt(x, y) {
    const [c, r] = [colOf(x) - land.col0, rowOf(y) - land.row0]
    return c < 0 || c >= cols || r < 0 || r >= rows ? -1 : r * cols + c
  }

  // ---- what of it is at hand in every square

  const near = new Float32Array(count)
  const beside = new Set()
  for (const one of known) if (one.much !== null) for (const spot of one.spots) reach(one, spot)
  function reach(one, [x, y]) {
    const { it, much, covered } = one
    const far = Math.max(aside, it.reach ?? it.kind.reach ?? 14)
    const [up, down] = over ? [far, stature + jump] : [stature + jump, far]
    const [c0, c1] = [x - it.w / 2 - far, x + it.w / 2 + far].map((v) => colOf(v) - land.col0)
    // Her feet may be so far above its top, and so far below its foot.
    const [r0, r1] = [y - it.h - down, y + up].map((v) => rowOf(v) - land.row0)
    const own = rowOf(y - 1) - land.row0
    for (let c = Math.max(0, c0); c <= Math.min(cols - 1, c1); c++)
      for (let r = Math.max(0, r0); r <= Math.min(rows - 1, r1); r++) {
        const i = r * cols + c
        if (!floors[i] || (covered && !(leaf.bits[i] & hidden)) || !clear(c, r, own, it)) continue
        near[i] = Math.max(near[i], much)
        beside.add(one)
      }
  }
  // No rock between her and it, straight up or down from where she stands.
  function clear(c, r, own, it) {
    const [top, bottom] = [own - Math.ceil(it.h / size) + 1, own]
    const to = r > bottom ? bottom : r < top ? top : r
    for (let j = r; j !== to; j += Math.sign(to - j))
      if (j !== r && j >= 0 && j < rows && leaf.bits[j * cols + c] & solid) return false
    return true
  }

  // ---- the ways

  const ways = footways({ land, leaf, floors, over })
  const ins = waysInto(def, enters)
    .map(({ name, x, y }) => ({ name, i: ways.floorAt(x, y) }))
    .filter(({ i }, n, all) => i >= 0 && all.findIndex((one) => one.i === i) === n)
  if (!ins.length) {
    const { x, y } = beginnings(def, land, w.plane, goal).setOut(undefined)
    ins.push({ name: 'the first floor', i: ways.floorAt(x, y) })
  }
  const maps = ins.map(({ i }) => ways.ways(i))
  const seen = (i) => maps.some(({ cost }) => cost[i] < Infinity)

  const between = []
  for (const [n, from] of ins.entries())
    for (const to of ins)
      if (to !== from) between.push({ from, to, ...longest(ways.wayTo(maps[n], to.i)) })
  // The longest stretch of a way on which nothing answers.
  function longest(way) {
    if (!way) return { none: true }
    let best = { seconds: 0, half: 0, weight: 0, squares: [] }
    let now = { seconds: 0, half: 0, weight: 0, squares: [] }
    for (const { i, seconds, carried } of way) {
      if (carried || near[i] === 1) now = { seconds: 0, half: 0, weight: 0, squares: [] }
      else {
        now.seconds += seconds
        if (near[i]) now.half += seconds
        now.weight += seconds * (1 - near[i])
        now.squares.push(i)
      }
      if (now.weight > best.weight) best = { ...now, squares: [...now.squares] }
    }
    return { ...best, all: way.reduce((sum, one) => sum + one.seconds, 0) }
  }

  // ---- the floors that lie together

  const stretches = []
  const done = new Uint8Array(count)
  for (let first = 0; first < count; first++) {
    if (done[first] || !floors[first] || near[first] === 1 || !seen(first)) continue
    const list = [first]
    done[first] = 1
    for (const i of list)
      ways.steps(i, (to) => {
        if (done[to] || !floors[to] || near[to] === 1) return
        done[to] = 1
        list.push(to)
      })
    stretches.push(measured(list))
  }
  stretches.sort((a, b) => b.weight - a.weight)
  // As long as she needs from one end of it to the other.
  function measured(squares) {
    const columns = new Map()
    for (const i of squares) columns.set(i % cols, Math.max(columns.get(i % cols) ?? 0, near[i]))
    const lines = new Map()
    for (const i of squares)
      lines.set(Math.floor(i / cols), Math.max(lines.get(Math.floor(i / cols)) ?? 0, near[i]))
    const marks = [...(columns.size >= lines.size ? columns : lines).values()]
    const half = marks.filter(Boolean).length * ways.run
    const seconds = marks.length * ways.run
    squares.sort((a, b) => (a % cols) - (b % cols) || a - b)
    return { squares, seconds, half, weight: seconds - half / 2 }
  }

  const rooms = def.rooms
    .map((room, n) => {
      const all = [...floors.keys()].filter((i) => owner[i] === n && floors[i] && seen(i))
      const time = (test) => all.filter(test).length * ways.run
      return {
        room,
        all: time(() => true),
        bare: time((i) => near[i] === 0),
        half: time((i) => near[i] > 0 && near[i] < 1),
        // Where most of it lies.
        longest: stretches.find(({ squares }) => owner[squares[squares.length >> 1]] === n) ?? null,
      }
    })
    .filter(({ all }) => all > 0)

  // A bed is answered for by the pillow on it.
  const words = known.filter(({ why, covered }) => why === 'answers E' && !covered)
  const spoken = ({ box }) =>
    words.some(({ it }) => {
      const y = it.y - it.h / 2
      return it.x > box.left && it.x < box.right && y > box.top && y < box.bottom
    })
  const mute = known.filter(
    ({ it, much, box, covered }) =>
      much !== null &&
      much < 1 &&
      !covered &&
      !it.fresh &&
      box.right - box.left >= least &&
      box.bottom - box.top >= least &&
      it.w < 160,
  )
  return {
    def,
    land,
    rooms,
    stretches,
    ins,
    between,
    near,
    floors,
    known,
    mute: mute.filter((one) => beside.has(one) && !spoken(one)),
  }
}

const secondsOf = (n) => n.toFixed(1) + ' s'
const timed = ({ seconds, half }) =>
  secondsOf(seconds) +
  (half > 0.05 ? ', ' + half.toFixed(1) + ' of them beside something that only moves or sounds' : '')
const named = (room) => room.at + (room.name ? ' ' + room.name : '')

/** The findings in plain sentences. */
export function tell(result, { least: shortest = 2, only = null, all = false } = {}) {
  const { def, land, rooms, stretches } = result
  const { cols, owner } = land.sheet
  const wanted = (room) => !only || only.includes(String(room.at))
  const placeOf = (i) => {
    const [c, r] = [i % cols, Math.floor(i / cols)]
    const room = def.rooms[owner[i]]
    return placeName(named(room), c - room.at[0] * 40, r - room.at[1] * 20, [c, r])
  }
  const lines = []
  for (const { room, all: whole, bare, half, longest } of rooms) {
    if (!wanted(room)) continue
    const away =
      bare + half >= 0.05 ? secondsOf(bare) + ' with nothing at hand' : 'something is always at hand'
    lines.push(
      'room ' +
        named(room) +
        ': ' +
        secondsOf(whole) +
        ' of floor, ' +
        away +
        (half >= 0.05 ? ', ' + secondsOf(half) + ' beside what only moves or sounds' : '') +
        (longest?.weight >= 0.05 ? ', at one stretch ' + secondsOf(longest.weight) : ''),
    )
  }
  const long = stretches.filter(
    ({ weight, squares }) => weight >= shortest && squares.some((i) => wanted(def.rooms[owner[i]])),
  )
  if (long.length) {
    lines.push('stretches on which nothing answers her, the longest first:')
    for (const one of long)
      lines.push(
        '  ' + timed(one) + ': ' + placeOf(one.squares[0]) + ' to ' + placeOf(one.squares.at(-1)),
      )
  }
  lines.push(...journeys(result, all, placeOf))
  lines.push(...silent(result, wanted))
  const worst = long[0]
  lines.push(
    worst
      ? 'BARREN: ' +
          long.length +
          (long.length > 1 ? ' stretches' : ' stretch') +
          ' of ' +
          shortest +
          ' s or more, the longest ' +
          timed(worst)
      : 'nowhere does she walk ' + shortest + ' s without something at hand',
  )
  return lines.join('\n')
}

/** The longest bare stretch of each way between two entrances. Many ways share one. */
function journeys({ ins, between }, all, placeOf) {
  if (ins.length < 2) return ['there is only one way in, ' + ins[0].name]
  const shared = new Map()
  for (const one of between) {
    if (one.none || !one.squares.length) continue
    const key = [one.squares[0], one.squares.at(-1)].sort((a, b) => a - b).join()
    if (!shared.has(key)) shared.set(key, [])
    shared.get(key).push(one)
  }
  const lines = shared.size ? ['the longest such stretch on the way from one entrance to another:'] : []
  const list = [...shared.values()].sort(([a], [b]) => b.weight - a.weight)
  for (const [one, ...others] of all ? list : list.slice(0, 12)) {
    const way = one.from.name + ' to ' + one.to.name + ', ' + secondsOf(one.all) + ' in all'
    const more = others.length
      ? ', and ' + others.length + (others.length > 1 ? ' more ways' : ' more way')
      : ''
    const where = placeOf(one.squares[0]) + ' to ' + placeOf(one.squares.at(-1))
    lines.push('  ' + timed(one) + ', ' + where + ': ' + way + more)
  }
  // What only a ride or an open door leads to.
  const apart = ({ i }) => between.every(({ from, to, none }) => none || (from.i !== i && to.i !== i))
  const alone = ins.filter(apart)
  const rest = between.filter(
    ({ from, to, none }) => none && !alone.includes(from) && !alone.includes(to),
  )
  if (alone.length)
    lines.push('no open way leads to or from ' + alone.map(({ name }) => name).join(', '))
  if (rest.length)
    lines.push(
      'no open way leads from ' + rest.map(({ from, to }) => from.name + ' to ' + to.name).join(', '),
    )
  return lines
}

/** What is at hand and does nothing with E, room by room. */
function silent({ def, land, mute }, wanted) {
  const { cols, owner } = land.sheet
  const groups = new Map()
  for (const { it, why, box } of mute) {
    const [c, r] = [colOf(it.x) - land.col0, rowOf(it.y - 1) - land.row0]
    const n = owner[r * cols + c] ?? -1
    if (!def.rooms[n] || !wanted(def.rooms[n])) continue
    // What nobody has given a name is called after its place.
    const own = /[,/]/.test(it.name) ? '' : it.name + ' '
    const [wide, high] = [box.right - box.left, box.bottom - box.top].map(Math.round)
    const text = own + '(' + c + ',' + r + ') ' + wide + ' by ' + high + ' px'
    if (!groups.has(n)) groups.set(n, new Map())
    groups.get(n).set(why, [...(groups.get(n).get(why) ?? []), text])
  }
  if (!groups.size) return []
  const lines = ['things at hand that have no answer to E:']
  for (const [n, whys] of [...groups].sort(([a], [b]) => a - b))
    for (const [why, texts] of whys)
      lines.push('  room ' + named(def.rooms[n]) + ', ' + why + ': ' + texts.join(', '))
  return lines
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      all: { type: 'boolean' },
      bench: { type: 'string' },
      change: { type: 'string', default: '{}' },
      found: { type: 'string', default: '' },
      gear: { type: 'string', default: '' },
      kept: { type: 'string', default: '{}' },
      least: { type: 'string', default: '2' },
      on: { type: 'string', default: '' },
      over: { type: 'boolean' },
      rooms: { type: 'string' },
    },
  })
  const list = (text) => text.split(',').filter(Boolean)
  const { def } = await load(values.bench ?? positionals[0], !!values.bench)
  const { enters } = await waysOf(def.id)
  const result = barren(def, {
    gear: gearIn(values.gear),
    found: list(values.found).map(savedAs),
    on: list(values.on),
    kept: JSON.parse(values.kept),
    change: JSON.parse(values.change),
    over: values.over,
    enters,
  })
  const only = values.rooms?.split(' ').filter(Boolean)
  console.log(tell(result, { least: Number(values.least), only, all: values.all }))
}

if (started(import.meta)) await main()
