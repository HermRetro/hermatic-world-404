// Reads the rooms of a land without a browser and says in plain words what is wrong with them.
//
//   node tools/lands/check.mjs                  every land that has been written
//   node tools/lands/check.mjs burrows canopy   these lands
//   node tools/lands/check.mjs --bench ground   tests/lands/benches/ground.js
//        [--quiet]                              errors only, no warnings
//
// Every line names the land, the room, the column and the row (counted from 0, as read.mjs prints them), the
// same square as at(…) counts it, and ends with a word in brackets. If something is meant to be like that,
// write that word into the room:
//   { at: [0, 1], fine: ['pit 12,18', 'gap'], map: ... }
// with a place for one spot or without one for the whole room. The exit code is 1 if there are errors.
//
// It checks what can be known by looking. Whether she really gets somewhere is what explore.mjs finds out.
import { parseArgs } from 'node:util'
import { size, colOf, rowOf } from '../../src/lands/kit/tiles.js'
import { load, loadAll, placeName, plansOf, planAt, started } from './read.mjs'
import { textsOf } from './specs.mjs'
import { beneath } from './faults/beneath.mjs'
import { options, reserved, texts } from './faults/code.mjs'
import { drawn } from './faults/drawn.mjs'
import { seams, shared } from './faults/edges.mjs'
import { brambles, gaps, islands, shelves, squeezes, steps } from './faults/ground.mjs'
import { basins, pages, pieces } from './faults/shapes.mjs'
import { survey } from './faults/site.mjs'
import { airless, unheard } from './faults/sounds.mjs'
import { count, placed, written } from './faults/text.mjs'
import { buried, crowds, held, loose, names, rides, uneven } from './faults/things.mjs'
import { ajar } from './faults/today.mjs'
import { pits, pockets } from './faults/ways.mjs'
import { signals, whens } from './faults/wires.mjs'

// Without these in order there is no land to look at.
const basics = ['size', 'sign', 'letter', 'overlap', 'grid']
const looks = [
  ...[names, pages, pieces, basins, rides],
  ...[seams, shared, islands, shelves, squeezes, gaps, steps, brambles],
  ...[loose, held, buried, crowds, beneath, ajar],
  ...[pockets, pits],
  // These come last, because they wake the land up.
  drawn,
  uneven,
]

/**
 * All problems of one land, errors first: `{ land, room, col, row, square, kind, grave, text }`, where
 * `square` is the same place counted in the land. `source`, `files` and `words` are what read.mjs loads with
 * it: its code, the same file by file, and its texts. `others` are the other lands as read.mjs loads them.
 */
export function check(def, { source = '', others = [], files = [], words = new Map() } = {}) {
  const problems = []
  const plans = plansOf(def)
  const col0 = colOf(def.at?.[0] ?? 0)
  const row0 = rowOf(def.at?.[1] ?? 0)

  function add(kind, grave, plan, col, row, text) {
    const spot = col + ',' + row
    const fine = plan?.room.fine ?? []
    if (fine.includes(kind) || fine.includes(kind + ' ' + spot)) return
    const square = plan ? [plan.col - col0 + col, plan.row - row0 + row] : [col, row]
    problems.push({ land: def.id, room: plan?.name ?? null, col, row, square, kind, grave, text })
  }
  const tell = {
    /** About a square of a room, counted in that room. */
    room: (kind, grave, plan, col, row, text) => add(kind, grave, plan, col, row, text),
    /** About a square of the land. */
    spot(kind, grave, col, row, text) {
      const plan = planAt(plans, col0 + col, row0 + row)
      add(
        kind,
        grave,
        plan,
        plan ? col0 + col - plan.col : col,
        plan ? row0 + row - plan.row : row,
        text,
      )
    },
    /** About a line of code. */
    code: (kind, file, line, text) =>
      add(kind, true, null, 0, line, file + ' line ' + line + ': ' + text),
    /** About something in the world. */
    thing: (kind, grave, it, text) =>
      tell.spot(
        kind,
        grave,
        (it.col ?? colOf(it.homeX)) - col0,
        (it.row ?? rowOf(it.homeY - 1)) - row0,
        text,
      ),
  }

  placed(def, plans, tell)
  for (const plan of plans) written(def, plan, tell)
  for (const { text, why, plan, at = [0, 0] } of textsOf(def))
    tell.room('text', true, plan, ...at, 'the text "' + text.slice(0, 24) + '" ' + why)
  signals(def, source, others, tell)
  whens(def, tell)
  airless(def, plans, tell)
  for (const one of files) {
    for (const { line, text } of options(one, files)) tell.code('option', one.name, line, text)
    for (const { line, text } of reserved(one)) tell.code('option', one.name, line, text)
    for (const { line, text } of texts(one, words)) tell.code('text', one.name, line, text)
    for (const { line, text } of unheard(one)) tell.code('sound', one.name, line, text)
  }
  if (!problems.some((one) => one.grave && basics.includes(one.kind))) {
    const site = survey(def, others, tell)
    if (site) for (const look of looks) look(site, tell)
  }
  return problems.sort((a, b) => Number(b.grave) - Number(a.grave))
}

/** One line of the report. */
export const sentence = ({ land, room, col, row, square, text, kind }) =>
  land +
  (room === null ? '' : ', ' + placeName(room, col, row, square)) +
  ': ' +
  text +
  ' [' +
  kind +
  ']'

/** Problems as lines. What is wrong in the same way all over a room is said once. */
export function report(problems) {
  const alike = new Map()
  for (const one of problems) {
    const key = [one.room, one.kind, one.text].join('/')
    alike.set(key, [...(alike.get(key) ?? []), one])
  }
  return [...alike.values()].map(([first, ...more]) => {
    if (!more.length) return sentence(first)
    const places = more.slice(0, 8).map((one) => one.col + ',' + one.row)
    const rest = more.length > 8 ? ' and ' + (more.length - 8) + ' more' : ''
    return sentence(first) + ' and the same at ' + places.join(' ') + rest
  })
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { bench: { type: 'string' }, quiet: { type: 'boolean' } },
  })
  const all = await loadAll()
  const chosen = values.bench
    ? [await load(values.bench, true)]
    : positionals.length
      ? await Promise.all(positionals.map((id) => load(id)))
      : all
  let errors = 0
  for (const { def, ...rest } of chosen) {
    const others = all.filter((one) => one.def.id !== def.id)
    const problems = check(def, { ...rest, others })
    const grave = problems.filter((one) => one.grave)
    const mild = problems.filter((one) => !one.grave)
    errors += grave.length
    for (const line of report(grave)) console.log('error    ' + line)
    if (!values.quiet) for (const line of report(mild)) console.log('warning  ' + line)
    console.log(def.id + ': ' + count(grave.length, 'error') + ', ' + count(mild.length, 'warning'))
  }
  process.exitCode = errors ? 1 : 0
}

if (started(import.meta)) await main()
