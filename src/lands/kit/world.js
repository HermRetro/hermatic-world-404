import { plane } from './plane.js'
import { colOf, rowOf, wide, tall } from './tiles.js'
import { footingAt, sense } from './body.js'
import { standing } from './floors.js'
import { walk } from './walk.js'
import { rewind, remember } from './rewind.js'
import { createGear } from './gear/index.js'
import { bits } from './bits.js'
import { kept } from './world/kept.js'
import { light, dusk } from './world/light.js'
import { moving } from './world/moving.js'
import { reach } from './world/reach.js'
import { signals } from './world/signals.js'
import { things } from './world/things.js'
import { veils, unveil } from './world/veils.js'
import { water } from './world/water.js'
import { words, leaf } from './world/words.js'

/**
 * Everything outside the houses. `outside` is what lies wherever no land has a room, see `plane`.
 * What it can do is kept in world/, one file for each concern.
 */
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
    // Curved ground, which only holds from one side. See `floors.js`.
    floors: [],
    // What she can climb besides the ropes in the map.
    ropes: [],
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
  for (const part of [kept, things, signals, words, water, light, moving, reach, veils]) part(w)

  w.gear = createGear(w)
  const flying = bits()
  w.bits = flying
  w.puff = flying.puff

  // How well feet hold at a place: the thing she stands on knows, then the land, which may also say how
  // fast its slopes carry her off, as `{ grip, slide }`.
  const gripAt = (h) => {
    const own = h.ground?.grip ?? h.ground?.kind?.grip
    if (own !== undefined) return own
    const land = w.landOf(h.x, h.y - 8 * sense(h))
    return land?.def.grip?.(h.x, h.y, w, land) ?? 1
  }
  w.grip = (h) => {
    const found = gripAt(h)
    return typeof found === 'object' ? (found.grip ?? 1) : found
  }
  w.slide = (h) => gripAt(h).slide ?? 0

  // Wind, belts, springs and currents act on her speed before she moves.
  w.forces = (h, input, dt) => {
    for (const it of w.awake) if (w.here(it)) it.kind.push?.(it, w, h, input, dt)
    w.gear.forces(h, input, dt)
  }

  /** Lets the camera show what just happened somewhere else. */
  w.glance = (x, y, seconds = 1.4) => {
    w.gaze = { x, y, until: w.time + seconds }
  }

  w.hurt = (h, why = 'thorn') => {
    if (w.rewinding || w.reeling) return
    rewind(w, h, why)
  }
  w.danger = (h) => {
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

  /** Whose place this is: a land's where one of its rooms lies, the old road's everywhere else. */
  w.landOf = (x, y) => w.plane.landAt(x, y) ?? w.lands.get('road')

  w.room = (h) => {
    const land = w.plane.landAt(h.x, h.y - 8)
    if (!land) return null
    const i = Math.floor((colOf(h.x) - land.col0) / wide)
    const j = Math.floor((rowOf(h.y - 8) - land.row0) / tall)
    return { land, i, j, key: land.id + ':' + i + ',' + j }
  }

  w.footing = (h) => footingAt(w, h, Math.round(h.x), Math.round(h.y))
  /** How far the ground lies from her feet: it can be anything, or nothing at all. */
  w.drop = (h) => {
    const [x, y, s] = [Math.round(h.x), Math.round(h.y), sense(h)]
    return standing(w, () => {
      for (let n = 0; n <= 64; n++) if (footingAt(w, h, x, y + s * n)) return n
      return Infinity
    })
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
    w.hush()
  }

  /** One fixed step of everything near her. */
  w.step = (h, input, dt) => {
    tick(h, dt)
    if (w.paper) {
      leaf(w, input)
      return w.event
    }
    w.waken(h)
    w.gather()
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
    w.kindle()
    for (const land of w.lands.values()) land.def.step?.(land, w, dt)
    for (const it of w.awake) it.kind.step?.(it, w, dt)
    if (h.ride) h.ride.step(h, input, dt)
    // The ropes and vines of the old trails take her up by themselves.
    else if (!h.climbing) {
      walk(w, h, input, dt)
      w.gear.after(h, input, dt)
    }
    for (const it of w.awake)
      if (it.kind.touch && it !== w.carried && w.here(it) && w.touching(it, h, it.margin ?? 0))
        it.kind.touch(it, w, h)
    w.danger(h)
    unveil(w, h)
    dusk(w, h, dt)
    remember(w, h)
    return w.event
  }
  return w
}
