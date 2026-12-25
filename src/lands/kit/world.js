import { plane } from './plane.js'
import { colOf, rowOf, wide, tall } from './tiles.js'
import { footingAt } from './body.js'
import { sense } from './sense.js'
import { standing } from './floors.js'
import { walk } from './walk.js'
import { wayOf } from './keys.js'
import { rewind, remember } from './rewind.js'
import { createGear } from './gear/index.js'
import { bits } from './bits.js'
import { gatherStrays } from './world/strays.js'
import { bearing, weighted } from './world/bearing.js'
import { changes } from './world/changes.js'
import { kept } from './world/kept.js'
import { light, dusk } from './world/light.js'
import { moving } from './world/moving.js'
import { reach } from './world/reach.js'
import { shifting } from './world/shifting.js'
import { signals } from './world/signals.js'
import { sky } from './world/sky.js'
import { skyward } from './world/skyward.js'
import { things } from './world/things.js'
import { turning } from './world/turning.js'
import { veils, unveil } from './world/veils.js'
import { water } from './world/water.js'
import { words, leaf } from './world/words.js'

const nobody = []
const parts = [
  kept,
  things,
  signals,
  words,
  water,
  light,
  moving,
  turning,
  bearing,
  reach,
  veils,
  changes,
  shifting,
  sky,
  skyward,
]

/**
 * Everything outside the houses. `outside` is what lies wherever no land has a room, see `plane`.
 * What it can do is kept in world/, one file for each concern.
 */
export function createWorld(outside) {
  const w = {
    plane: null,
    lands: new Map(),
    // Lands that are needed although she is far away, because something of theirs hangs here.
    wanted: new Set(),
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
    // The same by what the rules ask of them in every step, see `reach.js`.
    among: {},
    // What she has lifted, wherever it was left.
    lifted: new Set(),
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
    handled: null, // what E did last
    reduced: false,
    inHandheld: false,
  }
  w.plane = plane(w, outside)
  for (const part of parts) part(w)

  w.gear = createGear(w)
  const flying = bits()
  w.bits = flying
  w.puff = flying.puff

  // Wind, belts, springs and currents act on her speed before she moves.
  w.forces = (h, input, dt) => {
    if (!w.stopped) for (const it of w.among.push) if (w.here(it)) it.kind.push(it, w, h, input, dt)
    w.gear.forces(h, input, dt)
  }

  /** Lets the camera show what just happened somewhere else. */
  w.glance = (x, y, seconds = 1.4) => {
    w.gaze = { x, y, until: w.time + seconds }
  }

  w.hurt = (h, why = 'thorn') => {
    if (w.rewinding || h.ride?.safe) return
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

  // The camera comes back when its time is over, and as soon as she sets off anew: whoever walks wants to see
  // where. A key that was held down when it looked away does not count.
  function comeBack(input) {
    const { gaze } = w
    if (!gaze) return
    const way = wayOf(input)
    gaze.way ??= way
    if (w.time > gaze.until || (way && way !== gaze.way)) w.gaze = null
    else gaze.way = way
  }

  function tick(h, input, dt) {
    comeBack(input)
    w.quiet = Math.max(0, Math.min(1, w.quiet + (h.sit > 0.4 ? dt / 0.9 : -dt * 4)))
    w.hero = h
    weighted(w, h)
    w.event = undefined
    w.sky.step(dt)
    if (!w.stopped) {
      w.time += dt
      flying.step(dt)
    }
    w.ticks++
    w.shake = Math.max(0, w.shake - dt)
    w.hush()
  }

  /** One fixed step of everything near her. */
  w.step = (h, input, dt) => {
    tick(h, input, dt)
    if (w.paper) {
      leaf(w, input)
      return w.event
    }
    w.waken(h)
    w.gather()
    w.settle()
    if (w.rewinding) {
      w.rewinding(dt)
      return w.event
    }
    const pressed = w.gear.press(h, input, dt)
    if (!pressed && input.use) {
      const found = w.target(h, !!(input.down || input.drop))
      if (found) w.operate(found.it)
      else w.gear.use(h)
    }
    w.kindle()
    if (!w.stopped) {
      for (const land of w.lands.values()) land.def.step?.(land, w, dt)
      for (const it of w.among.step) w.live(it, dt)
    }
    if (h.ride) {
      h.downFor = 0
      if (!w.stopped) h.ride.step(h, input, dt)
    }
    // The ropes and vines of the old trails take her up by themselves.
    else if (!h.climbing) {
      walk(w, h, input, dt)
      w.gear.after(h, input, dt)
    }
    // On the back of a great square she passes behind everything.
    for (const it of h.ride?.safe ? nobody : w.among.touch)
      if (it !== w.carried && w.here(it) && w.touching(it, h, it.margin ?? 0)) it.kind.touch(it, w, h)
    gatherStrays(w, h)
    w.danger(h)
    unveil(w, h)
    dusk(w, h, dt)
    w.sky.wait(h, input, dt)
    remember(w, h)
    w.sweep()
    return w.event
  }
  return w
}
