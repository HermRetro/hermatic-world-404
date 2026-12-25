import { ink } from '../../../art/brush.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { brass, iron } from '../pieces/metal.js'
import { cues } from './cues.js'

// Small things of those who live down here, or lived here for one Sunday afternoon.
const R = Math.round

/** A cuckoo clock. The one who lives in it has been under water, and says so. */
export const cuckoo = (more = {}) =>
  toy({
    w: 26,
    h: 34,
    layer: -3,
    free: true,
    word: prompts.wind,
    lasts: 2.6,
    ...cues(['ratchet', 0], ['spring', 0.7], ['bubble', 0.9], ['bubble', 1.4], ['latch', 2]),
    paint({ d, line, disk }, x, y, u, it, t) {
      line(ink, x - 15, y - 25, x, y - 36, 4)
      line(ink, x + 15, y - 25, x, y - 36, 4)
      d(ink, x - 12, y - 28, 24, 26)
      d('#6d3945', x - 11, y - 27, 22, 24)
      d('#9f514b', x - 11, y - 27, 22, 2)
      disk('#fff3bb', x, y - 11, 6)
      line(ink, x, y - 11, x + 3, y - 14)
      line(ink, x, y - 11, x, y - 8)
      const swing = R(3 * Math.sin(t * 3))
      line(iron.rim, x, y - 2, x + swing, y + 10)
      disk(brass.rim, x + swing, y + 11, 2)
      d(ink, x - 4, y - 26, 8, 8)
      if (u > 0.25 && u < 0.78) {
        const out = u < 0.35 ? 2 : 6
        d('#c98446', x - 1 + out, y - 24, 5, 5)
        d('#ffcc87', x + 4 + out, y - 22, 3, 2)
        d(ink, x + 2 + out, y - 24, 1, 1)
        for (const n of [0, 1])
          d('#cfeadb', x + 10 + out + n * 3, y - 24 - R(((u * 6 + n * 0.5) % 1) * 12), 2, 2)
      } else d('#9f514b', x - 3, y - 25, 6, 6)
    },
    ...more,
  })

/** A wireless that gets one station: the bottom of the lake. */
export const wireless = (more = {}) =>
  toy({
    w: 26,
    h: 18,
    free: true,
    word: prompts.turn,
    lasts: 3.4,
    ...cues(['switch', 0], ['screen', 0.2], ['whale', 0.8], ['switch', 3.2]),
    paint({ d, disk }, x, y, u, it, t) {
      d(ink, x - 13, y - 18, 26, 18)
      d('#6d3945', x - 12, y - 17, 24, 16)
      d('#9f514b', x - 12, y - 17, 24, 2)
      disk('#2b1d33', x - 5, y - 8, 5)
      for (const v of [-10, -8, -6]) d('#9f514b', x - 9, y + v, 8)
      d(u ? '#ffcc87' : '#54303f', x + 2, y - 13, 9, 4)
      d(ink, x + 3 + (u ? R(3 + 3 * Math.sin(t * 2)) : 0), y - 13, 1, 4)
      disk('#ed965b', x + 6, y - 5, 2)
      if (u)
        for (const n of [0, 1])
          d('#cfeadb', x - 5 - n * 5, y - 21 - n * 3 - R(((t + n * 0.4) % 1) * 3), 4 + n * 2, 1)
    },
    ...more,
  })

/** A shell in the row by the door. It says what all of them say, and then something of its own. */
export const shell = (more = {}) =>
  toy({
    w: 22,
    h: 14,
    word: prompts.listen,
    lasts: 3,
    ...cues(['lapping', 0], ['lapping', 1.1], ['hiccup', 2.4]),
    paint({ d }, x, y, u) {
      if (!u) return
      for (let n = 0; n < 3; n++) {
        const k = (u * 2.4 + n / 3) % 1
        d(k > 0.7 ? '#4f8499' : '#cfeadb', x - 3 - n, y - 12 - R(k * 20), 6 + 2 * n, 1)
      }
    },
    ...more,
  })

