import { plane } from './plane.js'
import { sheetOf, size, colOf, rowOf, topOf, leftOf, hidden, solid, wide, tall } from './tiles.js'
import { walk, footingAt, fits, shiftX, shiftY, sense } from './body.js'
import { rewind, remember } from './rewind.js'
import { createGear } from './gear/index.js'
import { bits } from './bits.js'
import { speak, listen } from './text/speech.js'
import { unfold } from './text/paper.js'

// What is awake: everything within about a screen and a half of her. The rest
// waits, and what nobody looks at goes back to where it was.
const near = { x: 900, y: 620 }
const natural = new Set([1, 4, 5])

// Everything in a land leads back to it. Such links stay out of sight, so a
// crate can be printed or compared without the whole world coming along.
function linked(it, links) {
  for (const [name, value] of Object.entries(links))
    Object.defineProperty(it, name, { value, writable: true, configurable: true })
  return it
}

/** `outside` is what lies wherever no land has a room, see `plane`. */
export function createWorld(outside) {
  const w = {
    plane: plane(outside),
    lands: new Map(),
    // Everything found, opened or mended for good, by name.
    found: new Set(),
    // Rooms she has stood in, for the map.
    seen: new Set(),
    signals: new Map(),
    time: 0,
    ticks: 0,
    hero: null,
    // Which of the old cartridges she has found, by number.
    carts: new Set(),
    boxes: [],
    awake: [],
    pools: [],
    noises: [],
    // Everything that shines this step, for whatever fears or needs light.
    lights: [],
    // How long she has sat still, from 0 to 1. At 1 the world forgets her.
    quiet: 0,
    // How dark it is around her, from 0 to 1.
    dark: 0,
    line: null,
    paper: null,
    // Where the camera looks for a moment instead of at her.
    gaze: null,
    shake: 0,
    event: undefined,
    reduced: false,
  }

  w.gear = createGear(w)
  const flying = bits()
  w.bits = flying
  w.puff = flying.puff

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
      { def, look: def.look, sheet, now: null, then: null, things: [], veils: [] },
    )
    w.lands.set(def.id, land)
    if (sheet) {
      if (leftOf(land.col0) !== left || topOf(land.row0) !== top)
        throw Error(def.id + ' does not lie on the shared grid')
      w.plane.lay(land, (stuff) => (def.natural ?? natural).has(stuff))
      land.veils = veilsOf(land)
      plant(land)
    }
    for (const [n, spec] of (def.things ?? []).flat().entries()) land.things.push(free(land, spec, n))
    for (const it of land.things) begin(it)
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

  /** Adds something while the game runs: a seed, a spark, whatever was thrown. */
  w.add = (land, spec) => {
    const it = free(land, spec, 'n' + w.ticks + '.' + land.things.length)
    it.fresh = true
    land.things.push(it)
    begin(it)
    return it
  }
  w.remove = (it) => {
    it.gone = true
    if (w.carried === it) w.carried = null
    if (w.hero?.ground === it) w.hero.ground = null
  }

  function begin(it) {
    it.x = it.homeX
    it.y = it.homeY
    it.restX = it.restY = 0
    it.asleep = 0
    it.kind.start?.(it, w)
  }

  // Signals belong to their land. A kept one is remembered for good.
  const wire = (land, name) => (name.includes('/') ? name : land.id + '/' + name)
  w.on = (land, name) => {
    const key = wire(land, name)
    return w.signals.get(key) ?? w.found.has('on:' + key)
  }
  w.set = (land, name, value, keep = false) => {
    const key = wire(land, name)
    w.signals.set(key, value)
    if (keep && value) w.found.add('on:' + key)
  }
  w.meets = (it, when = it.when) => {
    if (when === undefined) return true
    if (typeof when === 'function') return !!when(w, it)
    if (Array.isArray(when)) return when.every((one) => w.meets(it, one))
    return when[0] === '!' ? !w.on(it.land, when.slice(1)) : !!w.on(it.land, when)
  }
  w.keep = (it) => w.found.add(it.id)
  w.kept = (it) => w.found.has(it.id)

  /** A thing with `era: 'then'` is only there on the old page, one with `era: 'now'` only outside it. */
  w.here = (it) => !it.era || (it.era === 'then') === !!w.hero?.old

  w.noise = (sound, x, y, more) => {
    if (w.noises.length < 24) w.noises.push({ sound, x, y, ...more })
  }
  // Something audible happened. Whoever can hear it decides what that means.
  w.call = (name, x, y, by = null, range = 260) => {
    w.noise(name, x, y, { range: range * 1.4 })
    w.rings.push({ name, x, y, range, at: w.time })
    for (const it of w.awake) {
      if (it === by || !it.kind.hear) continue
      if (Math.hypot(it.x - x, it.y - it.h / 2 - y) <= range + (it.keen ?? 0))
        it.kind.hear(it, w, { name, x, y, by })
    }
  }
  w.rings = []

  // A list of texts follow each other. A murmur is not meant for her.
  w.say = (text, it = null, how) => {
    if (w.line) w.line.over = true
    w.line = speak(w, text, it, how)
  }
  w.read = (paper) => {
    w.paper = unfold(w, paper)
  }

  // Water from the map stands still. Pools rise and fall.
  w.surface = (h) => {
    const s = sense(h)
    return w.levelAt(Math.round(h.x), Math.round(h.y) - s, s, !!h.old)
  }
  w.levelAt = (x, y, s = 1, old = false) => {
    for (const pool of w.pools) {
      if (pool.era && (pool.era === 'then') !== old) continue
      if (x < pool.left || x >= pool.right || y < pool.top || y >= pool.bottom) continue
      return s > 0 ? pool.top : pool.bottom
    }
    if (!w.plane.wet(x, y, old)) return null
    let row = rowOf(y)
    if (s < 0) {
      while (w.plane.wet(x, topOf(row + 1), old)) row++
      return topOf(row + 1) - 3
    }
    while (w.plane.wet(x, topOf(row - 1), old)) row--
    return topOf(row) + 3
  }

  w.grip = (h) => h.ground?.grip ?? h.ground?.kind?.grip ?? 1

  /** How bright it is at a place, from 0 to 1. Only lamps and fires count, not the sky. */
  w.lit = (x, y, hot = false) => {
    let best = 0
    for (const light of w.lights) {
      if (hot && !light.hot) continue
      best = Math.max(best, 1 - Math.hypot(light.x - x, light.y - y) / light.radius)
    }
    return best
  }

  /** What rests on a thing: herself counts one, a crate counts its own weight. */
  w.load = (it) => {
    let sum = w.hero?.ground === it ? 1 + (w.carried?.weight ?? 0) : 0
    for (const other of w.awake) if (other.under === it) sum += (other.weight ?? 1) + w.load(other)
    return sum
  }

  // Wind, belts, springs and currents act on her speed before she moves.
  w.forces = (h, input, dt) => {
    for (const it of w.awake) if (w.here(it)) it.kind.push?.(it, w, h, input, dt)
    w.gear.forces(h, input, dt)
  }

  /** Lets the camera show what just happened somewhere else. */
  w.glance = (x, y, seconds = 1.4) => {
    w.gaze = { x, y, until: w.time + seconds }
  }

  /** Whether something rests on a thing, or on whatever rests on that. */
  w.rests = (other, it) => {
    for (let at = other; at; at = at.under) if (at === it) return true
    return false
  }

  // Moves the boxes of a thing, and everything piled up on it with them.
  function tow(it, dx, dy) {
    for (const box of w.boxes) {
      if (box.thing !== it) continue
      box.left += dx
      box.right += dx
      box.top += dy
      box.bottom += dy
    }
    for (const other of w.awake) {
      if (other.under !== it) continue
      other.x += dx
      other.y += dy
      tow(other, dx, dy)
    }
  }

  /**
   * Moves a box to a new place and takes along whoever stands on it.
   * Returns false and stays where it was if that would squeeze her.
   */
  w.glide = (it, x, y) => {
    // A ride takes her through rock, so nothing can squeeze her there.
    const h = w.hero?.ride ? null : w.hero
    const dx = Math.round(x) - Math.round(it.x)
    const dy = Math.round(y) - Math.round(it.y)
    const from = [it.x, it.y]
    it.x = x
    it.y = y
    if (!dx && !dy) return true
    const riding = h && w.rests(h.ground, it)
    tow(it, dx, dy)
    if (!h) return true
    if (riding) {
      const own = w.boxes
      w.boxes = own.filter((b) => !w.rests(b.thing, it))
      const before = [h.x, h.y]
      if (dy < 0) shiftY(w, h, dy)
      if (dx) shiftX(w, h, dx)
      if (dy > 0) h.y += dy
      w.boxes = own
      if (!fits(w, h, Math.round(h.x), Math.round(h.y))) {
        ;[h.x, h.y] = before
        return back()
      }
      return true
    }
    if (fits(w, h, Math.round(h.x), Math.round(h.y))) return true
    // She is in the way: move her along, or stop.
    const own = w.boxes
    w.boxes = own.filter((b) => !w.rests(b.thing, it))
    const before = [h.x, h.y]
    if (dx) shiftX(w, h, dx)
    if (dy) shiftY(w, h, dy)
    w.boxes = own
    if (fits(w, h, Math.round(h.x), Math.round(h.y))) return true
    ;[h.x, h.y] = before
    return back()

    function back() {
      ;[it.x, it.y] = from
      tow(it, -dx, -dy)
      return false
    }
  }

  function waken(h) {
    w.awake.length = 0
    w.pools.length = 0
    for (const land of w.lands.values()) {
      // The rides of a land may reach far out of it.
      const { left, top, right, bottom } = land.around ?? land
      if (h.x < left - near.x || h.x > right + near.x || h.y < top - near.y || h.y > bottom + near.y)
        continue
      for (const it of land.things) {
        if (it.gone) continue
        const close = Math.abs(it.x - h.x) < near.x && Math.abs(it.y - h.y) < near.y
        if (!close && !it.kind.always && w.carried !== it) {
          it.asleep++
          continue
        }
        // Whatever was moved and left behind finds its way home meanwhile.
        if (it.asleep > 240 && it.kind.returns && !w.kept(it)) begin(it)
        it.asleep = 0
        w.awake.push(it)
        const pool = it.kind.pool?.(it, w)
        if (pool) w.pools.push(it.era ? { ...pool, era: it.era } : pool)
      }
    }
  }

  function gather() {
    w.boxes.length = 0
    for (const it of w.awake) {
      if (it === w.carried) continue
      const box = it.kind.box?.(it, w)
      if (!box) continue
      for (const one of [box].flat()) w.boxes.push({ ...one, thing: it, era: it.era })
    }
  }

  const gapTo = (it, h) => {
    const x = Math.max(0, Math.abs(it.x - h.x) - it.w / 2)
    const above = it.y - it.h
    const y = h.y < above ? above - h.y : h.y - 34 > it.y ? h.y - 34 - it.y : 0
    return Math.hypot(x, y)
  }

  /** The nearest thing that answers E right now. */
  w.target = (h) => {
    let best = null
    let gap = Infinity
    if (h.hold || h.ride) return null
    for (const it of w.awake) {
      if (!it.kind.use || !w.here(it)) continue
      const reach = it.reach ?? it.kind.reach ?? 14
      let away = gapTo(it, h)
      if (away > reach) continue
      // With full hands only what takes the load answers.
      const label = w.carried
        ? it.kind.wants?.(it, w, w.carried)
        : it.kind.prompt
          ? it.kind.prompt(it, w)
          : 'Use'
      if (!label) continue
      // Prefer what she is looking at.
      if ((it.x - h.x) * h.dir < -4) away += 6
      // A ride that was just loaded answers before its load does.
      away -= it.kind.first?.(it, w) ?? 0
      if (away < gap) {
        gap = away
        best = { it, label }
      }
    }
    return best
  }

  w.operate = (it) => {
    w.event = it.kind.use(it, w, w.hero) ?? w.event ?? 'operate'
    return w.event
  }

  w.touching = (it, h, margin = 0) =>
    Math.abs(it.x - h.x) < it.w / 2 + 6 + margin &&
    h.y > it.y - it.h - margin &&
    h.y - (h.low ? 20 : 34) < it.y + margin

  w.hurt = (h, why = 'thorn') => {
    if (w.rewinding || w.reeling) return
    rewind(w, h, why)
  }

  /** Whose place this is: a land's where one of its rooms lies, the old road's everywhere else. */
  w.landOf = (x, y) => w.plane.landAt(x, y) ?? w.lands.get('road')

  w.room = (h) => {
    const land = w.plane.landAt(h.x, h.y - 8)
    if (!land) return null
    const i = Math.floor((colOf(h.x) - land.col0) / wide)
    const j = Math.floor((rowOf(h.y - 8) - land.row0) / tall)
    return { land, i, j, key: land.id + ':' + i + ',' + j }
  }

  function tick(h, dt) {
    if (w.gaze && w.time > w.gaze.until) w.gaze = null
    w.quiet = Math.max(0, Math.min(1, w.quiet + (h.sit > 0.4 ? dt / 0.9 : -dt * 4)))
    flying.step(dt)
    w.hero = h
    w.event = undefined
    w.time += dt
    w.ticks++
    w.shake = Math.max(0, w.shake - dt)
    listen(w)
    while (w.rings.length && w.time - w.rings[0].at > 1.4) w.rings.shift()
  }

  function stir(dt) {
    w.lights.length = 0
    for (const it of w.awake) {
      const light = it.kind.light?.(it, w)
      if (light && it.era !== 'then') w.lights.push(...[light].flat())
    }
    w.lights.push(...w.gear.lights())
    for (const land of w.lands.values()) land.def.step?.(land, w, dt)
    for (const it of w.awake) it.kind.step?.(it, w, dt)
  }

  /** One fixed step of everything near her. */
  w.step = (h, input, dt) => {
    tick(h, dt)
    if (w.paper) {
      leaf(w, input)
      return w.event
    }
    waken(h)
    gather()
    if (w.rewinding) {
      w.rewinding(dt)
      return w.event
    }
    const pressed = w.gear.press(h, input, dt)
    if (!pressed && input.use) {
      const found = w.target(h)
      if (found) w.operate(found.it)
      else w.gear.use(h)
    }
    stir(dt)
    if (h.ride) h.ride.step(h, input, dt)
    // The ropes and vines of the old trails take her up by themselves.
    else if (!h.climbing) {
      walk(w, h, input, dt)
      w.gear.after(h, input, dt)
    }
    for (const it of w.awake)
      if (it.kind.touch && it !== w.carried && w.here(it) && w.touching(it, h, it.margin ?? 0))
        it.kind.touch(it, w, h)
    danger(h)
    unveil(h)
    dusk(h, dt)
    remember(w, h)
    return w.event
  }

  // Night falls and lifts while she walks from room to room, not at the door.
  function dusk(h, dt) {
    const land = w.plane.landAt(h.x, h.y - 10)
    let dark = 0
    if (land) {
      const { owner, cols } = land.sheet
      const room = land.def.rooms[owner[(rowOf(h.y - 10) - land.row0) * cols + colOf(h.x) - land.col0]]
      const depth = room?.dark ?? land.def.dark ?? 0
      dark = typeof depth === 'function' ? depth(w, h) : depth
    }
    const step = dt * 0.9
    w.dark += Math.max(-step, Math.min(step, dark - w.dark))
  }

  function danger(h) {
    if (h.ride) return
    const s = sense(h)
    const x = Math.round(h.x)
    for (const [dx, dy] of [
      [-5, 3],
      [4, 3],
      [0, 16],
      [-6, 26],
      [5, 26],
    ])
      if (w.plane.sharp(x + dx, Math.round(h.y) - s * dy, h.old)) return w.hurt(h)
  }

  function unveil(h) {
    const land = w.plane.landAt(h.x, h.y - 10)
    if (!land) return
    const index = (rowOf(h.y - 10) - land.row0) * land.sheet.cols + colOf(h.x) - land.col0
    for (const v of land.veils) {
      if (v.open < 1 && (v.found || v.cells.has(index))) {
        if (!v.found) {
          v.found = true
          w.found.add(v.id)
          w.event ??= 'secret'
          w.noise('secret', h.x, h.y)
        }
        v.open = Math.min(1, v.open + 1 / 40)
      }
    }
  }

  function veilsOf(land) {
    const { bits, cols, rows } = land.sheet
    const seen = new Set()
    const veils = []
    for (let first = 0; first < bits.length; first++) {
      if (!(bits[first] & hidden) || seen.has(first)) continue
      const cells = new Set([first])
      for (const i of cells) {
        const c = i % cols
        for (const n of [c ? i - 1 : -1, c + 1 < cols ? i + 1 : -1, i - cols, i + cols])
          if (n >= 0 && n < cols * rows && bits[n] & hidden && !(bits[n] & solid)) cells.add(n)
      }
      for (const i of cells) seen.add(i)
      const id = 'veil:' + land.id + '/' + (first % cols) + ',' + Math.floor(first / cols)
      const found = w.found.has(id)
      veils.push({ id, cells, found, open: found ? 1 : 0 })
    }
    return veils
  }
  // Hidden corners keep their contents to themselves until they are found.
  w.covered = (it) => {
    const { land } = it
    if (!land.sheet) return false
    const index = (rowOf(it.y - 4) - land.row0) * land.sheet.cols + colOf(it.x) - land.col0
    return land.veils.some((v) => v.open < 0.5 && v.cells.has(index))
  }

  /** Puts everything back as it was saved, for a new game or a loaded one. */
  w.restore = (found) => {
    w.found = new Set(found)
    w.signals.clear()
    w.carried = null
    w.rewinding = null
    w.line = w.paper = null
    for (const land of w.lands.values()) {
      for (const v of land.veils) {
        v.found = w.found.has(v.id)
        v.open = v.found ? 1 : 0
      }
      land.state = {}
      land.things = land.things.filter((it) => !it.fresh)
      for (const it of land.things) {
        it.gone = false
        begin(it)
      }
      land.def.start?.(land, w)
    }
  }
  w.begin = begin
  w.danger = danger
  w.footing = (h) => footingAt(w, h, Math.round(h.x), Math.round(h.y))
  /** How far the ground lies from her feet: it can be anything, or nothing at all. */
  w.drop = (h) => {
    const [x, y, s] = [Math.round(h.x), Math.round(h.y), sense(h)]
    for (let n = 0; n <= 64; n++) if (footingAt(w, h, x, y + s * n)) return n
    return Infinity
  }
  return w
}

function leaf(w, input) {
  const { paper } = w
  const last = (paper.leaves?.length ?? 1) - 1
  if (input.left && !paper.held && paper.leaf > 0) {
    paper.leaf--
    w.event = 'leaf'
  } else if (input.right && !paper.held && paper.leaf < last) {
    paper.leaf++
    w.event = 'leaf'
  } else if (input.use) {
    if (paper.leaf < last) paper.leaf++
    else w.paper = null
    w.event = 'leaf'
  } else if (input.jump || input.drop || input.upTap) {
    w.paper = null
    w.event = 'leaf'
  }
  paper.held = input.left || input.right
}
