import { ink } from '../../../art/brush.js'
import { decor, still } from '../../kit/paint/decor.js'
import { brass, dial, drum, flange, green, iron, lying } from './metal.js'

// What the cellars are there for. All of it stands still and is cold.

const [wide, tall] = [84, 176]
const boiling = decor({
  w: wide,
  h: tall,
  layer: -4,
  paint(b) {
    const { d, disk } = b
    // Its flue, up to the roof.
    drum(b, 34, 0, 16, 48, iron)
    flange(b, 28, 4, 28, iron)
    flange(b, 28, 30, 28, iron)
    // A belly with a round head, held together by hoops.
    const [x, y, w] = [4, 40, 76]
    for (let v = 0; v < 22; v++) {
      const half = Math.round((w / 2) * Math.sqrt(1 - ((22 - v) / 22) ** 2 * 0.94))
      d(ink, 42 - half - 1, y + v, 2 * half + 2)
      d(iron.body, 42 - half, y + v, 2 * half)
      d(iron.light, 42 - half + 2, y + v, Math.round(half * 0.4))
      d(iron.dark, 42 + Math.round(half * 0.5), y + v, Math.round(half * 0.5))
    }
    drum(b, x, y + 22, w, 104, iron)
    for (const v of [22, 58, 100]) {
      d(ink, x - 2, y + v - 1, w + 4, 8)
      d(brass.light, x - 1, y + v, w + 2, 6)
      d(brass.rim, x - 1, y + v, w + 2, 1)
      d(brass.dark, x + 54, y + v + 1, w - 53, 5)
      for (let u = 4; u < w; u += 11) d('#ffcc87', x + u, y + v + 2, 2, 2)
    }
    // Two eyes and a mouth: gauges at nothing and the fire door.
    dial(b, 26, y + 42, 9)
    dial(b, 58, y + 42, 9)
    d(ink, 22, y + 68, 40, 26)
    d(brass.dark, 24, y + 70, 36, 22)
    d(brass.body, 24, y + 70, 36, 3)
    for (let u = 0; u < 5; u++) d(ink, 28 + u * 6, y + 76, 3, 12)
    d(brass.rim, 54, y + 80, 5, 2)
    // Its feet, and soot under the door.
    for (const u of [8, 64]) {
      d(ink, u - 1, tall - 10, 14, 10)
      d(iron.dark, u, tall - 10, 12, 9)
      d(iron.light, u, tall - 10, 12, 1)
    }
    d(ink, 20, tall - 12, 44, 3)
    disk('#17263f', 42, tall - 2, 16, 3)
  },
})
/** A boiler with its flue; its square is on the floor under its middle. */
export const boiler = (more = {}) => ({ kind: boiling, w: wide, h: tall, ...more })

const [across, high] = [176, 176]
const pumping = decor({
  w: across,
  h: high,
  layer: -4,
  paint(b) {
    const { d, disk } = b
    // The barrel with its rod, the rising main and the air chamber, green where the water stands in them.
    drum(b, 20, 72, 40, 104, green)
    for (const v of [70, 116, 166]) flange(b, 14, v, 52, brass, 8)
    d(ink, 36, 20, 8, 52)
    d('#9db4b8', 38, 20, 3, 52)
    lying(b, 60, 140, 36, 18, green)
    drum(b, 92, 0, 26, 176, green)
    lying(b, 118, 146, 58, 18, green)
    flange(b, 146, 143, 6, brass, 24)
    for (const v of [6, 62, 112, 152]) flange(b, 86, v, 38, brass, 8)
    // The pointed beam that nods over both of them, on its own pillar.
    d(ink, 71, 34, 10, 142)
    d(iron.body, 72, 34, 8, 142)
    d(iron.rim, 72, 34, 1, 142)
    d(iron.dark, 77, 34, 3, 142)
    d(ink, 64, 168, 24, 8)
    d(iron.light, 65, 169, 22, 2)
    d(iron.dark, 65, 171, 22, 5)
    for (let u = 0; u < 78; u++) {
      const v = Math.round(20 + u * 0.08)
      const thick = Math.round(6 + 7 * (1 - Math.abs(u - 42) / 42))
      d(ink, 34 + u, v - thick / 2 - 1, 1, thick + 2)
      d(brass.body, 34 + u, v - thick / 2, 1, thick)
      d(brass.rim, 34 + u, v - thick / 2, 1, 1)
      d(brass.dark, 34 + u, v + thick / 2 - 3, 1, 3)
    }
    for (const [u, v, r] of [
      [76, 23, 7],
      [40, 20, 4],
      [107, 26, 4],
    ]) {
      disk(ink, u, v, r + 1)
      disk(brass.rim, u, v, r)
      disk(brass.dark, u, v, r - 2)
    }
    // Weeping joints.
    for (const [u, v, n] of [
      [25, 126, 14],
      [98, 122, 20],
      [66, 159, 9],
    ])
      d('#5fb7a2', u, v, 1, n)
  },
})
/** The great pump; what she can work stands before it. Its square is on the floor under its middle. */
export const pump = (more = {}) => ({ kind: pumping, w: across, h: high, ...more })

