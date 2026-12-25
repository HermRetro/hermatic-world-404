import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { brazier } from '../../kit/parts/fire/brazier.js'
import { block, gap, ground, open } from './block.js'
import { places } from './places.js'

// The avalanche. It came down from the garden in the sky and brought somebody's skis. On its other side waits
// a brazier full of wood, and black steps lead from there to the next fire.
const { left, right } = places.snow
const R = Math.round
const S = Math.sin
const lasts = 3
const [west, east] = [left - 10, right + 10]
const low = ground(west)
const [white, light, mid, blue, deep] = ['#f2fbff', '#cfe3f5', '#9dbbe0', '#6d8cc0', '#46619a']

// ---- the heap

const heavy = 128
const share = (x) => (x - west) / (east - west)
/** How high it lies over the road. */
const high = (x) => {
  const off = Math.abs(2 * share(x) - 1)
  const round = Math.max(0, 1 - off ** 5) ** 0.42
  return R(heavy * round - (1 - share(x)) * 9 * round + S(x * 0.13) * 3 * round + S(x * 0.31) * 1.5)
}
const room = 180
const topOf = (x) => ground(x) - high(x)

const heap = still(room, 220, (b) => {
  const { d } = b
  b.ctx.translate(room / 2 - (left + right) / 2, 220 - low - 6)
  for (let x = west; x < east; x++) {
    const top = topOf(x)
    const foot = ground(x) + 3
    d(ink, x, top - 2, 1, foot - top + 2)
    const all = foot - top
    // Light on every crest, and blue where one lump lies over another.
    for (let v = 0; v < all; v += 1) {
      const lump = S(x * 0.11 + S(v * 0.09) * 1.6) * 5 + S(x * 0.043 + v * 0.05) * 6
      const layer = (v + lump + 40) % 29
      const dark = v / all + share(x) * 0.16
      const tone =
        v < 2
          ? white
          : layer < 1
            ? deep
            : layer < 3
              ? white
              : layer < 7 + 4 * speck(x >> 2, v >> 2)
                ? light
                : dark > 0.75
                  ? blue
                  : dark > 0.3 || layer > 21
                    ? mid
                    : light
      d(tone, x, top + v)
    }
  }
  // Harder pieces that broke off somewhere far above.
  for (const [n, [x, up, size]] of [
    [6768, 22, 8],
    [6791, 60, 7],
    [6826, 34, 10],
    [6841, 74, 6],
    [6806, 92, 6],
    [6777, 84, 5],
  ].entries()) {
    const y = ground(x) - up
    for (let j = 0; j < size; j++) {
      const half = R(size * 0.9 - Math.abs(j - size * 0.45) * 0.8)
      d(deep, x - half - 1, y + j, 2 * half + 3)
      d(j < size * 0.5 ? white : mid, x - half, y + j, 2 * half + 1)
      if (j > 1) d(light, x - half, y + j, half + (n % 3))
    }
  }
  // A fir that came along, head first.
  for (let j = 0; j < 19; j++) {
    const half = R(1 + (j % 7) * 1.1)
    d('#122040', 6834 - half + (j >> 3), topOf(6834) - 14 + j, 2 * half)
    if (j % 3 === 0) d(light, 6834 - half + (j >> 3), topOf(6834) - 14 + j, half)
  }
  // The other one sticks out where she stands before it.
  ski(b, 6756, ground(6757) - 63, -1)
})

function ski({ d }, x, y, way) {
  // Its tip is bent up.
  const at = (i) => [x + way * (13 - i), y - R(0.22 * Math.max(0, 6 - i) ** 2) + R(i * 0.45)]
  for (let i = 0; i < 24; i++) {
    const [u, v] = at(i)
    d(ink, u - 1, v - 1, 3, 5)
  }
  for (let i = 0; i < 24; i++) {
    const [u, v] = at(i)
    d('#e2564f', u, v, 1, 3)
    d('#ffb08a', u, v)
    if (i > 13 && i < 17) d('#fff3bb', u, v, 1, 3)
  }
}

// ---- the tunnel

const roomy = 54
/** How high it is hollow there: a hare's way at first, and hers once the fire has burned. */
function hollow(x, u) {
  const ribs = S(x * 0.35) * 1.2
  // Round at both mouths.
  const mouth = Math.min(x - west, east - x)
  const bend = Math.max(0, 1 - mouth / 16)
  const melted = Math.max(0, Math.min(1, u * 1.8 - ((east - x) / (east - west)) * 0.8))
  const whole = roomy + ribs - bend * bend * 10
  return R(gap - 1 + (whole - gap) * melted * (2 - melted))
}

