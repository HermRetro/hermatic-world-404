// Rooms as text, with rulers, because counting forty signs by eye goes wrong.
//
//   node tools/lands/read.mjs burrows                 every room: where it lies and what is in it
//   node tools/lands/read.mjs burrows 1,0             one room with column and row numbers
//   node tools/lands/read.mjs burrows 1,0 --frame     an empty room there, open where its neighbours are
//        [--size 2x1] [--ground "="]                  (two rooms wide, built walls)
//   node tools/lands/read.mjs burrows 1,0 --page then the room as it is on another page
//   node tools/lands/read.mjs --blank [--size 2x1]    an empty room with a floor, for anywhere
//   node tools/lands/read.mjs --at=-3000,850          which room, column and row a place in the world is
//
// `--plain` leaves the rulers out, so the text can be pasted into rooms.js. `--bench name` reads
// tests/lands/benches/name.js. The rulers above and on the left count from the upper left of the room, from 0,
// the same way check.mjs, explore.mjs and plan.mjs name columns and rows. Those below and on the right count
// from the upper left of the land, as `at(column, row, thing)` does.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { lands as places } from '../../src/lands/places.js'
import { patchOf, rowsOf, wide, tall, colOf, rowOf, leftOf, topOf } from '../../src/lands/kit/tiles.js'

const from = (name) => new URL('../../' + name, import.meta.url)

/** Is this file the one that was started, and not only read by another? */
export const started = (meta) => process.argv[1] === fileURLToPath(meta.url)

/** The rooms of a land have been written, not only its place in places.js. */
export const written = (id) => existsSync(from('src/lands/' + id + '/index.js'))

/**
 * Loads a land by name, or a bench: `{ def, source, files, words }`. `source` is everything its author wrote,
 * `files` the same as `{ name, file, code }`, and `words` what each of its files of texts gives, by its path.
 */
export async function load(id, bench = false) {
  if (!bench && !written(id)) throw Error('There is no land called ' + id + ' in src/lands')
  const folder = from(bench ? 'tests/lands/benches/' : 'src/lands/' + id + '/')
  const main = bench ? id + '.js' : 'index.js'
  const names = bench
    ? [main]
    : readdirSync(folder, { recursive: true }).map(String).filter((name) => name.endsWith('.js')) // prettier-ignore
  const files = names.map((name) => {
    const file = new URL(name, folder)
    return { name, file: fileURLToPath(file), code: readFileSync(file, 'utf8') }
  })
  const words = new Map()
  for (const { name, file } of files)
    if (/(^|\/)texts\.js$/.test(name)) words.set(file, await import(pathToFileURL(file).href))
  const { default: def } = await import(new URL(main, folder).href)
  return { def, source: files.map(({ code }) => code).join('\n'), files, words }
}

/** The id of the land in tests/lands/benches/name.js. */
export const benchId = async (name) => (await load(name, true)).def.id

/** Every land in places.js that has been written. */
export const loadAll = () =>
  Promise.all(places.filter((one) => written(one.id)).map((one) => load(one.id)))

/**
 * The rooms of a land as plain rows, before anything is joined or checked. `col` and `row` are where a
 * room begins on the grid that all lands share.
 */
export function plansOf(def) {
  return (def.rooms ?? []).map((room, order) => {
    const map = rowsOf(room.map ?? '')
    return {
      room,
      order,
      map,
      col: colOf(def.at[0]) + room.at[0] * wide,
      row: rowOf(def.at[1]) + room.at[1] * tall,
      cols: Math.max(...map.map((row) => row.length)),
      rows: map.length,
      name: room.at + (room.name ? ' ' + room.name : ''),
    }
  })
}

/** The room over a square of the shared grid, among the plans of one or many lands. */
export const planAt = (plans, col, row) =>
  plans.find((p) => col >= p.col && col < p.col + p.cols && row >= p.row && row < p.row + p.rows)

const signAt = (plans, col, row) => {
  const p = planAt(plans, col, row)
  return p?.map[row - p.row]?.[col - p.col] ?? null
}

// Every tenth column gets its number, written from there on without the last digit.
function tens(from, long) {
  let line = ''
  while (line.length < long) {
    const n = from + line.length
    line += n % 10 ? ' ' : String(n / 10)
  }
  return line
}
const ones = (from, long) => [...Array(long).keys()].map((n) => (from + n) % 10).join('')

