import { register } from '../../text/pages.js'
import { giftName, lies } from './gifts.js'
import { within } from '../../hours.js'

// What somebody could say, and when it would be the thing to say.
const memory = 25
const list = (value) => (value === undefined ? [] : [value].flat())
export const is = (load, name) => load.what === name || load.name === name

// What a beat may ask for, and how much it matters: what she carries or has just
// done, then what is so now, then the first meeting, then the hour.
const asks = {
  carrying: [
    6,
    (it, w, what) => !!w.carried && (what === true || list(what).some((n) => is(w.carried, n))),
  ],
  saw: [6, (it, w, what) => list(what).some((one) => w.time - (it.seen[one] ?? -99) < memory)],
  has: [5, (it, w, what) => w.found.has(it.id + '/has/' + what)],
  when: [5, (it, w, what) => w.meets(it, what)],
  found: [
    5,
    (it, w, what) =>
      list(what).every((one) => (one[0] === '!' ? !w.found.has(one.slice(1)) : w.found.has(one))),
  ],
  gear: [5, (it, w, what) => w.gear.has(what)],
  test: [5, (it, w, what) => !!what(w, it)],
  stop: [4, (it, w, what) => list(what).includes(it.spot?.name)],
  mood: [4, (it, w, what) => it.mood === what],
  quiet: [4, (it, w, what) => w.quiet >= 1 === what],
  dark: [4, (it, w, what) => w.dark > 0.5 === what],
  weather: [4, (it, w, what) => list(what).includes(it.weather)],
  first: [3, (it, w, what) => !w.found.has(it.id + '/met') === what],
  hour: [2, (it, w, what) => within(it.hour, what)],
  again: [1, (it, w, what) => it.talks >= what],
}
const does = new Set(['say', 'line', 'sets', 'keep', 'gives', 'feels', 'then', 'hail', 'once'])

export function beatOf(beat, who) {
  const full = typeof beat === 'object' && !Array.isArray(beat) ? beat : { say: beat }
  const keys = Object.keys(full)
  const strange = keys.find((key) => !asks[key] && !does.has(key))
  if (strange) throw Error(who + ' does not know what "' + strange + '" means in a beat')
  if (full.gives?.leaves) register(full.gives)
  const gift = full.gives && giftName(full.gives)
  return { ...full, gift, needs: keys.filter((key) => asks[key]) }
}

/** Two things under one name would be one in the save. */
export function apartFrom(beats, who) {
  const names = beats.filter((beat) => lies(beat.gives)).map((beat) => beat.gift)
  const twice = names.find((name, n) => names.indexOf(name) !== n)
  if (twice) throw Error(who + ' gives "' + twice + '" twice: each of them needs an `id` of its own')
}

/** The words of a beat. `line` names one of the texts that lie with the land. */
export function wordsOf(it, w, { say, line }) {
  if (line === undefined) return list(typeof say === 'function' ? say(w, it) : say)
  const text = (it.lines ?? it.land.def.texts)?.[line]
  if (text === undefined) throw Error(it.id + ' has no line called ' + line)
  return list(text)
}

export const fits = (it, w, beat) => beat.needs.every((key) => asks[key][1](it, w, beat[key]))
const weight = (beat) => beat.weight ?? Math.max(0, ...beat.needs.map((key) => asks[key][0]))

// Something said about what she did is new again when she does it again.
export function fresh(it, beat) {
  const at = it.said.get(beat)
  if (at === undefined) return true
  if (beat.once || beat.gives || beat.hail) return false
  if (beat.saw) return list(beat.saw).some((one) => (it.seen[one] ?? -99) > at)
  return beat.carrying !== undefined && (it.seen.lift ?? -99) > at
}

/** What was handed over and not yet answered to the end: whatever hangs on the answer is still owed. */
export const owing = (it, w) =>
  Object.values(it.wants).find(
    ({ wanted }) => w.found.has(it.id + '/has/' + wanted) && !w.found.has(it.id + '/thanked/' + wanted),
  )

/** What somebody would say next: the most fitting thing not said yet, or else the oldest. */
export function choose(it, w, only = (beat) => !beat.hail) {
  let best = null
  let old = null
  for (const beat of [...it.says, ...it.thanks]) {
    if (!only(beat) || !fits(it, w, beat)) continue
    if (beat.gives && w.found.has(it.id + '/gave/' + beat.gift)) continue
    if (fresh(it, beat)) {
      if (!best || weight(beat) > weight(best)) best = beat
    } else if (!beat.once && !beat.gives && (!old || it.said.get(beat) < it.said.get(old))) old = beat
  }
  if (best) return best
  // Nobody says the same thing twice in a row. A nod does as well.
  return old && old === it.latest && w.time - it.said.get(old) < memory ? null : old
}
