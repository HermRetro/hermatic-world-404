import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'
import { lies } from '../parts/sight.js'
import { duskLamp, glasshouse } from './dusklamp.js'
import { boards, faded, iron, lying, reed, standing } from './wood.js'

// The lamps and seats of the boards over the two waters. Whoever put them up had one of everything.
const R = Math.round

/** A storm lamp that hangs from the arm of a post. The post leans by `lean` pixels, the arm goes to `side`. */
function hanging({ tall, side, lean = 0, bound = false }) {
  const [w, h] = [64, tall + 6]
  const arm = 17
  return duskLamp({
    w,
    h,
    glass: { x: side * arm + lean, y: 23 - tall },
    paint(b, wide, high, lit) {
      const x = wide / 2
      const top = high - tall
      for (let v = 0; v < tall; v++) {
        const u = x + R(lean * (v / tall) ** 1.6)
        b.d(ink, u - 3, high - v - 1, 7, 1)
        b.d(boards.dark, u - 2, high - v - 1, 5, 1)
        b.d(boards.body, u - 2, high - v - 1, 3, 1)
        b.d(boards.face, u - 2, high - v - 1, 1, 1)
      }
      b.d(ink, x - 6, high - 5, 13, 5)
      b.d(boards.body, x - 5, high - 4, 11, 3)
      b.d(boards.light, x - 5, high - 4, 11, 1)
      // Somebody has mended it with a cord of reeds.
      if (bound) for (let v = 0; v < 9; v += 2) b.d(reed[4 - (v % 4) / 2], x - 3, high - 34 + v, 7, 1)
      const [u, end] = [x + lean, x + lean + side * arm]
      b.line(ink, u, top + 19, u + side * 10, top + 5, 4)
      b.line(boards.body, u, top + 18, u + side * 10, top + 5, 2)
      lying(b, Math.min(u - 3, end - 3), top + 2, arm + 7, 3)
      b.d(iron[3], end, top + 6, 1, 6)
      const l = end - 5
      b.d(ink, l - 2, top + 11, 15, 4)
      b.d(faded[2], l - 1, top + 12, 13, 2)
      b.d(faded[4], l - 1, top + 12, 7, 1)
      glasshouse(b, l, top + 15, 11, 12, lit)
      b.d(ink, l - 2, top + 27, 15, 4)
      b.d(iron[2], l - 1, top + 28, 13, 2)
      b.d(iron[3], l - 1, top + 28, 13, 1)
    },
  })
}

// The lamp in the middle of the pier is a square house on a post as thick as a leg, and it is missing a piece.
const middle = duskLamp({
  id: 'pier-lamp',
  w: 34,
  h: 78,
  glass: { x: 0, y: -50 },
  radius: 100,
  paint(b, w, h, lit) {
    const x = w / 2
    standing(b, x - 4, h - 34, 34, 9)
    lying(b, x - 10, h - 5, 20, 4)
    for (const side of [-1, 1]) b.line(boards.dark, x + side * 4, h - 22, x + side * 11, h - 33, 2)
    lying(b, x - 13, h - 35, 26, 3)
    glasshouse(b, x - 9, h - 64, 18, 28, lit)
    b.d(ink, x, h - 64, 1, 28)
    b.d(ink, x - 9, h - 50, 18, 1)
    for (let v = 0; v < 7; v++) {
      b.d(ink, x - 4 - v * 1.7, h - 73 + v, 8 + v * 3.4, 2)
      if (v) b.d(v < 3 ? faded[4] : faded[2], x - 3 - v * 1.7, h - 73 + v, 6 + v * 3.4, 1)
    }
    b.d(ink, x - 2, h - 78, 4, 5)
    b.d(faded[4], x - 1, h - 77, 2, 3)
  },
})

// ---- seats

/** The bench of the Still Water: half a rowing boat, stood on two blocks with its open side to the pond. */
const boatBench = decor({
  w: 62,
  h: 34,
  paint(b, w, h) {
    const green = { deep: ink, dark: reed[0], body: reed[1], face: reed[2], light: reed[4] }
    for (const x of [10, w - 18]) standing(b, x, h - 10, 10, 8)
    // The back is her side planks, and they still curve up to the bow.
    for (let n = 0; n < 4; n++) {
      const y = h - 14 - n * 5
      for (let u = 0; u < w - 6 - n; u++) {
        const lift = R((u / w) ** 3 * 7)
        b.d(ink, 3 + u, y - lift - 1, 1, 7)
        b.d(n % 2 ? green.body : green.face, 3 + u, y - lift, 1, 4)
        b.d(green.light, 3 + u, y - lift, 1, u % 13 < 9 ? 1 : 0)
      }
    }
    lying(b, 2, h - 13, w - 8, 4)
    b.d(faded[2], 12, h - 27, 14, 5)
    b.d(faded[4], 14, h - 25, 7, 1)
    b.d(boards.light, w - 9, h - 37 + 3, 3, 26)
  },
})

