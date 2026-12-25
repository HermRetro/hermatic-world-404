import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { citizen } from './oldfolk.js'

const R = Math.round
const then = (kind, more) => ({ kind: { layer: -1, ...kind }, era: 'then', ...more })
const steady = (w, u) => (w.reduced ? 0 : u)

const desk = (wide) =>
  still(wide, 20, (b) => {
    b.d(ink, 0, 0, wide, 20)
    b.d('#a65d4a', 1, 3, wide - 2, 16)
    b.d('#fff3bb', 0, 1, wide, 2)
    for (let u = 6; u < wide - 8; u += 14) {
      b.d(ink, u, 6, 10, 10)
      b.d('#d08a5c', u + 1, 7, 8, 8)
    }
  })
const [long, short] = [desk(78), desk(54)]

/** The porter behind his counter, who has a hook for every key and a key for every hook, and stamps things. */
export const porterLodge = (more) =>
  then(
    {
      paint(it, b, w) {
        const [x, y] = [R(it.x), R(it.y)]
        for (let n = 0; n < 9; n++) {
          b.d(ink, x - 32 + 8 * n, y - 48, 2, 3)
          if (n % 4 !== 2) b.d('#ffcf6d', x - 32 + 8 * n, y - 45, 2, 5)
        }
        b.d(ink, x - 36, y - 50, 74, 2)
        const u = (w.time % 3) / 3
        const stamp = u > 0.8 && !w.reduced ? 3 : 0
        citizen(b, x - 8, y - 4, { cap: 'flat', hat: '#a04a68', coat: '#4a6b7c', nod: stamp ? 1 : 0 })
        long(b.ctx, x, y)
        b.d(ink, x + 4, y - 26 + stamp, 5, 6)
        b.d('#ffcf6d', x + 5, y - 25 + stamp, 3, 3)
        b.d('#fff9df', x + 1, y - 21, 12, 1)
      },
    },
    { w: 78, h: 50, ...more },
  )

/** Three who wait for the lift with what they have come for. Every few seconds one of them looks at the wheel. */
export const queue = (more) =>
  then(
    {
      paint(it, b, w) {
        const [x, y] = [R(it.x), R(it.y)]
        const turn = Math.floor(w.time / 2.6) % 4
        const who = [
          { cap: 'bonnet', hat: '#eef6e6', coat: '#9f514b', holds: 'jar' },
          { cap: 'brim', hat: '#54303f', coat: '#56685a', holds: 'case' },
          { cap: 'flat', hat: '#b3802f', coat: '#6b5a8a', holds: 'jar' },
        ]
        for (const [n, one] of who.entries())
          citizen(b, x - 20 + 20 * n, y, { ...one, dir: -1, nod: steady(w, turn === n ? 2 : 0) })
      },
    },
    { w: 60, h: 34, ...more },
  )

const small = still(66, 36, (b) => {
  b.d(ink, 0, 0, 66, 36)
  b.d('#7b4442', 1, 1, 64, 34)
  for (let c = 0; c < 8; c++)
    for (let r = 0; r < 4; r++) {
      b.d(ink, 1 + 8 * c, 2 + 8 * r, 8, 8)
      b.d('#d08a5c', 2 + 8 * c, 3 + 8 * r, 6, 6)
      b.d('#fff3bb', 4 + 8 * c, 5 + 8 * r, 2, 1)
    }
})
/** The cabinet before it had grown, and its clerk. He opens one, looks at what is in there, and closes it. */
export const clerk = (more) =>
  then(
    {
      paint(it, b, w) {
        const [x, y] = [R(it.x), R(it.y)]
        small(b.ctx, x, y)
        const u = w.reduced ? 4 : w.time % 9
        const out = u > 2 && u < 6.5
        if (out) {
          b.d(ink, x + 7, y - 20, 10, 9)
          b.d('#ffcc87', x + 8, y - 19, 8, 7)
          b.d(ink, x + 8, y - 19, 8, 2)
        }
        const looks = u > 3 && u < 5.8
        citizen(b, x + 24, y, { dir: -1, cap: 'none', coat: '#56685a', nod: looks ? 1 : 0 })
        b.d(ink, x + 17, y - 27, 7, 1)
        if (!looks) return
        // One sock, for a very small foot.
        b.d(ink, x + 11, y - 28, 5, 9)
        b.d(ink, x + 7, y - 22, 8, 4)
        b.d('#f39b9b', x + 12, y - 27, 3, 7)
        b.d('#fff9df', x + 8, y - 21, 6, 2)
      },
    },
    { w: 66, h: 36, ...more },
  )

/** Whoever has lost something comes here and is given exactly that. He has got spectacles on a string. */
export const lostCounter = (more) =>
  then(
    {
      paint(it, b, w) {
        const [x, y] = [R(it.x), R(it.y)]
        const down = steady(w, w.time % 5 > 3.4 ? 1 : 0)
        citizen(b, x + 6, y - 4, { dir: -1, cap: 'none', coat: '#a65d4a', nod: down })
        b.d(ink, x + 2, y - 31 + down, 9, 1)
        b.d('#fff3bb', x + 2, y - 30 + down, 3, 2)
        b.d('#fff3bb', x + 6, y - 30 + down, 3, 2)
        b.line('#ffcf6d', x + 11, y - 30, x + 12, y - 20, 1)
        short(b.ctx, x, y)
        b.d(ink, x - 20, y - 26, 12, 6)
        b.d('#fff9df', x - 19, y - 25, 10, 4)
      },
    },
    { w: 54, h: 38, ...more },
  )

