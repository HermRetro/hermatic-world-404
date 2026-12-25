// What a land says about its things: which signals they set and wait for, what they say, what they keep.
// Specs are searched as they are written, however deep something is packed into something else.
import { measure } from '../../src/lands/kit/text/write.js'
import { plain, marked } from '../../src/lands/kit/text/letters.js'
import { rowsOf } from '../../src/lands/kit/tiles.js'

// Under these names a thing keeps the signals it sets, and those it waits for.
const setting = ['sets', 'dial', 'keep']
const waiting = ['when', 'until', 'trust', 'back']
// These lead back out of a spec, into the land or the world.
const outward = new Set(['land', 'room', 'under', 'hero', 'thing', 'kind'])

/** Calls `visit(key, value)` for everything inside a spec. */
export function walk(spec, visit, seen = new Set()) {
  if (!spec || typeof spec !== 'object' || seen.has(spec) || ArrayBuffer.isView(spec)) return
  seen.add(spec)
  for (const [key, value] of Object.entries(spec)) {
    if (outward.has(key)) continue
    visit(key, value)
    walk(value, visit, seen)
  }
}

const strings = (value) =>
  typeof value === 'string' ? [value] : Array.isArray(value) ? value.flatMap(strings) : []

// `of` is a list of signals for a lock, and something else for others. A square that trusts nobody says never.
const awaited = (key, value) =>
  waiting.includes(key) || (key === 'of' && Array.isArray(value))
    ? strings(value).filter((name) => name !== 'never')
    : []

/** The signals of its own land that a thing says it sets, and those it waits for. */
export function wiresOf(it) {
  const sets = new Set()
  const waits = new Set()
  walk({ it: { ...it } }, (key, value) => {
    if (setting.includes(key)) for (const name of strings(value)) sets.add(name)
    for (const name of awaited(key, value)) waits.add(name.replace(/^!/, ''))
  })
  const own = (list) => [...list].filter((name) => name && !name.includes('/'))
  return { sets: own(sets), waits: own(waits) }
}

/** The things of a room as `[letter, spec]`. A letter that makes a thing for every place is asked once. */
export function specsOf(things) {
  return Object.entries(things ?? {}).flatMap(([letter, listed]) => {
    try {
      return [typeof listed === 'function' ? listed(0) : listed].flat(2).map((spec) => [letter, spec])
    } catch {
      return []
    }
  })
}

/** Where a letter first stands in a map, as `[column, row]`. */
export function spotOf(map, letter) {
  const row = map.findIndex((text) => text.includes(letter))
  return row < 0 ? [0, 0] : [map[row].indexOf(letter), row]
}

// Names in code: whole ones only, nothing that is put together from pieces.
const quoted = `(['"\`])([\\w!:/-]+)\\1(?!\\s*\\+)`
const called = (text, name) =>
  [...text.matchAll(new RegExp('\\bw\\.' + name + '\\(\\s*[\\w.]+,\\s*' + quoted, 'g'))].map(
    (found) => found[2],
  )
const written = (text, keys) =>
  [...text.matchAll(new RegExp('\\b(?:' + keys.join('|') + '):\\s*\\[?\\s*' + quoted, 'g'))].map(
    (found) => found[2],
  )
const bare = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

/**
 * Every signal a land sets and waits for by its full name, with `{ room, at }` where it was found, or null
 * if it is only named in its code. `source` is that code.
 */
export function signalsOf(def, source = '') {
  const sets = new Map()
  const waits = new Map()
  const note = (map, names, where) => {
    for (const name of names) {
      const plainly = name.replace(/^!/, '')
      const full = plainly.includes('/') ? plainly : def.id + '/' + plainly
      if (plainly && !map.has(full)) map.set(full, where)
    }
  }
  const read = (text, where) => {
    note(sets, called(text, 'set'), where)
    note(waits, [...called(text, 'on'), ...called(text, 'meets')], where)
  }
  const look = (spec, where) =>
    walk(spec, (key, value) => {
      if (setting.includes(key)) note(sets, strings(value), where)
      note(waits, awaited(key, value), where)
      if (typeof value === 'function') read(String(value), where)
    })
  for (const room of def.rooms ?? []) {
    const map = rowsOf(room.map ?? '')
    for (const [letter, spec] of specsOf(room.things)) look(spec, { room, at: spotOf(map, letter) })
  }
  look((def.things ?? []).flat(), null)
  const code = bare(source)
  read(code, null)
  note(sets, written(code, ['sets']), null)
  note(waits, written(code, ['when']), null)
  return { sets, waits }
}

// Under these names somebody says something, and under these the use button does.
const spoken = new Set([
  'say',
  'says',
  'mutters',
  'hail',
  'text',
  'title',
  'by',
  'leaves',
  'line',
  'lines',
])
const labels = new Set(['prompt', 'word'])
const known = new Set([...plain.map(([names]) => names).join(''), ...Object.keys(marked), ' ', '\n'])
// The width of a plate of speech on a phone, and of the use button.
const plate = 140
const button = 74

/** Texts that cannot be shown as they are: `{ text, why, letter }`. */
export function textsOf(room) {
  const wrong = []
  const weigh = (key, value, letter) => {
    if (labels.has(key))
      for (const text of strings(value))
        if (text.split(' ').length > 2 || measure(text) > button)
          wrong.push({ text, why: 'is too long for the use button', letter })
    if (!spoken.has(key)) return
    for (const text of strings(value)) {
      const strange = [...text].find((sign) => !known.has(sign) && sign.charCodeAt(0) < 0xe000)
      if (strange) wrong.push({ text, why: 'has the sign ' + strange + ', which has no letter', letter })
      const long = text.split(/\s/).find((word) => measure(word) > plate)
      if (long) wrong.push({ text, why: 'has a word too long for one line: ' + long, letter })
    }
  }
  for (const [letter, spec] of specsOf(room.things))
    walk(spec, (key, value) => weigh(key, value, letter))
  return wrong
}

/**
 * Whether a thing is written into the save under its own name: `true`, `false`, or `'maybe'` if its kind
 * decides that where nobody can look.
 */
export function keeps(it) {
  if (it.keep === false || it.lasts === false || it.kind.fast === false) return false
  const hooks = Object.values(it.kind).filter((hook) => typeof hook === 'function')
  const text = hooks.map(String).join('\n')
  if (!/\bw\.(keep|kept)\(/.test(text)) return false
  return it.keep === undefined && /[^.\w]keep\b/.test(text) ? 'maybe' : true
}
