import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'
import { tones } from '../look/stones.js'
import { knock } from './stone.js'
import { isBell, sing } from './voices.js'

// A needle that has broken off a large one: light enough to carry, and it still sings. It rings when it is set
// down, when it lands, when it hits a stone, and when its own voice comes by.
// It carries from the stump to the twin, also from the far side of her head, and not from its crate.
const [spent, range] = [0.9, 208]
const shape = [5, 6, 6, 7, 6, 6, 5, 5, 4, 3]

function drawn({ d }, w, h, t) {
  // It lies on its broken side, the tip up and to the right.
  for (let y = 0; y < h; y++) {
    const u = (h - 1 - y) / (h - 1)
    const half = shape[Math.min(9, Math.floor(u * 10))] / 2 + 0.6
    const x = 5 + u * 4
    d(ink, x - half - 1, y - 1, 2 * half + 3, 3)
  }
  for (let y = 0; y < h; y++) {
    const u = (h - 1 - y) / (h - 1)
    const half = shape[Math.min(9, Math.floor(u * 10))] / 2 + 0.6
    const x = 5 + u * 4
    d(t[2], x - half, y, 2 * half + 1)
    d(t[1], x + half * 0.2, y, half * 0.9)
    d(t[4], x - half, y, 1)
  }
  for (const n of [0, 1, 2]) d(t[4], 3 + n * 3, h - 5, 1, 3)
}

// Whatever it comes to lie against rings with it.
function laid(it, w) {
  knock(it, w)
  sound(it, w)
}

function sound(it, w, after = null) {
  if (w.time - it.rang < spent) return
  it.rang = w.time
  sing(it, w, { voice: 'high', range, after, over: 26 })
}

// She takes it up only where there is room for it over her head. Under a low lintel, or so near to one that she
// would stand under it, it rolls on to the nearest place where there is.
const [high, beside, looks, rolls] = [54, 30, 96, 70]
const cramped = (it, w, x) =>
  [-beside, 0, beside].some((u) => w.plane.filled(Math.round(x + u), it.y - high, it.y - it.h - 2))
function wayOut(it, w) {
  for (let far = 8; far <= looks; far += 8)
    for (const way of [-1, 1]) {
      const x = it.x + way * far
      if (!cramped(it, w, x) && !w.plane.filled(Math.round(x), it.y - 8, it.y - 2)) return way
    }
  return 0
}

/** The singing stone of the lower hall. It goes back to its crate when nobody has seen it for a while. */
export const singingStone = (options) => {
  const { high: tone } = tones
  const one = load({
    name: 'singing-stone',
    w: 14,
    h: 18,
    weight: 0.6,
    paint: [(b, w, h) => drawn(b, w, h, tone.dull), (b, w, h) => drawn(b, w, h, tone.lit)],
    start: (it) => (it.rang = -99),
    step(it, w) {
      it.pose = w.time - it.rang < 0.5 ? 1 : 0
      // Out of her hands and lying still: she has set it down.
      if (w.carried === it) return void (it.held = true)
      if (it.under && !it.vx && !it.vy && cramped(it, w, it.x)) it.vx = rolls * wayOut(it, w)
      if (it.held && !it.vx && !it.vy) {
        it.held = false
        laid(it, w)
      }
    },
    hear: (it, w, call) => (call.voice === 'high' || isBell(call)) && sound(it, w, call),
    onLand: laid,
    light: (it) => ({ x: it.x, y: it.y - 9, radius: 34 }),
    ...options,
  })
  // The crate under it is not taken first. On the floor beside a stump E is for the stump.
  Object.assign(one.kind, { sound, first: (it) => (it.under?.what ? 12 : -8) })
  const { paint } = one.kind
  one.kind.paint = (it, b, w, t) => {
    paint(it, b, w, t)
    emit(b.ctx, it.x, it.y - 9, 34, tone.glow, w.time - it.rang < 0.5 ? 1 : 0.45)
  }
  return { ...one, voice: 'high' }
}
