// What explore.mjs found out, in plain sentences.
import { colOf, rowOf } from '../../src/lands/kit/tiles.js'
import { placeName } from './read.mjs'
import { patches } from './search.mjs'
import { signalsOf } from './specs.mjs'
import { gears } from './gear.mjs'

const count = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many)

/** Where a square of the land is, in the words of read.mjs. */
function placeOf({ land }, i) {
  const { cols, owner } = land.sheet
  const c = i % cols
  const r = Math.floor(i / cols)
  const room = land.def.rooms[owner[i]]
  if (!room) return 'column ' + c + ', row ' + r + ' of the land'
  const name = room.at + (room.name ? ' ' + room.name : '')
  return placeName(name, c - room.at[0] * 40, r - room.at[1] * 20, [c, r])
}

const named = ({ room }) => room.at + (room.name ? ' ' + room.name : '')

/** The findings in plain sentences. `source` is the code of the land, for who sets what. */
export function report(result, source = '') {
  const { land, starts, signals, rooms, lost, seconds, steps } = result
  const { cols, rows } = land.sheet
  const lines = []
  const list = (title, all) => all.length && lines.push(title, ...all.map((one) => '  ' + one))
  const placed = (x, y) => {
    const [c, r] = [colOf(x) - land.col0, rowOf(y) - land.row0]
    if (c < 0 || c >= cols || r < 0 || r >= rows)
      return Math.round(x) + ',' + Math.round(y) + ' in the world'
    return placeOf(result, r * cols + c) + ' (' + Math.round(x) + ',' + Math.round(y) + ')'
  }
  // What is set down as x and y of nothing, like a vessel, knows its place only once it is there.
  const placeOfThing = (it) =>
    it.homeX >= land.left && it.homeX < land.right
      ? placed(it.homeX, it.homeY - 4)
      : placed(it.x, it.y - 4)
  const thing = (it) => it.name + ' at ' + placeOfThing(it)

  for (const at of starts) lines.push('starts at ' + placed(at.x, at.y - 1))
  if (signals.length) lines.push('signals set: ' + signals.join(', '))
  const alive = rooms.filter((one) => one.all && !one.sky)
  const been = alive.filter((one) => one.been)
  lines.push(
    'reached ' +
      been.length +
      ' of ' +
      count(alive.length, 'room') +
      ' in ' +
      seconds.toFixed(1) +
      ' s and ' +
      (steps / 1e6).toFixed(1) +
      ' million steps',
  )
  if (result.ranOut)
    lines.push('THE TIME RAN OUT: give it more with --seconds, there may be more to find')
  for (const one of alive)
    lines.push(
      '  room ' +
        named(one) +
        ': ' +
        (one.been ? Math.round((100 * one.been) / one.all) + '%' : 'never reached'),
    )
  const roofs = result.overhead.reduce((sum, one) => sum + one, 0)
  if (roofs) lines.push('turned over, she stood under ' + count(roofs, 'square') + ' of roof')
  list('things out of reach:', outOfReach(result, thing))
  list(
    'ground out of reach:',
    beyond(result).map((one) => placeOf(result, one[0]) + ' (' + squares(one) + ')'),
  )
  if (!result.back)
    lines.push(
      'there is no way back to where she started, so this is seen from the greatest part of the land',
    )
  list(
    'places without a way back:',
    clusters(result, lost).map((one) => placeOf(result, one[0]) + ' (' + squares(one) + ')'),
  )
  list(
    'she gets on only by a leap from the last pixels of the ground:',
    result.narrow.map(
      ({ from, to, behind }) =>
        placeOf(result, from.i) + ' to ' + placeOf(result, to.i) + ' (' + count(behind, 'place') + ')',
    ),
  )
  list(
    'she walks, falls or swims out of the land at:',
    result.ways.slice(0, 12).map((at) => placed(at.x, at.y)),
  )
  list(
    'taken somewhere else by:',
    [...result.away].map(([it, at]) => thing(it) + ', to ' + whither(result, at)),
  )
  list(
    'carried where it is waited for:',
    [...result.loads].map(([load, it]) => load.name + ' to ' + it.name),
  )
  list('taken for granted, although trying it did not set the signal:', guesses(result.granted, thing))
  list(
    'on only for a while or with somebody there, taken to be long enough:',
    guesses(result.held, thing),
  )
  list('not tried:', untried(result, source, thing))
  return lines.join('\n')
}