function tunnel({ d }, w, t, u) {
  for (let x = west + 1; x < east - 1; x += 2) {
    const foot = Math.min(ground(x), ground(x + 1)) + 1
    const h = Math.min(hollow(x, u), high(x) - 3)
    if (h < 4) continue
    const top = foot - h
    d(ink, x, top - 1, 2, h + 1)
    d('#1b2c5c', x, top, 2, h)
    if (h < 22) continue
    // Seen through a hand's breadth of ice.
    const rib = (x - west) % 18
    d('#27447f', x, top + 3, 2, h - 6)
    d('#3565a3', x, top + 6 + R(S(x * 0.2) * 2), 2, R(h * 0.42))
    if (rib < 2) d('#4b86c4', x, top + 1, 2, h - 3)
    else if (rib < 4) d('#1f3568', x, top + 1, 2, h - 3)
    d('#8cc7ee', x, top, 2, 2)
    d('#5b93c9', x, foot - 4, 2, 2)
  }
  if (u < 1) return
  // What else came down with it is still in there.
  ski({ d }, 6806, ground(6806) - 30, 1)
  for (const [n, x] of [6781, 6799, 6829].entries()) {
    const v = w.reduced ? 0.2 : (t * 0.5 + n * 0.37) % 1
    const top = ground(x) - hollow(x, 1) + 2
    d('#d6f3ff', x, top, 1, 3)
    d('#d6f3ff', x, top + 3 + R(v * v * (roomy - 8)), 1, 2)
  }
}

export const snow = block({
  id: 'snow',
  tall: 114,
  lasts,
  opens(it, w) {
    if (w.ticks % 45 === 0) w.noise('drip', right - it.since * 25, it.y - 30)
    if (w.ticks % 90 === 0) w.noise('thaw', right - it.since * 25, it.y - 40)
    if (w.ticks % 14) return
    const x = right - (it.since / lasts) * (right - left)
    w.puff({
      x,
      y: ground(x) - 20,
      vy: -26,
      wide: 10,
      spread: 14,
      count: 3,
      gravity: -20,
      life: 0.9,
      colors: ['#cfe3f5', '#9dbbe0'],
    })
  },
  paint(it, b, w, t, u) {
    heap(b.ctx, (left + right) / 2, low + 6)
    tunnel(b, w, t, u)
    if (u === 1) emit(b.ctx, (left + right) / 2, it.y - 30, 60, '#7fc4ff', 0.5)
  },
})

// ---- the brazier and the way to the fire

const made = brazier({ id: 'snow-brazier', x: 6880, look: 'basket', keep: true })
const { kindle, start, paint } = made.kind
export const basket = {
  ...made,
  y: ground(6880),
  kind: {
    ...made.kind,
    start(it, w) {
      start(it, w)
      // Whoever came past here in an old game had it warm as well.
      if (!it.lit && w.found.has('road/snow')) kindle(it, w)
    },
    kindle(it, w) {
      const caught = kindle(it, w)
      if (caught) open(w, 'snow')
      return caught
    },
    paint(it, b, w, t) {
      if (!it.lit)
        for (const [x, y, to] of [
          [-7, -27, 5],
          [-4, -30, 7],
          [-6, -24, 7],
        ]) {
          b.line(ink, it.x + x - 1, it.y + y, it.x + to, it.y + y - 4, 4)
          b.line('#925563', it.x + x, it.y + y + 1, it.x + to - 1, it.y + y - 3, 2)
          b.d('#f0b487', it.x + x, it.y + y + 1, 1, 2)
        }
      paint(it, b, w, t)
    },
  },
}

/** Somebody has carried fire along here and dropped some of it at every step. */
const marks = Array.from({ length: 10 }, (_, n) => {
  const x = R(6903 + n * 18.5 + speck(n, 4) * 6)
  return [x, ground(x), n]
})
export const soot = {
  id: 'snow-soot',
  x: 6990,
  y: ground(6990),
  w: 190,
  h: 20,
  kind: {
    layer: -2,
    atop(it, { d }) {
      for (const [x, y, n] of marks) {
        d('#3a3150', x - 4, y - 1, 9, 3)
        d('#17152c', x - 3, y - 1, 7, 2)
        d('#5a5070', x + 6 + (n % 3), y, 2)
        if (n % 4 === 2) {
          // A burnt end.
          d(ink, x + 5, y - 3, 8, 3)
          d('#6d3746', x + 8, y - 2, 4)
          d('#ff8051', x + 6, y - 2)
        }
      }
    },
  },
}