const cot = still(36, 24, (b) => {
  for (const u of [0, 32]) {
    b.d(ink, u, u ? 6 : 0, 4, u ? 18 : 24)
    b.d('#dfe6f0', u + 1, u ? 7 : 1, 2, 16)
  }
  b.d(ink, 3, 11, 30, 8)
  b.d('#eef6e6', 4, 12, 28, 5)
  b.d('#8993ae', 14, 12, 18, 5)
  b.d(ink, 4, 7, 9, 5)
  b.d('#fff9df', 5, 8, 7, 3)
})
/** Seven beds of the usual size, all of them free. Somebody has left a cap and a folded coat on the last. */
export const infirmary = (more) =>
  then(
    {
      paint(it, b) {
        const [x, y] = [R(it.x), R(it.y)]
        for (let n = 0; n < 7; n++) cot(b.ctx, x - 114 + 38 * n, y)
        const u = x + 114
        b.d(ink, u - 2, y - 18, 16, 6)
        b.d('#4a6b7c', u - 1, y - 17, 14, 4)
        b.d('#ffcf6d', u + 5, y - 16, 2, 2)
        b.d(ink, u + 1, y - 23, 11, 5)
        b.d('#a04a68', u + 2, y - 22, 8, 3)
        b.d(ink, u + 8, y - 20, 6, 2)
      },
    },
    { w: 266, h: 26, ...more },
  )

const boot = (b, x, y, tall, tone) => {
  b.d(ink, x - 1, y, R(tall * 0.55), tall)
  b.d(ink, x - 1, y + tall - R(tall * 0.36), tall, R(tall * 0.36))
  b.d(tone, x, y + 1, R(tall * 0.55) - 2, tall - 2)
  b.d(tone, x, y + tall - R(tall * 0.36) + 1, tall - 2, R(tall * 0.36) - 2)
}
/** Thirty pairs on their hooks, two and two. One very large one stands under them, and there is no other. */
export const bootHooks = (more) =>
  then(
    {
      paint(it, b) {
        const [x, y] = [R(it.x), R(it.y)]
        for (let r = 0; r < 2; r++) {
          b.d(ink, x - 82, y - 68 + 18 * r, 164, 3)
          b.d('#d08a5c', x - 82, y - 67 + 18 * r, 164, 1)
          for (let n = 0; n < 15; n++)
            for (const k of [0, 1])
              boot(b, x - 79 + 11 * n + 4 * k, y - 63 + 18 * r + k, 8, n % 3 ? '#a65d4a' : '#c9b3a8')
        }
        boot(b, x + 26, y - 30, 30, '#d08a5c')
        for (const v of [6, 11, 16]) b.d('#fff3bb', x + 30, y - 30 + v, 8, 1)
      },
    },
    { w: 164, h: 66, ...more },
  )

/** Mushrooms in tidy boxes, every one with its number, and somebody with a hat that is only a hat. */
export const farm = (more) =>
  then(
    {
      paint(it, b, w) {
        const [x, y] = [R(it.x), R(it.y)]
        const at = w.reduced ? 0 : R(26 * Math.sin(w.time * 0.25))
        citizen(b, x + at, y, {
          dir: Math.cos(w.time * 0.25) > 0 ? 1 : -1,
          cap: 'brim',
          hat: '#c57351',
          coat: '#56685a',
          step: w.reduced ? null : w.time * 3,
        })
        for (let n = 0; n < 4; n++) {
          const u = x - 48 + 25 * n
          b.d(ink, u, y - 10, 22, 10)
          b.d('#d08a5c', u + 1, y - 9, 20, 8)
          b.d('#7b4442', u + 1, y - 5, 20, 1)
          for (const k of [3, 9, 15]) {
            b.d(ink, u + k, y - 15, 6, 4)
            b.d('#fff9df', u + k + 1, y - 14, 4, 2)
            b.d('#fff9df', u + k + 2, y - 12, 2, 2)
          }
        }
      },
    },
    { w: 104, h: 34, ...more },
  )

/** The head end of a bed that somebody has made. The pillow has a hollow in it, and the hollow is still warm. */
export const pillow = (more) =>
  then(
    {
      light: (it) => ({ x: it.x, y: it.y - 8, radius: 46, hot: false }),
      paint(it, b, w) {
        const [x, y] = [R(it.x), R(it.y)]
        for (let u = -46; u <= 46; u++) {
          const edge = 1 - (u / 47) ** 4
          const dip = 9 * Math.exp(-((u / 17) ** 2))
          const tall = R(18 * edge - dip)
          b.d(ink, x + u, y - tall - 2, 1, tall + 2)
          b.d('#8993ae', x + u, y - tall, 1, tall)
          b.d('#fff9df', x + u, y - tall, 1, Math.min(tall, 5))
          if (u % 9 === 0 && tall > 7) b.d(ink, x + u, y - 4, 1, 3)
        }
        const a = steady(w, w.time * 0.4) % 1
        for (const n of [0, 1, 2]) b.d('#fff3bb', x - 8 + 8 * n + R(2 * Math.sin(6 * (a + n / 3))), y - 13 - R(12 * ((a + n / 3) % 1)), 1, 2) // prettier-ignore
      },
    },
    { w: 94, h: 20, ...more },
  )

/** Beside the bed, side by side: slippers one could row in. */
export const slippers = (more) =>
  then(
    {
      paint(it, b) {
        const [x, y] = [R(it.x), R(it.y)]
        for (const u of [-18, 6]) {
          b.disk(ink, x + u + 4, y - 7, 13, 8)
          b.disk('#a04a68', x + u + 4, y - 7, 12, 7)
          b.d(ink, x + u - 9, y - 9, 12, 5)
          b.d('#c9b3a8', x + u - 8, y - 6, 24, 2)
          b.disk('#fff9df', x + u + 12, y - 11, 3, 3)
          b.d(ink, x + u - 9, y - 2, 27, 2)
        }
      },
    },
    { w: 60, h: 18, ...more },
  )