const strained = decor({
  w: 60,
  h: 72,
  layer: -4,
  paint({ d, disk }) {
    d(ink, 0, 0, 60, 72)
    d(brass.body, 1, 1, 58, 71)
    d(brass.rim, 1, 1, 58, 1)
    d(brass.light, 1, 2, 3, 70)
    d(brass.dark, 55, 2, 4, 70)
    d(ink, 7, 7, 46, 65)
    d('#0e2c4a', 8, 8, 44, 64)
    // Whatever wanted to go along.
    /** @type {[number, number, string][]} */
    const ducks = [
      [18, 62, '#ffcc87'],
      [37, 65, '#ffcc87'],
      [28, 50, '#ed965b'],
      [43, 46, '#ffcc87'],
      [14, 41, '#cfeadb'],
    ]
    for (const [x, y, c] of ducks) {
      disk(ink, x, y, 6, 5)
      disk(c, x, y, 5, 4)
      disk(ink, x + 4, y - 5, 4)
      disk(c, x + 4, y - 5, 3)
      d(ink, x + 5, y - 6)
      d('#a45658', x + 7, y - 5, 3, 2)
    }
    for (let x = 14; x < 52; x += 11) {
      d(ink, x - 1, 8, 4, 64)
      d('#587689', x, 8, 1, 64)
      d('#30465e', x + 1, 8, 1, 64)
    }
    for (const y of [22, 46]) {
      d(ink, 8, y - 1, 44, 4)
      d('#587689', 8, y, 44, 1)
    }
    for (const x of [3, 55]) for (const y of [4, 28, 52]) d('#ffcc87', x, y, 2, 2)
  },
})
/** A sieve as large as a door, full of ducks. */
export const strainer = (more = {}) => ({ kind: strained, w: 60, h: 72, ...more })

const [size, steps, spokes] = [116, 12, 6]
/** The wheel of the Long Chain, `n` twelfths of the way from one spoke to the next. */
const cogged = (n) =>
  still(size, size, ({ d, disk, line }) => {
    const c = size / 2
    const turn = ((n / steps) * 2 * Math.PI) / spokes
    for (let i = 0; i < 24; i++) {
      const a = turn + (i * Math.PI) / 12
      const [x, y] = [c + Math.cos(a) * 53, c + Math.sin(a) * 53]
      d(ink, x - 4, y - 4, 8, 8)
      d(iron.body, x - 3, y - 3, 6, 6)
    }
    for (let v = -51; v <= 51; v++) {
      const out = Math.round(Math.sqrt(51 * 51 - v * v))
      const into = Math.abs(v) < 41 ? Math.round(Math.sqrt(41 * 41 - v * v)) : 0
      for (const side of [-1, 1]) {
        const x = side < 0 ? c - out : c + into
        const wide = out - into
        d(ink, x - 1, c + v, wide + 2)
        d(iron.body, x, c + v, wide)
        if (into) d(iron.dark, side < 0 ? x + wide - 3 : x, c + v, 3)
        if (v < 10) d(iron.rim, side < 0 ? x : x + wide - 1, c + v)
      }
    }
    for (let i = 0; i < spokes; i++) {
      const a = turn + (i * 2 * Math.PI) / spokes
      const [x, y] = [Math.cos(a), Math.sin(a)]
      line(ink, c + x * 12 - 3, c + y * 12 - 3, c + x * 43 - 3, c + y * 43 - 3, 7)
      line(iron.light, c + x * 12 - 2, c + y * 12 - 2, c + x * 43 - 2, c + y * 43 - 2, 5)
      disk(brass.rim, c + x * 46, c + y * 46, 2)
    }
  })
const cogs = Array.from({ length: steps }, (_, n) => cogged(n))

const hoisting = {
  layer: -5,
  start(it) {
    it.chain = it.land.things.find((one) => one.id === `${it.land.id}/${it.of}`)
  },
  paint(it, b, w) {
    // As fast as its chain runs over it.
    const turned = w.reduced ? 0 : (-(it.chain?.s ?? 0) / 27 / (2 * Math.PI)) * spokes * steps
    cogs[((Math.floor(turned) % steps) + steps) % steps](b.ctx, it.x, it.y)
  },
}
/** The great cogged wheel behind the upper end of the chain called `of`, whose axle sits in its middle. */
export const chainWheel = (more = {}) => ({ kind: hoisting, w: size, h: size, free: true, ...more })