/** Rows of signs with numbers around them. `col` and `row` are where the map begins in its land. */
export function ruled(map, col = 0, row = 0) {
  const long = Math.max(...map.map((signs) => signs.length))
  const lines = map.map((signs, n) => {
    const short = signs.length < long ? '  too short' : ''
    return String(n).padStart(3) + ' ' + signs + ' ' + (row + n) + short
  })
  const [above, below] = [0, col].map((from) => [tens(from, long), ones(from, long)])
  return [...above.map(indent), ...lines, ...below.reverse().map(indent)].join('\n')
}
const indent = (line) => '    ' + line

/** The map of a room as another of its pages shows it. */
export function mapOn({ room, map }, page) {
  const rows = map.map((row) => [...row])
  for (const { at, map: text } of (page === 'then' ? room.then : room.pages?.[page]) ?? [])
    for (const [j, line] of patchOf(text).entries())
      for (const [i, char] of [...line].entries())
        if (char !== ' ' && rows[at[1] + j]?.[at[0] + i]) rows[at[1] + j][at[0] + i] = char
  return rows.map((row) => row.join(''))
}

const solids = '#=%&@+/\\[]'
// Ropes, ladders, water and sky go on into the next room. Anything else is simply open.
const passes = (sign) =>
  sign === null || solids.includes(sign) ? null : '|!$~:'.includes(sign) ? sign : '.'

/**
 * An empty room at `at` (in rooms), `across` by `down` rooms large, with a wall around it that is open
 * wherever the rooms next to it are.
 */
export function frame(def, at, { across = 1, down = 1, ground = '#', plans = plansOf(def) } = {}) {
  const cols = across * wide
  const rows = down * tall
  const col = colOf(def.at[0]) + at[0] * wide
  const row = rowOf(def.at[1]) + at[1] * tall
  const map = []
  for (let j = 0; j < rows; j++) {
    let text = ''
    for (let i = 0; i < cols; i++) {
      const beyond = [
        i === 0 && [-1, j],
        i === cols - 1 && [cols, j],
        j === 0 && [i, -1],
        j === rows - 1 && [i, rows],
      ].filter(Boolean)
      const open = beyond.map(([x, y]) => passes(signAt(plans, col + x, row + y))).find(Boolean)
      text += beyond.length ? (open ?? ground) : '.'
    }
    map.push(text)
  }
  return map
}

/** An empty room with walls, a roof and two rows of floor. */
export function blank({ across = 1, down = 1, ground = '#' } = {}) {
  const cols = across * wide
  const rows = down * tall
  const full = ground.repeat(cols)
  const open = ground + '.'.repeat(cols - 2) + ground
  return [...Array(rows).keys()].map((n) => (n === 0 || n >= rows - 2 ? full : open))
}

// The things of a room as `[letter, spec]`. A letter that makes a thing for every place is asked once.
function lettered(room) {
  return Object.entries(room.things ?? {}).flatMap(([letter, listed]) => {
    try {
      return [typeof listed === 'function' ? listed(0) : listed].flat(2).map((spec) => [letter, spec])
    } catch {
      return []
    }
  })
}

// Where a letter first stands in a map, as `[column, row]`.
function spotOf(map, letter) {
  const row = map.findIndex((text) => text.includes(letter))
  return row < 0 ? [0, 0] : [map[row].indexOf(letter), row]
}

/**
 * Everything a land sets out, by letter, by square or anywhere in the world: `{ spec, plan, at }`, where
 * `at` is a square of the room in `plan`. Both are left out for what stands in no room.
 */
export function thingsOf(def) {
  const plans = plansOf(def)
  const named = plans.flatMap((plan) =>
    lettered(plan.room).map(([letter, spec]) => ({ spec, plan, at: spotOf(plan.map, letter) })),
  )
  const others = (def.things ?? []).flat(Infinity).map((spec) => {
    if (!spec.square) return { spec }
    const col = colOf(def.at[0]) + spec.square[0]
    const row = rowOf(def.at[1]) + spec.square[1]
    const plan = planAt(plans, col, row)
    return { spec, plan, at: plan && [col - plan.col, row - plan.row] }
  })
  return [...named, ...others]
}

