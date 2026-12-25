import { joinNotes } from './notes.js'
import { rules } from '../stream/rules.js'

// What a page writes into the save. Another page may have the same game open, or a newer version may have
// written there, so it never writes all it has in mind: only what has changed in it since it last looked is
// put into what is stored now. Whatever it does not know stays as it lies there.

export const list = (value) => (Array.isArray(value) ? value : [])
export const table = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) ? value : {}
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

// What was found here comes in, and what was given away here goes, whoever else has it still.
function names(theirs, before, now) {
  const all = new Set(list(theirs))
  const mine = new Set(list(now))
  const old = new Set(list(before))
  for (const name of old) if (!mine.has(name)) all.delete(name)
  for (const name of mine) if (!old.has(name)) all.add(name)
  return [...all]
}

const value = (theirs, before, now) => (theirs == null || !same(before, now) ? now : theirs)

const each = (join) => (theirs, before, now) => {
  const all = { ...table(theirs) }
  const old = table(before)
  for (const [name, one] of Object.entries(table(now))) all[name] = join(all[name], old[name], one)
  return all
}

const whole = (value) => (Number.isInteger(value) ? value : 0)
const count = (theirs, before, now) => whole(theirs) + Math.max(0, whole(now) - whole(before))

// The puzzles of the voyage hang together, so they are joined where their rules are known.
function voyage(theirs, before, now) {
  if (theirs == null || now == null) return theirs ?? now
  return same(before, now) ? theirs : rules().joined(theirs, now)
}

const country = (theirs, before, now) => {
  const [stored, old] = [table(theirs), table(before)]
  return {
    ...stored,
    found: names(stored.found, old.found, now.found),
    seen: names(stored.seen, old.seen, now.seen),
    rest: value(stored.rest, old.rest, now.rest),
    kept: each(each(value))(stored.kept, old.kept, now.kept),
    visits: each(count)(stored.visits, old.visits, now.visits),
  }
}

const fields = {
  notes: joinNotes,
  errands: names,
  coins: names,
  carts: names,
  fires: names,
  seen: names,
  discoveries: names,
  journey: voyage,
  dials: value,
  bells: (theirs, before, now) => theirs | now,
  restored: (theirs, before, now) => theirs === true || now,
  country,
}

/** What a page knows of the lands, `mine`, with the values that were given to them since: `begun`. */
export function sinceThen(mine, begun) {
  const { country: known, ...rest } = mine
  const kept = { ...table(known?.kept) }
  for (const [id, values] of Object.entries(begun)) kept[id] = { ...table(kept[id]), ...values }
  return { ...rest, country: { ...table(known), kept } }
}

/** Puts what has changed between `before` and `now` into `theirs`. Only the fields of `now` are touched. */
export function joined(theirs, before, now) {
  const all = { ...theirs }
  for (const [name, one] of Object.entries(now))
    if (one !== undefined) all[name] = fields[name](all[name], before[name], one)
  return all
}