/** A kettle on a hook. It is always about to. */
export const kettle = (more = {}) =>
  toy({
    w: 18,
    h: 16,
    word: prompts.lift,
    lasts: 2.4,
    ...cues(['clank', 0], ['steam', 0.4], ['whistle', 0.9]),
    paint({ d, line }, x, y, u, it, t) {
      const lid = u > 0.3 && u < 0.9 ? 2 + (R(t * 12) % 2) : 0
      d(ink, x - 8, y - 11, 16, 11)
      d(brass.light, x - 7, y - 10, 14, 9)
      d(brass.rim, x - 7, y - 10, 3, 9)
      d(ink, x - 5, y - 13 - lid, 10, 3)
      d(brass.rim, x - 4, y - 12 - lid, 8, 1)
      line(ink, x + 7, y - 6, x + 11, y - 10, 3)
      for (const s of [-7, 6]) d(ink, x + s, y - 18, 2, 8)
      d(ink, x - 7, y - 19, 15, 2)
      if (u > 0.2) for (let n = 0; n < 4; n++) d('#e6eee6', x + 12 + n * 2, y - 12 - R(((u * 3 + n * 0.25) % 1) * 18), 2, 2) // prettier-ignore
    },
    ...more,
  })

/** An oilcan with a long nose. One drop, on the spot where there are forty years of them. */
export const oilcan = (more = {}) =>
  toy({
    w: 20,
    h: 14,
    word: prompts.press,
    lasts: 1.2,
    ...cues(['tick', 0], ['tick', 0.12], ['plip', 0.7]),
    paint({ d, line }, x, y, u) {
      const push = u && u < 0.3 ? 1 : 0
      d(ink, x - 9, y - 7 + push, 12, 7 - push)
      d('#2f6f70', x - 8, y - 6 + push, 10, 5 - push)
      d('#79b8a8', x - 8, y - 6 + push, 10, 1)
      d(ink, x - 6, y - 10 + push, 6, 4)
      line(ink, x, y - 8, x + 11, y - 13, 2)
      d('#2b1d33', x + 8, y - 1, 9, 1)
      if (u > 0.2 && u < 0.7) d('#ffcc87', x + 12, y - 12 + R(((u - 0.2) * 2) ** 2 * 11), 2, 2)
    },
    ...more,
  })

/** Coins somebody has counted out on the rim of the Well, and never dared. One goes in at a time. */
export const wish = ({ far = 60, fall = 40, ...more } = {}) =>
  toy({
    w: 16,
    h: 8,
    word: prompts.throw,
    lasts: 2.6,
    ...cues(['coin', 0], ['plop', 0.9], ['sigh', 1.9]),
    paint({ d }, x, y, u, it, t) {
      d(ink, x - 7, y - 3, 14, 3)
      for (const [k, tone] of ['#ffcc87', '#ed965b', '#ffcc87'].entries()) d(tone, x - 6 + k * 4, y - 2 - (k % 2), 4, 1) // prettier-ignore
      if (u && u < 0.36) {
        const k = u / 0.36
        d(
          R(t * 16) % 2 ? '#fff3bb' : '#ed965b',
          x + R(far * k),
          y - 6 - R(60 * k * (1 - k) * 2) + R(fall * k * k),
          3,
          2,
        )
      } else if (u)
        for (const s of [-1, 1]) d('#7fd0cf', x + far + s * R((u - 0.36) * 30), y + fall - 2, 4, 1)
    },
    ...more,
  })

/** A piece of rope with a knot for each fathom. Pulled, something at its other end pulls back. */
export const tugged = ({ tall = 60, ...more } = {}) =>
  toy({
    w: 10,
    h: tall,
    free: true,
    layer: -2,
    word: prompts.tug,
    lasts: 2,
    ...cues(['rope', 0], ['rope', 0.8], ['rope', 1]),
    paint({ d }, x, y, u) {
      const pull = u < 0.3 ? 4 * Math.sin((u / 0.3) * Math.PI) : u > 0.4 && u < 0.75 ? -7 * Math.abs(Math.sin(((u - 0.4) / 0.35) * Math.PI * 2)) : 0 // prettier-ignore
      for (let v = 0; v < tall + (u ? pull : 0); v += 2)
        d(v % 4 ? '#a8794a' : '#6d4a3a', x, y - tall + v, 2, 2)
      for (let v = 12; v < tall; v += 14)
        d('#c98446', x - 1, R(y - tall + v + (u ? pull * (v / tall) : 0)), 4, 3)
    },
    ...more,
  })

