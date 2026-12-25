import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { boxFits } from '../../kit/boxes.js'
import { entrust, holderOf, load, release } from '../../kit/parts/loads/load.js'
import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'

// Jack, who lives in a red box. As soon as he stands somewhere he comes up, and is then as tall as she is, with a
// flat hat: whatever wheel is laid on it turns where it would turn on her headphones. Whoever stands on him presses
// him in, and is thrown up when she jumps.
const R = Math.round
const ink = '#17101c'
const [red, warm, light, cream] = ['#9f514b', '#c57351', '#ffcc87', '#fff3bb']
/** How high the hat is over the floor once he is up, and with somebody on it. */
export const hat = 34
const pressed = 20
const power = 6

const box = still(24, 26, ({ d }, w, h) => {
  const x = w / 2 - 8
  const y = h - 16
  d(ink, x - 1, y, 18, 16)
  d(red, x, y + 1, 16, 14)
  d(warm, x, y + 1, 16, 3)
  d(light, x, y + 1, 16, 1)
  d('#6d3040', x, y + 12, 16, 3)
  // An arrow that says which side is up, and was only ever right by chance.
  d(cream, x + 7, y + 5, 2, 7)
  d(cream, x + 5, y + 7, 6, 1)
  d(cream, x + 6, y + 6, 4, 1)
  for (const u of [1, 13]) for (const v of [2, 12]) d(light, x + u, y + v, 2, 1)
})

const head = still(26, 18, ({ d }, w) => {
  const x = w / 2
  // The hat is as flat as a table, and worn in the middle.
  d(ink, x - 11, 0, 22, 4)
  d('#35507c', x - 10, 1, 20, 2)
  d('#8fb0d8', x - 10, 1, 20, 1)
  d(cream, x - 3, 1, 6, 1)
  d(ink, x - 7, 3, 14, 13)
  d('#efc7a0', x - 6, 4, 12, 11)
  d('#c98f70', x + 4, 4, 2, 11)
  d(ink, x - 4, 7, 2, 3)
  d(ink, x + 2, 7, 2, 3)
  d('#c4552f', x - 1, 9, 2, 2)
  d(ink, x - 4, 12, 7, 1)
  d(ink, x + 3, 11, 1, 1)
  d(red, x - 5, 11, 2, 1)
})

/** Whether he is in the cupboard: four squares in a corner of the room, wherever that is now. */
function cornered(it) {
  const { cx, cy, quarter } = it.house
  let [x, y] = [it.x - cx, it.y - 8 - cy]
  for (let n = 0; n < quarter; n++) [x, y] = [y, -x]
  return x > -4 * size - 4 && x < -2 * size && y > -2 * size - 4 && y < 4
}

const home = (it, w) => {
  if (w.on(it.land, 'jack')) return it.settled
  // In the cupboard, wherever that has been turned to.
  const [col, row] = it.pocket[it.land.kept.parlour]
  return [it.land.left + (col + 0.5) * size, it.land.top + (row + 1) * size]
}

const made = load({
  name: 'jack',
  w: 14,
  h: 16,
  floats: true,
  paint: () => {},
  start(it) {
    it.up = 0
    it.shown = true
  },
  step(it, w, dt) {
    const h = w.hero
    // While the room turns he goes with it. Out of its cupboard he is out for good.
    if (it.caged && !holderOf(it)) it.caged = cornered(it)
    const stands = w.carried !== it && !!it.under && !it.caged && !it.wet
    const [left, right] = [it.x - 7, it.x + 7]
    const room = stands && boxFits(w, it, left, it.y - hat, right, it.y - 16)
    const goal = room ? (h.ground === it ? pressed : hat) : 0
    if (goal && !it.up && w.carried !== it) {
      w.call('pop', it.x, it.y - 20, it, 220)
      it.up = 17
      it.bounce = w.reduced ? 0 : 0.5
    }
    it.bounce = Math.max(0, (it.bounce ?? 0) - dt)
    const pace = goal > it.up ? 150 : 90
    it.up = goal ? it.up + Math.max(-pace * dt, Math.min(pace * dt, goal - it.up)) : 0
    // Off his hat she goes six squares up.
    if (h.leapt === it && !h.ground && h.vy < -100 && !it.sprung) {
      h.vy = -Math.sqrt(2 * defaultMovement.gravity * power * size)
      h.flung = true
      it.sprung = true
      w.call('pop', it.x, it.y - 30, it, 220)
      w.puff({ x: it.x, y: it.y - 30, vy: -30, spread: 40, count: 8, colors: [light, warm] })
    }
    if (h.ground) it.sprung = false
    // Without his hat in the air no wheel stays on it.
    if (it.has && it.up < hat - 4) release(w, it.has)
  },
  onLand(it, w, speed) {
    if (it.caged && speed > 40) w.call('knock', it.x, it.y, it, 200)
  },
})

const { kind } = made
const rises = kind.start
Object.assign(kind, {
  // Whatever wheel lies on his hat turns there.
  axle: true,
  layer: 3,
  start(it, w) {
    it.house ??= it.land.things.find((one) => one.name === 'parlour')
    if (it.has) {
      const { has } = it
      release(w, has)
      w.begin(has)
    }
    it.has = null
    it.caged = !w.on(it.land, 'jack')
    ;[it.homeX, it.homeY] = home(it, w)
    rises(it, w)
  },
  seat: (it) => [R(it.x), R(it.y) - hat],
  floor: (it, x) => (it.up > 16 && !it.has && Math.abs(x - it.x) <= 10 ? R(it.y - it.up) : null),
  prompt: (it) => (it.caged || it.stuck ? null : it.has ? 'Take' : 'Lift'),
  wants: (it, w, one) => (one.what === 'cog' && !it.has && it.up >= hat ? 'Place' : null),
  use(it, w) {
    if (!w.carried) return w.gear.tools.carry.lift(it.has ?? it)
    const one = w.carried
    w.carried = null
    w.hero.carry = false
    entrust(w, one, it)
    w.noise('clack', it.x, it.y - hat)
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x + it.slipX), R(it.y + it.slipY)]
    const rise = R(it.up)
    if (rise > 16) {
      const sway = it.bounce > 0 ? R(Math.sin(it.bounce * 40) * 6 * it.bounce) : 0
      // A cloth sleeve on a spring.
      const top = y - rise + 15
      for (let v = y - 16; v > top - 1; v -= 3) {
        const part = (y - 16 - v) / Math.max(1, rise - 16)
        b.d(ink, x - 6 + sway * part, v - 2, 12, 3)
        b.d(v % 2 ? '#2f6d63' : '#4fa088', x - 5 + sway * part, v - 2, 10, 2)
      }
      box(b.ctx, x, y)
      b.d(ink, x - 9, y - 17, 18, 3)
      head(b.ctx, x + sway, y - rise + 18)
      // The lid hangs down behind.
      b.d(ink, x + 8, y - 17, 3, 12)
      b.d(warm, x + 9, y - 16, 1, 10)
      return
    }
    box(b.ctx, x, y)
    if (!it.caged) return
    // Behind the glass two eyes look out under the lid.
    const blink = w.time % 4 < 0.15 && !w.reduced
    b.d(ink, x - 6, y - 15, 12, 4)
    if (!blink) for (const u of [-4, 2]) b.d(cream, x + u, y - 14, 2, 2)
  },
})

/**
 * - `pocket` where he is in the cupboard, `[column, row]` for each quarter of the room
 * - `settled` where he is at home once he is out, as `[x, y]` in the world
 * @param {any} options
 */
export const jack = (options) => ({ ...made, ...options })
