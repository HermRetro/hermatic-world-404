// Whether she gets everything a land has. Her real body goes through it as in explore.mjs, and where only a
// thought helps on, the builders of the land say what she would do.
//
//   node tools/lands/through.mjs waterworks
//        [--seconds 400]   so long each walk may take at most
//
// First she comes in by every way with nothing in her hands and has to find a way out again. Then she comes by
// all of them with every tool, tape and letter and everything that other lands could have done for this one, and
// has to get into every room and to all the land has promised. What she never got is listed, with the reason.
//
// tests/lands/ways/<land>.js has one line for everything that walking and trying does not find out:
//
//   { does: 'puzzle 4: the eight taps', at: [37, 22], needs: ['gear:handheld'], gives: ['taps'] }
//        she stands at this column and row of the land, has what it needs, and then this is so. Own signals
//        have their short name, all others the one in a save: 'gear:cable', 'square:marsh-1', 'marsh/bell'
//   { enters: 'the rope from the grotto', at: [12, 3], needs: ['marsh/bell'] }
//        a way in that crossings.mjs does not know, open as soon as she has what it needs
import { existsSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { size } from '../../src/lands/kit/tiles.js'
import { letters, signals, sources } from './agreed.mjs'
import { entrances } from './crossings.mjs'
import { explore } from './explore.mjs'
import { everything, foundOf, savedAs } from './gear.mjs'
import { load, started } from './read.mjs'
import { signalsOf } from './specs.mjs'
import { namesOf, promisesOf } from './whole.mjs'

/** What the builders of a land say about it: `{ deeds, enters }`. */
export async function waysOf(id) {
  const file = new URL('../../tests/lands/ways/' + id + '.js', import.meta.url)
  const list = existsSync(file) ? (await import(file.href)).default : []
  const deeds = list.filter((one) => one.does)
  return { deeds: deeds.map(known), enters: list.filter((one) => one.enters) }
}
const known = (deed) => ({ ...deed, needs: deed.needs?.map(plainly), gives: deed.gives?.map(plainly) })
/** Signals may be written as a save has them, and a great square has the name of its signal. */
export const plainly = (name) => name.replace(/^on:/, '').replace(/^great square:/, 'road/home-')

/** All ways into a land, `{ name, from, needs, x, y }`. The first is the one she most likely comes by. */
export const waysInto = ({ id, at }, enters) => [
  ...entrances(id),
  ...enters.map(({ enters: name, needs, at: [c, r] }) => ({
    name,
    needs,
    x: at[0] + (c + 0.5) * size,
    y: at[1] + (r + 1) * size,
  })),
]

// All she could carry, and all there is to be found of tapes, weather and letters.
const pocket = [
  ...foundOf(everything),
  ...Object.values(sources).flat(),
  ...Object.keys(letters).map((who) => 'letter:' + who),
]

/** The names in a save that a land asks for without setting them itself, among them those its deeds need. */
export function foreign({ def, source }, deeds) {
  const { waits, asks } = signalsOf(def, source)
  const named = [...waits.keys(), ...asks.keys(), ...deeds.flatMap(({ needs = [] }) => needs)]
  const other = named.filter((name) => /[:/]/.test(name) && !name.startsWith(def.id + '/'))
  return [...new Set(other)].map(savedAs)
}

/** Whether she came to a place in a walk, `near` squares to each side. */
export function cameTo({ land, brushed }, { x, y }, near = 1) {
  const { cols } = land.sheet
  const c = Math.floor((x - land.left) / size)
  const r = Math.floor((y - 1 - land.top) / size)
  for (let dr = -near; dr <= near; dr++)
    for (let dc = -near; dc <= near; dc++) if (brushed[(r + dr) * cols + c + dc]) return true
  return false
}

/** What she has from the things of a land, by its names in a save. Some of it takes something else first. */
export function gains({ had, needs }) {
  return had.filter((it) => !needs.has(it)).flatMap(namesOf)
}

const nameOf = ({ room }) => room.at + (room.name ? ' ' + room.name : '')
const list = (names) => names.join(', ')

/**
 * What a walk with all she could need has not come to, one sentence each. `found` is what she had before by its
 * names in a save.
 */
export function shortcomings({ def, source }, walked, found = []) {
  const wrong = []
  const { rooms, won, undone, ranOut } = walked
  const on = new Set([...walked.signals, ...won])
  if (ranOut) wrong.push('the time ran out before she had been everywhere (--seconds)')
  for (const room of rooms)
    if (room.all && !room.been && !room.sky) wrong.push('never gets into room ' + nameOf(room))
  for (const { deed, been, lacking } of undone)
    wrong.push(
      'never does ' +
        deed.does +
        ': ' +
        (been ? 'she has no ' + list(lacking) : 'she never comes to ' + deed.at),
    )
  for (const { x, y } of walked.blocked)
    wrong.push('has no room for her at ' + x + ',' + y + ', where a way comes in')
  const own = def.id + '/'
  const open = [...signalsOf(def, source).waits.keys()].filter(
    (name) => name.startsWith(own) && !on.has(name.slice(own.length)),
  )
  if (open.length)
    wrong.push('something waits for these, and nothing she did has set them: ' + list(open))
  const hers = new Set([...found, ...gains(walked), ...on])
  const never = promisesOf(def.id).filter(
    ({ name, x, y, near = 32 }) =>
      !hers.has(name) &&
      !hers.has(savedAs(name)) &&
      !(x !== undefined && cameTo(walked, { x, y }, Math.ceil(near / size))),
  )
  if (never.length)
    wrong.push(
      'never gets these, and no line in tests/lands/ways/' +
        def.id +
        '.js says how: ' +
        list(never.map(({ name }) => name)),
    )
  const unset = (signals[def.id] ?? []).filter((name) => !on.has(name) && !on.has(own + name))
  if (unset.length) wrong.push('never sets what other lands wait for: ' + list(unset))
  return wrong
}

/**
 * What is wrong with the ways through a land, one sentence each.
 * @param {{ def: any, source: string }} loaded
 * @param {{ deeds?: any[], enters?: any[], seconds?: number, tell?: (text: string) => void }} options
 */
export function through(loaded, { deeds = [], enters = [], seconds = 400, tell = () => {} } = {}) {
  const { def } = loaded
  const wrong = []
  const ins = waysInto(def, enters)
  const [first, ...others] = ins.map(({ x, y }) => [x, y])
  const walk = (from, more = {}) => explore(def, { from, deeds, seconds, partly: true, ...more })

  // ---- by every way in, with nothing

  const walks = []
  for (const one of ins) {
    if (walks.some((walked) => cameTo(walked, one))) continue
    const walked = walk([one.x, one.y])
    if (!walked.starts.length) {
      wrong.push('by ' + one.name + ' there is no room for her at ' + one.x + ',' + one.y)
      continue
    }
    walks.push(walked)
    const rooms = walked.rooms.filter(({ been }) => been).length
    tell(
      'by ' + one.name + ', with nothing: ' + rooms + ' rooms, ' + (list(walked.signals) || 'no signal'),
    )
    // The way she came by is as good as any other, if she can go back to it.
    const out =
      walked.back || walked.away.size || ins.some((other) => other !== one && cameTo(walked, other))
    if (!out) wrong.push('by ' + one.name + ' with nothing in her hands she never gets out again')
  }

  // ---- with everything

  const found = [...new Set([...pocket, ...foreign(loaded, deeds)])]
  const most = walk(first, { also: others, gear: everything, found })
  tell(
    'with everything: ' + most.rooms.filter(({ been }) => been).length + ' rooms, ' + list(most.signals),
  )
  return [...wrong, ...shortcomings(loaded, most)]
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { seconds: { type: 'string', default: '400' } },
  })
  for (const id of positionals) {
    const wrong = through(await load(id), {
      ...(await waysOf(id)),
      seconds: Number(values.seconds),
      tell: (text) => console.log(id + ' ' + text),
    })
    console.log(wrong.map((text) => id + ' ' + text).join('\n') || id + ': she gets everything')
    if (wrong.length) process.exitCode = 1
  }
}

if (started(import.meta)) await main()