/** Barnacles. All of them are out until somebody comes too near. */
export const barnacles = (more = {}) =>
  toy({
    w: 34,
    h: 20,
    layer: -3,
    free: true,
    lasts: 4,
    busy: 0.2,
    does: (it, w) => void w.noise('clack', it.x, it.y),
    paint({ d, disk }, x, y, u, it, t) {
      const out = u ? Math.max(0, (u - 0.55) * 2.2) : 1
      for (const [n, [a, b, r]] of [[-12, -5, 4], [-3, -9, 5], [7, -5, 4], [13, -12, 3], [2, -17, 3]].entries()) {
        disk(ink, x + a, y + b, r + 1)
        disk('#8fa3b0', x + a, y + b, r)
        d('#c7d6d8', x + a - r + 1, y + b - 1, 1, 3)
        d(ink, x + a - 1, y + b - 1, 3, 2)
        if (out > n * 0.18) for (const s of [-1, 0, 1]) d('#e8a9a0', x + a + s * 2 + R(Math.sin(t * 2 + n)), y + b - r - 3, 1, 3) // prettier-ignore
      } // prettier-ignore
    },
    ...more,
  })

/** A starfish on the wall. Touched, it moves by one arm, which is a great deal. */
export const starfish = (more = {}) =>
  toy({
    w: 20,
    h: 20,
    layer: -3,
    free: true,
    lasts: 1.6,
    does: (it, w) => void w.noise('suck', it.x, it.y),
    paint({ d }, x, y, u, it) {
      const turn = ((it.times - (u ? 1 - u : 0)) * 2 * Math.PI) / 5
      for (let n = 0; n < 5; n++) {
        const a = turn + (n * 2 * Math.PI) / 5 - Math.PI / 2
        for (let r = 0; r < 9; r++) {
          const wide = r < 4 ? 4 : r < 7 ? 3 : 2
          d('#c4545c', x + R(Math.cos(a) * r) - 1, y - 10 + R(Math.sin(a) * r) - 1, wide, wide)
        }
        d('#ffcc87', x + R(Math.cos(a) * 5), y - 10 + R(Math.sin(a) * 5))
      }
      d(ink, x - 2, y - 11, 1, 2)
      d(ink, x + 1, y - 11, 1, 2)
    },
    ...more,
  })

/** The music somebody left on its stand. A page turns, and the one after it as well. */
export const music = (more = {}) =>
  toy({
    w: 26,
    h: 38,
    word: prompts.turn,
    lasts: 1.4,
    ...cues(['paper', 0], ['paper', 0.6]),
    paint({ d, line }, x, y, u, it) {
      line(ink, x, y - 12, x - 8, y - 1, 2)
      line(ink, x, y - 12, x + 8, y - 1, 2)
      d(ink, x - 1, y - 28, 3, 20)
      d(brass.rim, x, y - 28, 1, 18)
      d(ink, x - 14, y - 40, 28, 15)
      for (const s of [-13, 1]) {
        d('#fff3bb', x + s, y - 39, 12, 12)
        for (let v = 0; v < 3; v++) {
          d('#a8794a', x + s + 1, y - 37 + v * 4, 10)
          for (let n = 0; n < 3; n++)
            d(ink, x + s + 2 + n * 3, y - 38 + v * 4 + ((it.times + n * 2 + v) % 3), 1, 2)
        }
      }
      if (!u) return
      const k = Math.cos(((u * 2) % 1) * Math.PI)
      d(
        '#ffffff',
        k > 0 ? x : x + R(k * 13),
        y - 41 + R(Math.abs(k) * 2),
        Math.max(1, R(Math.abs(k) * 13)),
        13,
      )
    },
    ...more,
  })

/** Something that is only knocked at or rattled, with the painter's own picture under it: `noises` as for `cues`. */
export const answered = ({ w, h, noises, tone = '#ffcc87', up = 20, ...more }) =>
  toy({
    w,
    h,
    lasts: 0.9,
    ...cues(...noises),
    paint({ d }, x, y, u) {
      if (!u || u > 0.7) return
      for (const s of [-1, 1])
        for (const n of [0, 1, 2]) d(tone, x + s * R(6 + u * 14), y - up - 5 + n * 5, 2, 1)
    },
    ...more,
  })
