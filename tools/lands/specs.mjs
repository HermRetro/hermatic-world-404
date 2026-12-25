// What a land says about its things: which signals they set and wait for, what they say, what they keep.
// Specs are searched as they are written, however deep something is packed into something else.
import { measure } from '../../src/lands/kit/text/write.js'
import { plain, marked } from '../../src/lands/kit/text/letters.js'
import { gears } from './gear.mjs'
import { thingsOf } from './read.mjs'

// These lead back out of a spec, into the land or the world. What somebody can say, `lines`, is no wiring either:
// Nell has a line about the ice.
const outward = new Set(['land', 'room', 'under', 'hero', 'thing', 'kind', 'lines'])

/** Calls `visit(key, value, owner)` for everything inside a spec. */
export function walk(spec, visit, seen = new Set()) {
  if (!spec || typeof spec !== 'object' || seen.has(spec) || ArrayBuffer.isView(spec)) return
  seen.add(spec)
  for (const [key, value] of Object.entries(spec)) {
    if (outward.has(key)) continue
    visit(key, value, spec)
    walk(value, visit, seen)
  }
}

const strings = (value) =>
  typeof value === 'string' ? [value] : Array.isArray(value) ? value.flatMap(strings) : []

const keys = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) ? Object.keys(value) : []
const setting = new Set(['sets', 'dial', 'keep', 'over', 'top', 'bottom', 'gives', 'reward'])
const waiting = new Set('when until trust also reverse raise lower ice wet glows lit shut'.split(' '))

/** The signals a thing sets by what it has under one name. A tool is given away by its bare name. */
function given(key, value, owner) {
  if (key === 'songs') return keys(value)
  // What a socket gives is a current and no signal.
  if (key === 'gives' && owner.mouth) return []
  return setting.has(key) ? strings(value).map(worldly) : []
}
const worldly = (name) => (gears.includes(name) ? 'gear:' + name : name)

/** Those it waits for. Some names mean a signal in one part and something else in others. */
function awaited(key, value, owner) {
  if (key === 'of') return Array.isArray(value) ? strings(value) : []
  if (key === 'levels') return keys(value)
  if (key === 'wears') return keys(value).flatMap((name) => strings(value[name]))
  // Before they speak people ask for names as a save has them, and so does a letter before it is handed over.
  if (key === 'found' || key === 'needs') return strings(value).filter((name) => name.includes(':'))
  // A slide can be climbed again by a signal. A machine that walks goes home at a call of this name, and the back
  // of a piece that is drawn as a map is the wall behind it. What has a space in it is something somebody says.
  if (key === 'back')
    return owner.path || owner.by || owner.rows ? [] : strings(value).filter((one) => !one.includes(' '))
  // An outline goes on into another one where a signal opens it.
  if (key === 'joins') return Array.isArray(value) ? value.flatMap((one) => strings(one?.open)) : []
  if (key === 'by') return /meets\(it, it\.by\)/.test(String(owner.kind?.step)) ? strings(value) : []
  return waiting.has(key) ? strings(value) : []
}
// A square that trusts nobody says never.
const real = (name) => name && name !== 'never'

/** The signals of its own land that a thing says it sets, and those it waits for. */
export function wiresOf(it) {
  const sets = new Set()
  const waits = new Set()
  walk({ it: { ...it } }, (key, value, owner) => {
    for (const name of given(key, value, owner)) sets.add(name)
    for (const name of awaited(key, value, owner)) waits.add(name.replace(/^!/, ''))
  })
  const own = (list) => [...list].filter((name) => real(name) && !name.includes('/'))
  return { sets: own(sets), waits: own(waits) }
}

// Names in code. Of one that is put together from pieces only its beginning or its end can be read there, with a
// star for the rest: 'call-*' for 'call-' + side, '*-up' for it.id + '-up'.
const quoted = `(['"\`])([\\w!:/-]+)\\1(?!\\s*\\+)`
const called = (text, name) =>
  [...text.matchAll(new RegExp('\\bw\\.' + name + '\\(\\s*[\\w.]+,\\s*' + quoted, 'g'))].map(
    (found) => found[2],
  )
