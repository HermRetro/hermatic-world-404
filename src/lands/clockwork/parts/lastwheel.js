import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { beaten, gear, meshed } from '../look/gear.js'
import { drawWheel } from '../look/wheel.js'

// The lowest wheel of the clock. It stands half in the floor and fills the way from the ground to the roof, and
// whoever walks into its spokes is only pushed out again. While `when` is on it stands, and a gap lies open.
const R = Math.round
const radius = 128
const teeth = 32
const small = 32
const reach = radius + 12
const up = 64
const show = gear({
  r: radius,
  teeth,
  arms: 8,
  tones: { body: '#8a4d45', shade: '#5c344a', rim: '#ffcc87' },
})
const pinion = gear({ r: small, teeth: small / 4, tones: { body: '#6f86a8', shade: '#3c5072', rim: '#e4f1ea', hole: '#1c2640' } }) // prettier-ignore

// Left of it, over the open water, two small ones: the pinion, and the wheel that drives that. Where they meet there
// is room for a third from below, for whatever swims.
const between = small + small + 2
const low = 36
const px = -Math.round(Math.sqrt((radius + small + 9) ** 2 - low ** 2))
const phase = meshed({ teeth, phase: 0 }, small / 4, Math.atan2(low, px))
const second = meshed({ teeth: small / 4, phase: 0 }, small / 4, Math.PI)
/** Where the middle of the third belongs, from the foot of the great one. */
const gap = [px - between / 2, low - up + 37].map(R)

const axle = still(60, 60, ({ d, disk }) => {
  disk('#17101c', 30, 30, 27)
  disk('#a8624a', 30, 30, 25)
  disk('#d98a52', 29, 28, 21)
  disk('#a8624a', 30, 30, 17)
  disk('#17101c', 30, 30, 8)
  disk('#5c344a', 30, 30, 6)
  for (let n = 0; n < 8; n++) {
    const a = (n * Math.PI) / 4 + 0.2
    d('#17101c', 30 + 20 * Math.cos(a) - 1, 30 + 20 * Math.sin(a) - 1, 4, 4)
    d('#fff0c0', 30 + 20 * Math.cos(a) - 1, 30 + 20 * Math.sin(a) - 1, 2, 2)
  }
})

// The water goes to the right under the boards, from the shaft to the wheels, and takes along whatever swims.
const stream = { left: 6928, top: 1190, bottom: 1256, pace: 42 }
// Back on the boards, for whatever is of no use down here.
const back = [7424, 1186]
const bells = Array.from({ length: 8 }, (_, n) => 7000 + n * 62)

const swims = (one, w) =>
  one.weight !== undefined &&
  one !== w.carried &&
  !!one.wet &&
  one.x > stream.left &&
  one.y > stream.top &&
  one.y < stream.bottom

function spat(it, w, one) {
  w.noise('splash', one.x, one.y)
  ;[one.x, one.y] = back
  Object.assign(one, { vx: -60, vy: -160, chewed: 0, sunk: 0 })
  w.call('pop', one.x, one.y - 10, it, 200)
  w.puff({
    x: one.x,
    y: one.y,
    vy: -50,
    spread: 40,
    count: 9,
    gravity: 300,
    colors: ['#a5f3ee', '#eafff6'],
  })
}

// One thing on the water, one step on.
function carry(it, w, one, dt) {
  const goal = it.x + gap[0]
  if (!one.kind.floats) {
    // What sinks lies there a moment, and is washed up again.
    one.sunk = (one.sunk ?? 0) + dt
    if (one.sunk > 2.4) spat(it, w, one)
    return
  }
  const before = one.x
  // Beneath the slats a following wind carries the ice a little
  // faster. A headwind can hold it still under a bell.
  const breeze=w.gear.tools.pocket.wind(one.x,one.y-16)
  if (one.x < goal - 40) one.x += Math.max(0,stream.pace + breeze/2)*dt
  bells.forEach((x, n) => {
    if (before < x && one.x >= x) {
      it.rings[n] = 1
      w.call('triangle', x, it.y - 6, it, 150, { note: n % 5 })
    }
  })
  if (one.x < goal - 40) return
  // Under the first of the two it goes, as if it were swallowed.
  one.chewed = (one.chewed ?? 0) + dt
  one.x = Math.min(goal, one.x + 34 * dt)
  if (w.ticks % 30 === 0) w.noise(one.what === 'cog' ? 'ice' : 'crack', one.x, one.y, { volume: 0.5 })
  if (one.chewed < 1.2) return
  if (one.what !== 'cog') return spat(it, w, one)
  w.remove(one)
  jam(it, w)
}

// Three wheels, each on the teeth of both others. It takes them to the next gap to understand that.
function jam(it, w) {
  it.third = true
  it.until = Math.ceil((it.turned - 8) / 16) * 16 + 8
  w.call('creak', it.x + gap[0], it.y + gap[1], it, 260)
  const spark = { spread: 60, count: 14, life: 0.6, colors: ['#eafff6', '#a5f3ee', '#ffcc87'] }
  w.puff({ x: it.x + gap[0], y: it.y + gap[1] - 14, vy: -30, ...spark })
}

