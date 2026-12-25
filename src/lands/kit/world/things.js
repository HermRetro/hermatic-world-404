import { sheetOf, size, colOf, rowOf, topOf, leftOf } from '../tiles.js'
import { veilsOf } from './veils.js'

const natural = new Set([1, 4, 5])

// Everything in a land leads back to it. Such links stay out of sight, so a
// crate can be printed or compared without the whole world coming along.
function linked(it, links) {
  for (const [name, value] of Object.entries(links))
    Object.defineProperty(it, name, { value, writable: true, configurable: true })
  return it
}

// Something that stands at a place in the world instead of in a room's text.
function free(land, spec, n) {
  const name = spec.id ?? spec.x + ',' + spec.y + '/' + n
  const it = {
    w: size,
    h: size,
    ...spec,
    id: land.id + '/' + name,
    name,
    homeX: spec.x,
    homeY: spec.y,
  }
  return linked(it, { land })
}

/** Lands and the things in them: how they come into the world and leave it. */
export function things(w) {
  /**
   * Reads a land's rooms and sets its things out. Loading twice is harmless.
   * The old trails are a land too, one with things but no rooms.
   */
  w.raise = (def) => {
    if (w.lands.has(def.id)) return w.lands.get(def.id)
    const sheet = def.rooms && sheetOf(def.rooms, def.id)
    const [left, top, right, bottom] = sheet
      ? [...def.at, def.at[0] + sheet.cols * size, def.at[1] + sheet.rows * size]
      : def.bounds
    const land = linked(
      {
        id: def.id,
        left,
        top,
        right,
        bottom,
        col0: colOf(left),
        row0: rowOf(top),
        split: null,
        state: {},
      },
      { def, look: def.look, sheet, now: null, then: null, things: [], veils: [], kept: null },
    )
    w.lands.set(def.id, land)
    w.recall(land)
    if (sheet) {
      if (leftOf(land.col0) !== left || topOf(land.row0) !== top)
        throw Error(def.id + ' does not lie on the shared grid')
      w.plane.lay(land, (stuff) => (def.natural ?? natural).has(stuff))
      land.veils = veilsOf(land, w)
      plant(land)
    }
    for (const [n, spec] of (def.things ?? []).flat().entries()) land.things.push(free(land, spec, n))
    for (const it of land.things) w.begin(it)
    def.start?.(land, w)
    return land
  }

  function plant(land) {
    const { def, sheet } = land
    const counts = new Map()
    for (const spot of sheet.spots) {
      const { room, char } = spot
      const listed = room.things?.[char]
      if (listed === undefined)
        throw Error(def.id + ' room ' + room.at + ' names ' + char + ' without saying what it is')
      const key = room.at + '/' + char
      const n = counts.get(key) ?? 0
      counts.set(key, n + 1)
      const spec = typeof listed === 'function' ? listed(n) : listed
      for (const [k, one] of [spec].flat(2).entries())
        land.things.push(place(land, one, spot, key + (n || k ? '/' + n + (k ? '.' + k : '') : '')))
    }
  }

  function place(land, spec, spot, key) {
    const col = land.col0 + spot.col
    const row = land.row0 + spot.row
    const it = {
      w: size,
      h: size,
      ...spec,
      id: land.id + '/' + (spec.id ?? key),
      name: spec.id ?? key,
      col,
      row,
    }
    linked(it, { land, room: spot.room })
    it.homeX = leftOf(col) + size / 2 + (spec.dx ?? 0)
    it.homeY = topOf(row + 1) + (spec.dy ?? 0)
    const old = it.era === 'then'
    if (it.hang) it.homeY = settle(it.homeX, topOf(row) + (spec.dy ?? 0), -1, old)
    else if (!it.free) it.homeY = settle(it.homeX, it.homeY, 1, old)
    return it
  }

  // Set a thing on the ground as it is painted, not on the corner of a square.
  function settle(x, y, way, old) {
    for (let n = 0; n <= 12; n++) {
      for (const v of [y + n, y - n]) {
        const inside = way > 0 ? w.plane.filled(x, v, v + 1, old) : w.plane.filled(x, v - 1, v, old)
        const outside = way > 0 ? w.plane.filled(x, v - 1, v, old) : w.plane.filled(x, v, v + 1, old)
        if (inside && !outside) return v
      }
    }
    return y
  }

  /** Puts a thing where it belongs, as if nobody had ever touched it. */
  w.begin = (it) => {
    it.x = it.homeX
    it.y = it.homeY
    it.restX = it.restY = 0
    it.asleep = 0
    it.kind.start?.(it, w)
  }

  /** Adds something while the game runs: a seed, a spark, whatever was thrown. */
  w.add = (land, spec) => {
    const it = free(land, spec, 'n' + w.ticks + '.' + land.things.length)
    it.fresh = true
    land.things.push(it)
    w.begin(it)
    return it
  }
  w.remove = (it) => {
    it.gone = true
    if (w.carried === it) w.carried = null
    if (w.hero?.ground === it) w.hero.ground = null
  }

  /** Puts everything back as it was saved, for a new game or a loaded one. */
  w.restore = (found, values) => {
    w.found = new Set(found)
    w.remember(values)
    w.signals.clear()
    w.carried = null
    w.rewinding = null
    w.line = w.paper = null
    w.silence()
    for (const land of w.lands.values()) {
      for (const v of land.veils) {
        v.found = w.found.has(v.id)
        v.open = v.found ? 1 : 0
      }
      land.state = {}
      land.things = land.things.filter((it) => !it.fresh)
      for (const it of land.things) {
        it.gone = false
        w.begin(it)
      }
      land.def.start?.(land, w)
    }
  }
}