// One by one in rooms she has been in, by number in the others.
function outOfReach({ rooms, missed }, thing) {
  const lines = []
  const elsewhere = new Map()
  for (const it of missed) {
    const n = rooms.findIndex(({ room }) => it.room === room)
    if (n < 0 || rooms[n].been) lines.push(thing(it))
    else elsewhere.set(n, (elsewhere.get(n) ?? 0) + 1)
  }
  for (const [n, many] of elsewhere)
    lines.push(count(many, 'thing') + ' in room ' + named(rooms[n]) + ', where she never was')
  return lines.length > 40 ? [...lines.slice(0, 40), 'and ' + (lines.length - 40) + ' more'] : lines
}

const guesses = (list, thing) => [...list].map(([name, it]) => name + ', by ' + thing(it))

function whither({ land }, { x, y }) {
  const at = Math.round(x) + ',' + Math.round(y)
  return (
    at +
    (x >= land.left && x < land.right && y >= land.top && y < land.bottom ? ', between its rooms' : '')
  )
}

// What this cannot know, as far as this land has any of it.
function untried(result, source, thing) {
  const { def, land, signals, needs, pages, waits, gear } = result
  const lines = []
  for (const [it, names] of needs)
    lines.push(
      thing(it) +
        ': she has no ' +
        names.map((name) => name.replace(/^(gear|item):/, '')).join(', ') +
        ' (--gear)',
    )
  for (const it of waits) lines.push(thing(it) + ': none of the loads she brought there did for it')
  if (result.cutShort)
    lines.push('some loads could not be carried everywhere in the time there was (--seconds)')
  const hidden = pages.filter((name) => name !== 'then' || gear.includes('handheld'))
  if (hidden.length) lines.push('pages that never showed: ' + hidden.join(', '))
  const lacking = gears.filter((name) => !gear.includes(name))
  if (lacking.length) lines.push('what needs the ' + lacking.join(' or the ') + ' (--gear)')
  const { sets, waits: waited } = signalsOf(def, source)
  const own = def.id + '/'
  const off = []
  for (const name of waited.keys()) {
    const short = name.startsWith(own) ? name.slice(own.length) : name
    if (signals.includes(short)) continue
    const by = sets.get(name)
    off.push(short + (by ? ' (it is set in room ' + by.plan.name + ')' : ''))
  }
  if (off.length)
    lines.push(
      'whatever waits for these signals, which nothing she did has set (--on): ' + off.join(', '),
    )
  lines.push(
    'sounds and tunes, light, the hour, the weather, sitting still, throwing, the lines from land to land, and people who go about. Open what waits for those with --on',
  )
  return lines
}

const squares = (list) => count(list.length, 'square')

/** Ground she never came to in rooms she did, the largest first. A square or two is not worth a word. */
function beyond({ land, rooms, goal, reached }) {
  const { owner } = land.sheet
  const seen = new Set([...rooms.keys()].filter((n) => rooms[n].been))
  return patches(land.sheet, (i) => goal[i] === 1 && !reached[i] && seen.has(owner[i]))
    .filter((list) => list.length > 2)
    .sort((a, b) => b.length - a.length)
}

/** The places she cannot leave, as patches of squares. */
function clusters({ land }, lost) {
  const squares = new Set(lost.map((node) => node.i))
  return patches(land.sheet, (i) => squares.has(i)).sort((a, b) => b.length - a.length)
}
