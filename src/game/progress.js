import { trueEnding } from './completion.js'
import { lands } from '../stream/rules.js'
import { restoreErrands } from '../trails/districts/play.js'
import { readJournal, writeJournal } from '../stream/crossing.js'
import { createMachines } from '../trails/hollow/play.js'
import { hollowKeys } from '../trails/regions/lantern-hollow.js'
import { combination, discoveryKeys } from '../interiors/places.js'
import { byKey, cartridges, ledges } from '../trails/atlas.js'
import { upgradeCamp } from './legacy.js'
import { newGame } from './index.js'

// Campfires and voyage milestones share a save. Every visit starts on the shore.
const key = 'hermretro.world404.camp.v2'
const previousKey = 'hermretro.world404.camp.v1'
const cartIds = new Map(cartridges.map((cart, index) => [cart.id, index]))
const locationKeys = (ids) => Array.from(ids, (id) => ledges[id].key)

const milestones = new Set(['repair', 'gather', 'join', 'chime'])
// Whatever is found in the lands stays found, wherever she rests next.
const keepsakes = new Set(['secret', 'found', 'gear', 'square', 'mend'])
export function recordEvent(g, event, storage) {
  // Not everything a land keeps announces itself with an event.
  if (g.wild && !keepsakes.has(event) && lands().unwritten(g.wild)) saveProgress(g, storage, 'country')
  if (!event) return
  if (g.errandChanged) {
    g.errandChanged = false
    if (!saveProgress(g, storage, 'errands')) {
      g.notice = 'Progress in memory only'
      g.duration = 3.6
    }
  } else if (keepsakes.has(event)) saveProgress(g, storage, 'country')
  else if (event === 'win') {
    const saved = saveProgress(g, storage)
    if (g.away) g.journey.saved = saved
  } else if (event === 'camp' && !g.away) g.saveAge = saveProgress(g, storage) ? 0 : Infinity
  else if (g.away && (event === 'camp' || milestones.has(event))) {
    g.journey.saved = saveProgress(g, storage)
  }
}

/** @param {'' | 'errands' | 'country'} only */
export function saveProgress(g, storage, only = '') {
  try {
    storage ??= window.localStorage
    const country = g.wild ? lands().keep(g.wild) : g.country
    if (only) {
      // Preserve the mainland camp contract even when a part of it auto-saves.
      const saved = loadProgress(storage)
      if (only === 'errands') saved.errands = g.errands
      g = saved
    }
    storage.setItem(
      key,
      JSON.stringify({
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
        country: only === 'errands' ? g.country : country,
      }),
    )
    return true
  } catch {
    // Checkpoints still work for this visit if storage is blocked or full.
    return false
  }
}

/**
 * Writes down what the lands know when the page goes out of sight: a browser may never bring it back.
 * Where she is does not matter, every visit starts at the shore.
 */
export function saveUnseen(g, storage) {
  if (g.started && g.wild) saveProgress(g, storage, 'country')
}

export function loadProgress(storage) {
  const g = newGame()
  try {
    storage ??= window.localStorage
    // Reading old saves never writes to storage. The next save point upgrades the format.
    const current = storage.getItem(key)
    let data
    if (current == null) {
      const old = storage.getItem(previousKey)
      if (old == null) return g
      data = upgradeCamp(JSON.parse(old))
    } else data = JSON.parse(current)
    const locations = (keys) => keys.map((id) => byKey.get(id)).filter(Boolean)
    const coins = locations(data.coins)
      .filter((p) => p.coin)
      .map((p) => p.id)
    const carts = data.carts.map((id) => cartIds.get(id)).filter(Number.isInteger)
    const fires = locations(data.fires)
      .filter((p) => p.camp)
      .map((p) => p.id)
    const seen = locations(data.seen).map((p) => p.id)
    g.errands = restoreErrands(data.errands)
    g.coins = new Set(coins)
    g.carts = new Set(carts)
    g.fires = new Set([...g.fires, ...fires])
    g.seen = new Set([...g.seen, ...seen])
    if (Array.isArray(data.discoveries)) {
      g.discoveries = new Set(
        data.discoveries.filter((key) => discoveryKeys.has(key) || hollowKeys.has(key)),
      )
      if (
        Array.isArray(data.dials) &&
        data.dials.length === combination.length &&
        data.dials.every((v) => Number.isInteger(v) && v >= 0 && v < 3)
      )
        g.dials = data.dials
      g.machines = createMachines(g.discoveries)
      if (g.discoveries.has('dials')) g.dials = [...combination]
    }
    g.bells = data.bells & 3
    g.restored = data.restored === true && g.carts.size >= 3
    if (data.journey) readJournal(g, data.journey)
    if (data.country && typeof data.country === 'object') g.country = data.country
    g.secret = trueEnding(g)
  } catch {
    // Ignore unreadable or malformed saves.
  }
  return g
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
