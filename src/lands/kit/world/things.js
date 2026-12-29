import { sheetOf, size, colOf, rowOf, topOf, leftOf } from '../tiles.js'
import { veilsOf } from './veils.js'

const natural = new Set([1, 4, 5])

// Everything in a land leads back to it. Such links stay out of sight, so a
// crate can be printed or compared without the whole world coming along.
export function linked(it, links) {
  for (const [name, value] of Object.entries(links))
    Object.defineProperty(it, name, { value, writable: true, configurable: true })
  return it
}

// Of six hundred things hardly two have the same options, and to a browser every one of them would be an object of
// a sort of its own. Whoever asks all of them for the same few names, as the world does many times a step, then
// waits for the browser each time. Once something has been taken out of them they are plain tables to it, all of
// one sort, and a step takes little more than half as long.
const gone = [Symbol('first'), Symbol('second')]
function table(it) {
  for (const name of gone) it[name] = 0
  for (const name of gone) delete it[name]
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
  return linked(table(it), { land })
}

// The room a square of the land belongs to, if there is one.
function roomAt({ def, sheet }, col, row) {
  const inside = sheet && col >= 0 && col < sheet.cols && row >= 0 && row < sheet.rows
  return inside ? def.rooms[sheet.owner[row * sheet.cols + col]] : undefined
}

/** Lands and the things in them: how they come into the world and leave it. */
export function things(w) {
  // How many things have come while playing, for their names, and those of them that were taken away since.
  let added = 0
  const litter = new Set()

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
      },
      { def, look: def.look, sheet: null, pages: null, things: [], veils: [], state: {}, kept: null },
    )
    // Places that still show their former page because somebody is in the way there, and who that was last.
    linked(land, { held: new Map(), places: [], caught: [], natural: null, raising: true })
    if (sheet) linked(land, { sheet: sheet.pages.get('now'), pages: sheet.pages })
    w.lands.set(def.id, land)
    w.recall(land)
    if (sheet) {
      if (leftOf(land.col0) !== left || topOf(land.row0) !== top)
        throw Error(def.id + ' does not lie on the shared grid')
      w.plane.lay(land, (stuff) => (def.natural ?? natural).has(stuff))
      def.ground?.(land, w)
      land.veils = veilsOf(land, w)
      plant(land, sheet.spots)
    }
    for (const [n, spec] of (def.things ?? []).flat(Infinity).entries())
      land.things.push(spec.square ? onSquare(land, spec) : free(land, spec, n))
    for (const it of land.things) w.begin(it)
    def.start?.(land, w)
    land.raising = false
    return land
  }

  function plant(land, spots) {
    const { def } = land
    const counts = new Map()
    for (const spot of spots) {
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

  // Several things in one square are told apart by number.
  function onSquare(land, spec) {
    const [col, row] = spec.square
    const room = roomAt(land, col, row)
    if (!room) throw Error(land.id + ' puts something at ' + spec.square + ', where it has no room')
    const n = land.things.filter((it) => String(it.square) === String(spec.square)).length
    return place(land, spec, { room, col, row }, 'at/' + spec.square + (n ? '/' + n : ''))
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
    linked(table(it), { land, room: spot.room })
    it.homeX = leftOf(col) + size / 2 + (spec.dx ?? 0)
    settle(it)
    return it
  }

  // Set a thing on the ground as it is painted, not on the corner of a square: the ground of its own page.
  function settle(it) {
    if (it.row === undefined) return
    const y = topOf(it.row + (it.hang ? 0 : 1)) + (it.dy ?? 0)
    it.homeY = y
    if (it.free && !it.hang) return
    const filled = (from) =>
      w.plane.filled(it.homeX, from, from + 1, it.era === 'then', [it.page].flat()[0])
    for (let n = 0; n <= 12; n++) {
      for (const v of [y + n, y - n]) {
        const [inside, outside] = it.hang ? [v - 1, v] : [v, v - 1]
        if (filled(inside) && !filled(outside)) return void (it.homeY = v)
      }
    }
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
    const it = free(land, spec, 'n' + added++)
    it.fresh = true
    land.things.push(it)
    w.begin(it)
    return it
  }
  w.remove = (it) => {
    it.gone = true
    if (it.fresh) litter.add(it)
    if (w.carried === it) w.carried = null
    if (w.hero?.ground === it) w.hero.ground = null
  }

  /** At the end of a step, when nobody is going through the lists: what came while playing and is gone is forgotten. */
  w.sweep = () => {
    if (!litter.size) return
    for (const { land } of litter) land.things = land.things.filter((it) => !litter.has(it) || !it.gone)
    litter.clear()
  }

  /** Puts everything back as it was saved, for a new game or a loaded one. */
  w.restore = (found, values) => {
    added = 0
    litter.clear()
    w.found = new Set(found)
    w.remember(values)
    w.gear.tools.pocket.drop()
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
      land.raising = true
      land.state = {}
      land.things = land.things.filter((it) => !it.fresh)
      if (land.sheet) afresh(land)
      for (const it of land.things) {
        it.gone = false
        w.begin(it)
      }
      land.def.start?.(land, w)
      land.raising = false
    }
  }

  // The ground as it was drawn, and then as it was left.
  function afresh(land) {
    land.held.clear()
    land.places.length = land.caught.length = 0
    const { ground } = land.def
    const changed = w.plane.restore(land)
    ground?.(land, w)
    if (!changed && !ground) return
    for (const it of land.things) settle(it)
  }
}
