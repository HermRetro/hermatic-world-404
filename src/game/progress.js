import { trueEnding } from './completion.js'
import { lands } from '../stream/rules.js'
import { restoreErrands } from '../trails/districts/play.js'
import { readJournal, writeJournal } from '../stream/crossing.js'
import { createMachines } from '../trails/hollow/play.js'
import { hollowKeys } from '../trails/regions/lantern-hollow.js'
import { combination, discoveryKeys } from '../interiors/places.js'
import { byKey, cartridges, ledges } from '../trails/atlas.js'
import { joined, list, sinceThen, table } from './join.js'
import { upgradeCamp } from './legacy.js'
import { notesOf } from './notes.js'
import { newGame } from './index.js'

// Campfires and voyage milestones share a save. Every visit starts on the shore.
const key = 'hermretro.world404.camp.v2'
const previousKey = 'hermretro.world404.camp.v1'
// A save nobody can read is put here before another takes its place.
const asideKey = key + '.unreadable'
const cartIds = new Map(cartridges.map((cart, index) => [cart.id, index]))
const locationKeys = (ids) => Array.from(ids, (id) => ledges[id].key)

const milestones = new Set(['repair', 'gather', 'join', 'chime'])
// Whatever is found in the lands stays found, wherever she rests next.
const keepsakes = new Set(['secret', 'found', 'gear', 'square', 'mend'])
export function recordEvent(g, event, storage) {
  // Not everything a land keeps announces itself with an event.
  if (g.wild && !keepsakes.has(event) && lands().unwritten(g.wild, g.unsaved))
    write(g, storage, 'country')
  if (!event) return
  if (g.errandChanged) {
    g.errandChanged = false
    write(g, storage, 'errands')
  } else if (keepsakes.has(event)) write(g, storage, 'country')
  else if (event === 'win') {
    const saved = write(g, storage)
    if (g.away) g.journey.saved = saved
  } else if (event === 'camp' && !g.away) g.saveAge = write(g, storage, '', true) ? 0 : Infinity
  else if (g.away && (event === 'camp' || milestones.has(event))) {
    g.journey.saved = write(g, storage, '', event === 'camp')
  }
}

// Saves while she plays. If it does not work she is told once, until it works again, and at every campfire.
// What did not get into the save before goes there with the next thing that does.
/** @param {'' | 'errands' | 'country' | 'notes'} only */
function write(g, storage, only = '', atFire = false) {
  const saved = saveProgress(g, storage, g.unsaved ? '' : only)
  if (saved) g.warning = 0
  else if (!g.unsaved || atFire) g.warning = 3.6
  g.unsaved = !saved
  return saved
}

/** What is said for a moment. That nothing can be saved goes before everything else. */
export const noticeOf = (g) =>
  g.warning > 0 ? 'Could not save. Keep this tab open.' : g.duration > 0 ? g.notice : ''

/** The notice was to be seen for `dt` seconds. Until then a warning waits. */
export function noticeSeen(g, dt) {
  g.warning = Math.max(0, g.warning - dt)
}

/** A pin goes in immediately, even while the clock is stopped in the journal. */
export const saveNotes = (g, storage) => write(g, storage, 'notes')

/** What of a game goes into a save. */
function account(g, only = '') {
  const country = () => (g.wild ? lands().keep(g.wild) : g.country)
  if (only === 'notes') return { notes: g.notes }
  if (only === 'errands') return { errands: [...g.errands] }
  if (only === 'country') return { country: country() }
  return {
    notes: g.notes,
    errands: [...g.errands],
    coins: locationKeys(g.coins),
    carts: Array.from(g.carts, (id) => cartridges[id].id),
    fires: locationKeys(g.fires),
    seen: locationKeys(g.seen),
    discoveries: [...g.discoveries],
    journey: writeJournal(g),
    dials: g.dials,
    bells: g.bells,
    restored: g.restored,
    country: country(),
  }
}

// For every game what it last found or left in the save, `saved`, and what of that was its own, `mine`.
const records = new WeakMap()
const parsed = (text) => {
  try {
    const data = JSON.parse(text)
    return data && data === table(data) ? data : null
  } catch {
    return null
  }
}
const roundOf = (data) => (Number.isInteger(data.round) ? data.round : 0)