/** Where the stair of fog ends somebody has put a bench up for whoever gets there. It is as false as the rest. */
const falseBench = {
  layer: -2,
  start: (it) => (it.there = 0),
  step(it, w, dt) {
    const goal = lies(it.land, w, it.x) ? 1 : 0
    it.there += Math.max(-dt, Math.min(dt * 0.7, goal - it.there))
  },
  paint(it, b) {
    if (it.there < 0.03) return
    const { ctx } = b
    const before = ctx.globalAlpha
    ctx.globalAlpha = before * it.there
    const pale = { dark: '#33454f', body: '#566a6d', face: '#82948c', light: '#b3bfa9' }
    for (const u of [-18, 14]) standing(b, it.x + u, it.y - 22, 22, 4, pale)
    lying(b, it.x - 22, it.y - 22, 44, 4, pale)
    lying(b, it.x - 23, it.y - 11, 46, 4, pale)
    ctx.globalAlpha = before
  },
}

// ---- the head of the Needle

// A chair for whoever watches over bathers, much too high for that. One can see it from everywhere.
const highChair = decor({
  w: 44,
  h: 50,
  layer: -1,
  paint(b, w, h) {
    const x = w / 2
    const white = { dark: '#5a5f74', body: '#8f93a0', face: '#c9c8d2', light: '#fff3bb' }
    for (const side of [-1, 1]) {
      b.line(ink, x + side * 8, h - 24, x + side * 14, h, 5)
      b.line(white.body, x + side * 8, h - 24, x + side * 14, h, 3)
    }
    for (const v of [7, 15]) lying(b, x - 13 + v * 0.3, h - v, 26 - v * 0.6, 2, white)
    lying(b, x - 11, h - 26, 22, 3, white)
    standing(b, x - 11, h - 47, 22, 3, white)
    standing(b, x + 8, h - 36, 11, 2, white)
    lying(b, x - 11, h - 37, 22, 2, white)
    for (const v of [46, 41]) lying(b, x - 11, h - v, 15, 3, white)
  },
})
const needleLamp = duskLamp({
  id: 'needle-lamp',
  w: 20,
  h: 24,
  glass: { x: 0, y: -10 },
  radius: 84,
  layer: -1,
  // It is never put out. One steers by it.
  burns: () => true,
  paint(b, w, h, lit) {
    const x = w / 2
    b.d(iron[3], x - 6, h - 21, 1, 14)
    b.d(iron[3], x + 5, h - 21, 1, 14)
    b.d(iron[3], x - 5, h - 23, 10, 1)
    b.d(ink, x - 5, h - 20, 10, 4)
    b.d(faded[2], x - 4, h - 19, 8, 2)
    glasshouse(b, x - 5, h - 16, 10, 10, lit)
    b.d(ink, x - 7, h - 6, 14, 6)
    b.d(faded[2], x - 6, h - 5, 12, 4)
    b.d(faded[4], x - 6, h - 5, 12, 1)
  },
})

/** A thing with a glass bottom, to look into the lake with. It stands against the rail and is dry. */
const pail = decor({
  w: 24,
  h: 22,
  layer: -1,
  paint(b, w, h) {
    const x = w / 2
    for (let v = 0; v < 13; v++) {
      const half = 9 - R(v * 0.25)
      b.d(ink, x - half - 1, h - 14 + v, 2 * half + 2, 2)
      b.d(v % 6 === 2 ? iron[3] : boards.body, x - half, h - 14 + v, 2 * half, 1)
      b.d(v % 6 === 2 ? '#fff3bb' : boards.face, x - half, h - 14 + v, 6, 1)
    }
    for (const side of [-1, 1]) b.line(iron[3], x + side * 9, h - 13, x + side * 2, h - 21)
    b.d(iron[3], x - 2, h - 22, 5, 1)
  },
})

export const pier = [
  at(84, 27, { kind: boatBench, w: 60, h: 34 }),
  at(159, 27, hanging({ tall: 58, side: 1, lean: 3 })),
  at(190, 27, hanging({ tall: 74, side: -1, lean: -6, bound: true })),
  at(206, 27, middle),
  at(232, 27, hanging({ tall: 62, side: 1, lean: -3, bound: true })),
  at(193, 27, { kind: pail, w: 20, h: 16 }),
  at(177, 13, { kind: highChair, w: 28, h: 48 }),
  at(178, 13, { ...needleLamp, dx: 5 }),
  at(191, 9, { kind: falseBench, w: 46, h: 24, twin: false, free: true }),
]
