import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { shiftX, shiftY } from '../../../kit/body.js'
import { done } from '../../../kit/parts/finds/done.js'
import { dust, spring } from '../../../kit/parts/movers/machinery.js'
import { toward } from '../../../kit/numbers.js'
import { size } from '../../../kit/tiles.js'
import { paintRope, paintShaft } from './art.js'

// The one rope of the Rope Walk. It hangs down the shaft, and with its end in her hands she can walk the whole hall:
// it gives. As soon as her feet let go it wants to be short again, and takes her along.
const R = Math.round
const brisk = 150
const quickest = 640
// Two squares up for every three she walked, and as much more as it takes to set her feet on the edge.
const share = 2 / 3
const extra = 0.6
// With less than this in it, the rope only pulls her over.
const least = 12

const squares = (it, x) => Math.max(0, (x - it.x) / size)
const rings = (n) => Math.floor(n / 8)
const full = (it, n) => Math.min(it.long, n + it.wound)

function take(it, w, h) {
  it.end = { x: h.x, y: h.y - 20 }
  it.rings = 0
  // The press that takes it is not the one that lets go.
  it.taken = true
  it.phase = 'walk'
  h.low = false
  h.vx = h.vy = 0
  it.hold = h.hold = {
    kind: 'stretch',
    stance: 'haul',
    prompt: () => 'Let go',
    step: (her, input, dt) => phases[it.phase](it, w, her, input, dt),
  }
  w.noise('rope', h.x, h.y)
}

const phases = {
  walk(it, w, h, input, dt) {
    const way = Number(!!input.right) - Number(!!input.left)
    const n = squares(it, h.x)
    if (input.jump || (input.use && !it.taken)) return letGo(it, w, h, n)
    it.taken = false
    if (way) h.dir = way
    // Every square is harder than the one before, and at its end the rope is a wall.
    const pace = way > 0 ? (n < it.long ? brisk - n * 3.4 : 0) : way * brisk
    h.vx = toward(h.vx, h.x <= it.x - size && way < 0 ? 0 : pace, 1400 * dt)
    if (!shiftX(w, h, h.vx * dt)) h.vx = 0
    shiftY(w, h, 60 * dt)
    it.end = { x: h.x, y: h.y - 20 }
    if (n > 1)
      w.hold('wire', {
        id: it.name,
        pitch: n / 5 - 3,
        gain: Math.min(0.35, n / 70),
        x: h.x,
        y: h.y - 20,
      })
    const taut = full(it,n) >= it.long - 0.2
    if (taut && !it.taut) w.noise('twang',h.x,h.y,{pitch:1.25})
    it.taut = taut
    if (rings(n) !== it.rings) {
      it.rings = rings(n)
      it.hum = 1
      w.noise('creak', h.x, h.y, { pitch: 0.65 + it.rings * 0.13 })
    }
  },
  back(it, w, h, input, dt) {
    h.dir = 1
    h.vx = toward(h.vx, -quickest, 3600 * dt)
    it.end = { x: h.x, y: h.y - 20 }
    if (w.ticks % 6 === 0) dust(w, h.x + 8, h.y, 6, 2)
    if (shiftX(w, h, h.vx * dt) && h.x > it.x) return
    if (it.pulled < least) plump(it, w, h)
    else fly(it, w, h)
  },
  // On her seat in the hemp, until she has had enough of it.
  sit(it, w, h, input, dt) {
    h.vx = 0
    it.sat += dt
    if (it.sat > 1.2 || (it.sat > 0.4 && (input.left || input.right || input.jump || input.use)))
      drop(it, h)
  },
}

function letGo(it, w, h, n) {
  if (n < 2) return drop(it, h)
  it.pulled = full(it,n)
  it.wound = 0
  it.phase = 'back'
  it.hold.stance = 'hang'
  it.hold.prompt = () => null
  w.noise('whoosh', h.x, h.y)
}

function drop(it, h) {
  h.hold = null
  h.vx = 0
  it.phase = 'loose'
}

function plump(it, w, h) {
  it.phase = 'sit'
  it.sat = 0
  it.hold.stance = 'sit'
  dust(w, h.x, h.y - 4, 20, 9)
  w.noise('thud', h.x, h.y, { soft: true })
}

// From here on she only flies. The rope is up there before her.
function fly(it, w, h) {
  drop(it, h)
  it.hum = 1
  h.x = it.x
  h.ground = null
  h.coyote = h.buffer = 0
  h.flung = h.aloft = true
  h.vy = -Math.sqrt(2 * defaultMovement.gravity * (it.pulled * share + extra) * size)
  w.noise('twang', h.x, h.y, { pitch: 1.1 })
  w.noise('whoosh', h.x, h.y)
}

const arrived = (it, h) => h.ground && h.y < it.top + 8 && Math.abs(h.x - it.x) < 7 * size

const stretchKind = {
  always: true,
  layer: 0,
  reach: 16,
  winds: true,
  acceptsTool: (it) => it.phase === 'loose' && !it.wound,
  touchedBy: {
    key(it, w) {
      // One turn of the stop takes up the first length of slack.
      it.wound = 6
      w.noise('key-ratchet', it.x, it.y - 16)
    },
  },
  prompt: () => 'Take hold',
  start(it) {
    it.wound = 0
    it.taut = false
    it.top = it.land.top + it.up * size
    it.phase = 'loose'
    it.pulled = it.hum = it.cat = 0
    it.end = rest(it)
  },
  use(it, w, h) {
    if (!h.ground || w.carried) return null
    take(it, w, h)
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    // Wound back or carried off, she no longer has it.
    if (it.phase !== 'loose' && h.hold !== it.hold) it.phase = 'loose'
    it.hum = Math.max(0, it.hum - dt * 1.6)
    const n = it.phase === 'loose' ? 0 : squares(it, it.end.x)
    spring(it, 'cat', n * 0.8, dt, 120, 9)
    if (it.phase !== 'loose') return
    const goal = rest(it)
    it.end.x = toward(it.end.x, goal.x, dt * 900)
    it.end.y = toward(it.end.y, goal.y, dt * 300)
    if (arrived(it, h)) done(w, it, { x: h.x, y: h.y - 20 })
  },
  paint: (it, b, w) => paintShaft(it, b, w),
  near: (it, b, w) => paintRope(it, b, w),
}
const rest = (it) => ({ x: it.x, y: R(it.y) - 14 })

/**
 * A rope that hangs down a shaft and can be walked away with for `long` squares. Whoever lets their feet go is
 * pulled back and flung up the shaft, two squares for every three. `up` is the row it hangs from.
 */
export const stretch = ({ long = 30, ...more }) => ({ kind: stretchKind, w: 24, h: 40, long, ...more })