/**
 * Puts what is new in this game into the save. Another page may have written there in the meantime: what it
 * found stays. Says whether it worked.
 * @param {'' | 'errands' | 'country' | 'notes'} only a part of it; the old trails are only saved at a campfire
 */
export function saveProgress(g, storage, only = '') {
  try {
    storage ??= window.localStorage
    const { saved, mine } = records.get(g) ?? { saved: {}, mine: {} }
    const text = storage.getItem(key)
    const stored = text == null ? null : parsed(text)
    // Somewhere else this game was given up for a new one.
    if (stored && roundOf(stored) > g.round) return false
    if (text != null && !stored) putAside(storage, text)
    const now = account(g, only)
    const theirs = stored && roundOf(stored) === g.round ? stored : saved
    const before = g.wild ? sinceThen(mine, lands().begun(g.wild)) : mine
    const next = joined(theirs, before, now)
    next.round = g.round
    storage.setItem(key, JSON.stringify(next))
    records.set(g, { saved: next, mine: { ...mine, ...now } })
    if (g.wild && now.country) lands().written(g.wild)
    return true
  } catch {
    // Checkpoints still work for this visit if storage is blocked or full.
    return false
  }
}

// The longer one is worth more, should there be two.
function putAside(storage, text) {
  if ((storage.getItem(asideKey) ?? '').length < text.length) storage.setItem(asideKey, text)
}

/**
 * Writes down what the lands know when the page goes out of sight: a browser may never bring it back.
 * Where she is does not matter, every visit starts at the shore.
 */
export function saveUnseen(g, storage) {
  if (g.started && g.wild) saveProgress(g, storage, 'country')
}

/** What is stored, or what an older game had left. Reading never writes, the next save brings it up to date. */
function lastSave(storage) {
  try {
    storage ??= window.localStorage
    const old = () => parsed(storage.getItem(previousKey))
    return parsed(storage.getItem(key)) ?? (old() ? upgradeCamp(old()) : null)
  } catch {
    return null
  }
}

export function loadProgress(storage) {
  const g = newGame()
  const data = lastSave(storage)
  if (data) restore(g, data)
  const mine = account(g)
  records.set(g, { saved: data ?? joined({}, {}, mine), mine })
  return g
}

// Every field by itself: a damaged one costs nothing but itself.
function restore(g, data) {
  g.round = roundOf(data)
  g.notes = notesOf(data.notes)
  if (data.country) g.country = table(data.country)
  const locations = (keys) =>
    list(keys)
      .map((id) => byKey.get(id))
      .filter(Boolean)
  const add = (names, places) => places.forEach((p) => names.add(p.id))
  add(
    g.coins,
    locations(data.coins).filter((p) => p.coin),
  )
  add(
    g.fires,
    locations(data.fires).filter((p) => p.camp),
  )
  add(g.seen, locations(data.seen))
  g.carts = new Set(
    list(data.carts)
      .map((id) => cartIds.get(id))
      .filter(Number.isInteger),
  )
  g.errands = restoreErrands(data.errands)
  g.discoveries = new Set(
    list(data.discoveries).filter((name) => discoveryKeys.has(name) || hollowKeys.has(name)),
  )
  const turned = list(data.dials)
  if (
    turned.length === combination.length &&
    turned.every((v) => Number.isInteger(v) && v >= 0 && v < 3)
  )
    g.dials = turned
  if (g.discoveries.has('dials')) g.dials = [...combination]
  g.machines = createMachines(g.discoveries)
  g.bells = data.bells & 3
  g.restored = data.restored === true && g.carts.size >= 3
  if (data.journey) readJournal(g, table(data.journey))
  g.secret = trueEnding(g)
}

export function clearProgress(storage) {
  try {
    storage ??= window.localStorage
    storage.removeItem(previousKey)
    storage.removeItem(key)
  } catch {
    // New game also works in memory when storage is unavailable.
  }
}

/** Gives a game up for a new one. Another page that still has the old one open cannot bring it back. */
export function startOver(g, storage) {
  const next = newGame()
  next.round = Math.max(g.round, roundOf(lastSave(storage) ?? {})) + 1
  clearProgress(storage)
  saveProgress(next, storage)
  return next
}