const lists = (value) => [value].flat()
const about = (spec) =>
  Object.entries(spec ?? {})
    .filter(([key, value]) => key !== 'kind' && !['function', 'object'].includes(typeof value))
    .map(([key, value]) => key + ' ' + value)
    .join(', ')

/** What the letters of a room stand for, one line each with every place they are at. */
export function letters(plan) {
  const spots = new Map()
  for (const [j, text] of plan.map.entries())
    for (const [i, char] of [...text].entries())
      if (/[a-zA-Z0-9]/.test(char)) spots.set(char, [...(spots.get(char) ?? []), i + ',' + j])
  return [...spots].map(([char, at]) => {
    const listed = plan.room.things?.[char]
    const specs = typeof listed === 'function' ? listed(0) : listed
    const words = specs ? lists(specs).map(about).filter(Boolean).join(' + ') : 'has no thing'
    return '  ' + char + ' at ' + at.join(' ') + (words ? ': ' + words : '')
  })
}

/** What stands in a room by its square in the land, one line each. */
const squared = (def, { order }) =>
  thingsOf(def)
    .filter(({ spec, plan }) => spec.square && plan?.order === order)
    .map(({ spec }) => '  at ' + spec.square + (about(spec) && ': ' + about(spec)))

/** A place in words: its room, column and row there, and the square as the land counts it. */
export const placeName = (room, col, row, square) =>
  'room ' + room + ', column ' + col + ', row ' + row + ' (' + square + ')'

/** In words: the land and the square of it under a place in the world. */
export function whereIs(loaded, x, y) {
  for (const { def } of loaded) {
    const p = planAt(plansOf(def), colOf(x), rowOf(y))
    if (!p) continue
    const square = [colOf(x - def.at[0]), rowOf(y) - rowOf(def.at[1])]
    return def.id + ' ' + placeName(p.name, colOf(x) - p.col, rowOf(y) - p.row, square)
  }
  return 'no room of any land'
}

const pair = (text) => text.split(',').map(Number)

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      at: { type: 'string' },
      bench: { type: 'string' },
      blank: { type: 'boolean' },
      frame: { type: 'boolean' },
      ground: { type: 'string', default: '#' },
      page: { type: 'string', default: 'now' },
      plain: { type: 'boolean' },
      size: { type: 'string', default: '1x1' },
    },
  })
  const [across, down] = values.size.split('x').map(Number)
  const show = (map, col, row) => console.log(values.plain ? map.join('\n') : ruled(map, col, row))
  if (values.at) {
    const loaded = values.bench ? [await load(values.bench, true)] : await loadAll()
    return console.log(whereIs(loaded, ...pair(values.at)))
  }
  if (values.blank) return show(blank({ across, down, ground: values.ground }))
  const { def } = values.bench ? await load(values.bench, true) : await load(positionals.shift())
  const plans = plansOf(def)
  const at = positionals[0] && pair(positionals[0])
  if (at && values.frame) {
    const others = (await loadAll()).filter((one) => one.def.id !== def.id)
    const own = plans.filter((p) => String(p.room.at) !== String(at))
    const all = [...own, ...others.flatMap((one) => plansOf(one.def))]
    const empty = frame(def, at, { across, down, ground: values.ground, plans: all })
    return show(empty, at[0] * wide, at[1] * tall)
  }
  const shown = at
    ? [planAt(plans, colOf(def.at[0]) + at[0] * wide, rowOf(def.at[1]) + at[1] * tall)]
    : plans
  if (!shown[0]) throw Error(def.id + ' has no room at ' + at)
  for (const p of shown) {
    const place = 'x ' + leftOf(p.col) + '..' + leftOf(p.col + p.cols)
    const span = place + ', y ' + topOf(p.row) + '..' + topOf(p.row + p.rows)
    console.log(def.id + ' room ' + p.name + ' (' + p.cols + ' by ' + p.rows + ', ' + span + ')')
    if (at) show(mapOn(p, values.page), p.col - colOf(def.at[0]), p.row - rowOf(def.at[1]))
    const named = [...letters(p), ...squared(def, p)]
    if (named.length) console.log(named.join('\n'))
  }
}

if (started(import.meta)) await main()