const kind = {
  always: true,
  layer: -4,
  start(it, w) {
    const stands = !!w.meets(it)
    Object.assign(it, { third: stands, until: null, slipped: 0, rings: bells.map(() => 0) })
    // It has stopped with a gap at the floor.
    it.turned = stands ? 8 : beaten(w)
    it.second = Math.floor(w.time)
  },
  // Turning it is as good as a wall.
  box: (it, w) =>
    w.meets(it) ? null : { left: it.x - 108, right: it.x + 108, top: it.y - 184, bottom: it.y },
  step(it, w, dt) {
    for (let n = 0; n < it.rings.length; n++) it.rings[n] = Math.max(0, it.rings[n] - dt)
    if (!w.meets(it)) for (const one of w.awake) if (!it.third && swims(one, w)) carry(it, w, one, dt)
    if (w.meets(it)) return
    it.turned = beaten(w)
    const second = Math.floor(w.time)
    if (second !== it.second) {
      it.second = second
      // The deepest voice of the land. The swing above answers it.
      if (second % 4 === 0 && (it.until === null || it.turned < it.until))
        w.noise('tock', it.x, it.y - up, { pitch: 0.45, volume: 1, range: 640 })
      if (it.third) w.noise('creak', it.x + gap[0], it.y + gap[1], { pitch: 0.7, volume: 0.8 })
    }
    if (it.until === null || it.turned < it.until) return
    it.turned = it.until
    done(w, it, { y: it.y - up, sets: 'beat' })
    w.noise('tock', it.x, it.y - up, { pitch: 0.36, volume: 1, range: 900 })
    w.puff({
      x: it.x,
      y: it.y - 4,
      wide: 90,
      vy: -8,
      count: 16,
      life: 1.6,
      colors: ['#8a7550', '#5c4234'],
    })
  },
  light: (it) => ({ x: it.x, y: it.y - up, radius: 110 }),
  paint(it, b, w) {
    const { ctx } = b
    const { x, turned } = it
    const y = it.y - up
    const shiver = it.until !== null && !w.meets(it) && !w.reduced && w.time % 0.5 < 0.1 ? 1 : 0
    // Half of it is in the floor, and there nobody sees it.
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - reach, y - reach, 2 * reach, up + reach)
    ctx.clip()
    show(ctx, x + shiver, y, -turned)
    axle(ctx, x + shiver, y + 30)
    ctx.restore()
    const [u, v] = [x + px, y + low]
    for (const post of [u, u - between]) {
      b.d('#17101c', post - 5, v, 10, 92)
      b.d('#3c5072', post - 4, v, 6, 92)
    }
    pinion(ctx, u - shiver, v, phase + turned)
    pinion(ctx, u - between, v + shiver, phase + second - turned)
    // There has been one before: a crust of ice is left on both, where a third would touch them.
    const [p, q] = [x + gap[0], it.y + gap[1]]
    for (const side of [-1, 1])
      for (let n = 0; n < 5; n++)
        b.d(n % 2 ? '#a5f3ee' : '#e4f1ea', p + side * (13 + n * 4) - 1, q - 9 - n * 3 + (n % 2), 4, 3)
    if (it.third || w.meets(it)) {
      drawWheel(b, p, q + shiver, { r: 16, tone: 'ice', turned: 0, bare: true })
      for (const side of [-1, 1]) b.d('#eafff6', p + side * 13 - 2, q - 8, 5, 3)
    }
    b.d('#17101c', p - 3, q - 26, 6, 3)
    ringing(it, b, w)
    emit(ctx, x, y - 20, 170, 0xffb35c, 0.8)
  },
}

// Under the edge of the boards, one bell after another: they say how far it has come.
function ringing(it, b, w) {
  bells.forEach((x, n) => {
    const left = it.rings[n]
    const lean = left && !w.reduced ? R(Math.sin(left * 26) * 3 * left) : 0
    const y = it.y + 8
    if (!it.third && n<3) b.d('#a9d3d8',x-6,y-6,12,2)
    b.d('#17101c', x, y - 3, 1, 4)
    b.d('#17101c', x - 4 + lean, y, 9, 7)
    b.d(left ? '#fff3bb' : '#a8624a', x - 3 + lean, y + 1, 7, 5)
    b.d(left ? '#ffffff' : '#ffcc87', x - 3 + lean, y + 1, 2, 4)
    b.d('#17101c', x - lean, y + 7, 2, 2)
    if (left) emit(b.ctx, x, y + 3, 40, 0xffd28a, left)
  })
}

/**
 * It stands on the floor of the way it closes, its middle `up` pixels above that. A wheel of ice in the water left
 * of it stops it for good.
 */
export const lastWheel = (more) => ({ kind, w: 2 * reach, h: 2 * up, free: true, sets: 'beat', ...more })