const pieces = [
  [/^(['"`])([\w-]+)\1\s*\+/, (part) => part + '*'],
  [/^`([\w-]+)\$\{/, (part) => part + '*'],
  [/^[\w.]+\s*\+\s*(['"`])([\w-]+)\1\s*[,)]/, (part) => '*' + part],
  [/^`\$\{[^}`]*\}([\w-]+)`/, (part) => '*' + part],
]
const joined = (text, name) =>
  [...text.matchAll(new RegExp('\\bw\\.' + name + '\\(\\s*[\\w.]+,\\s*', 'g'))].flatMap((found) => {
    const rest = text.slice(found.index + found[0].length)
    return pieces.flatMap(([how, whole]) => {
      const part = rest.match(how)?.at(-1)
      return part ? [whole(part)] : []
    })
  })
const fits = (name) => (one) => {
  const [begin, end] = one.split('*')
  return name.startsWith(begin) && name.endsWith(end) && name.length >= one.length
}
const written = (text, keys) =>
  [...text.matchAll(new RegExp('\\b(?:' + keys.join('|') + '):\\s*\\[?\\s*' + quoted, 'g'))].map(
    (found) => found[2],
  )
const bare = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

/**
 * Every signal a land `sets` and `waits` for by its full name, and what it `asks` of the whole world, like
 * `item:key`: with `{ plan, at }` where it was found, or null if it is only named in its code. `source` is
 * that code. What it puts together from pieces is not among them, `maySet` and `mayWait` know those.
 */
export function signalsOf(def, source = '') {
  const sets = new Map()
  const waits = new Map()
  const asks = new Map()
  const note = (signals, names, where) => {
    for (const name of names) {
      const plainly = name.replace(/^!/, '')
      const worldly = plainly.includes(':')
      const full = worldly || plainly.includes('/') ? plainly : def.id + '/' + plainly
      const map = worldly ? asks : signals
      if (real(plainly) && !map.has(full)) map.set(full, where)
    }
  }
  const parts = { sets: [], waits: [] }
  const read = (text, where) => {
    note(sets, called(text, 'set'), where)
    note(waits, [...called(text, 'on'), ...called(text, 'meets')], where)
    const full = (name) => (name.includes('/') ? name : def.id + '/' + name)
    parts.sets.push(...joined(text, 'set').map(full))
    parts.waits.push(...['on', 'meets'].flatMap((name) => joined(text, name)).map(full))
  }
  for (const { spec, plan, at } of thingsOf(def)) {
    const where = plan ? { plan, at } : null
    walk(spec, (key, value, owner) => {
      note(sets, given(key, value, owner), where)
      note(waits, awaited(key, value, owner), where)
      if (typeof value === 'function') read(String(value), where)
    })
  }
  const code = bare(source)
  read(code, null)
  note(sets, written(code, ['sets']), null)
  note(waits, written(code, ['when']), null)
  return {
    sets,
    waits,
    asks,
    /** Whether a name of these may be meant where code puts one together. */
    maySet: (name) => parts.sets.some(fits(name)),
    mayWait: (name) => parts.waits.some(fits(name)),
  }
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

/** Texts of a land that cannot be shown as they are: `{ text, why, plan, at }`. */
export function textsOf(def) {
  const wrong = []
  const weigh = (key, value, note) => {
    if (labels.has(key))
      for (const text of strings(value))
        if (text.split(' ').length > 2 || measure(text) > button)
          note(text, 'is too long for the use button')
    if (!spoken.has(key)) return
    for (const text of strings(value)) {
      const strange = [...text].find((sign) => !known.has(sign) && sign.charCodeAt(0) < 0xe000)
      if (strange) note(text, 'has the sign ' + strange + ', which has no letter')
      const long = text.split(/\s/).find((word) => measure(word) > plate)
      if (long) note(text, 'has a word too long for one line: ' + long)
    }
  }
  for (const { spec, plan, at } of thingsOf(def))
    walk(spec, (key, value) => weigh(key, value, (text, why) => wrong.push({ text, why, plan, at })))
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
