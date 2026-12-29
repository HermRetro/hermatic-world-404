import { ink } from '../../../art/brush.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { cues } from './cues.js'
import { brass, iron } from '../pieces/metal.js'

// Small things that would answer if they were touched, and do. Nothing hangs on any of them.
const R = Math.round

/** Clogs that clap when somebody treads on their heels: laid over the row of the Damp Door. */
export const clap = (more = {}) =>
  toy({
    w: 60,
    h: 11,
    word: prompts.kick,
    lasts: 1.1,
    ...cues(['wood', 0], ['wood', 0.18], ['wood', 0.36], ['wood', 0.54]),
    paint({ d }, x, y, u) {
      if (!u) return
      // One pair after the other hops, and stands as it stood.
      for (let n = 0; n < 4; n++) {
        const k = u * 2.4 - n * 0.4
        if (k < 0 || k > 1) continue
        const high = R(7 * Math.sin(k * Math.PI))
        for (const [m, off] of [0, 7].entries()) {
          const v = y - 6 - (m ? high : R(high / 2))
          d(ink, x - 28 + n * 15 + off, v, 7, 5)
          d('#a8703f', x - 27 + n * 15 + off, v + 1, 5, 3)
          d('#ed965b', x - 27 + n * 15 + off, v + 1, 5, 1)
        }
      }
    },
    ...more,
  })

/** A tile that is loose. Behind it is not the wall. */
export const loose = ({
  tones: [body, light, dark] = ['#2f7f7a', '#5fb7a2', '#1f5c5f'],
  ...more
} = {}) =>
  toy({
    w: 16,
    h: 16,
    layer: -3,
    free: true,
    word: prompts.poke,
    lasts: 2.6,
    ...cues(['stone', 0], ['scrape', 1.8]),
    paint({ d, disk }, x, y, u, it) {
      const off = u ? R(11 * Math.min(1, u * 5, (1 - u) * 5)) : 0
      // A lip of grout ties the loose tile into the course behind it.
      d(ink,x-10,y-18,20,20)
      d(dark,x-9,y-17,18,18)
      d(ink, x - 8, y - 16, 16, 16)
      if (off) {
        // Somebody small lives there and was just reading.
        disk('#ffcc87', x, y - 7, 4)
        d(ink, x + (it.times % 2 ? 0 : -2), y - 9, 2, 4)
      }
      d(body, x - 7 + off, y - 15, 14, 14)
      d(light, x - 7 + off, y - 15, 14, 2)
      d(dark, x - 7 + off, y - 3, 14, 2)
      d(light, x - 2 + off, y - 10, 4, 4)
    },
    ...more,
  })

/** The coat nobody has fetched. It has kept its manners as well as its shape. */
export const manners = (more = {}) =>
  toy({
    w: 30,
    h: 60,
    word: prompts.shake,
    lasts: 1.6,
    does: (it, w) => void w.noise('cloth', it.x, it.y - 34),
    paint({ d, line }, x, y, u, it) {
      if (!u) return
      const side = it.times % 2 ? -1 : 1
      const up = Math.min(1, u * 5, (1 - u) * 5)
      const bob = R(3 * Math.sin(u * Math.PI * 6) * up)
      const [ex, ey] = [x + side * R(9 + 9 * up), y - 30 - R(6 * up) + bob]
      line(ink, x + side * 8, y - 44, ex, ey, 8)
      line('#3a3560', x + side * 8, y - 44, ex, ey, 6)
      d(ink, ex - 3, ey - 3, 8, 7)
      d('#e6eee6', ex - 2, ey - 2, 6, 5)
    },
    ...more,
  })

/** Dust and a wheeze out of a cushion that has not been sat on for a long time. */
export const wheeze = ({ noise = 'sigh', tone = '#c9b7a2', ...more } = {}) =>
  toy({
    w: 26,
    h: 24,
    word: prompts.press,
    lasts: 1.2,
    does: (it, w) => void w.noise(noise, it.x, it.y - 18),
    paint({ d }, x, y, u) {
      if (!u) return
      for (let n = 0; n < 7; n++) {
        const a = n * 0.9 + 0.3
        d(tone, x + R(Math.cos(a) * (6 + 20 * u)), y - 18 - R(Math.abs(Math.sin(a)) * 22 * u), u < 0.6 ? 2 : 1, u < 0.6 ? 2 : 1) // prettier-ignore
      }
    },
    ...more,
  })

/** One of the umbrellas opens, a little too gladly, and one sees the lamp through it. */
export const gladly = (more = {}) =>
  toy({
    w: 30,
    h: 50,
    word: prompts.open,
    lasts: 2.2,
    ...cues(['flap', 0, 50], ['snap', 1.6, 50]),
    paint({ d }, x, y, u) {
      if (!u) return
      const open = Math.min(1, u * 7, (1 - u) * 7)
      const half = R(4 + 25 * open)
      const top = y - 72
      d(ink, x, top, 2, 34)
      for (let v = 0; v < 15; v++) {
        const wide = R(half * Math.sqrt(1 - (1 - v / 15) ** 2))
        d(ink, x - wide - 1, top + v, 2 * wide + 3)
        d(v < 3 ? '#79b8a8' : '#2f6f70', x - wide, top + v, 2 * wide + 1)
      }
      if (open < 1) return
      // Moths have dined here.
      for (const [a, b, r] of [[-15, 9, 3], [2, 4, 2], [9, 10, 4], [18, 11, 2]]) d('#152434', x + a, top + b, r, r) // prettier-ignore
    },
    ...more,
  })

/** A row of hanging things that ring from left to right. `long` in pixels, `up` where they hang. */
export const ringing = ({ long, up, count = 5, name = 'plugs', ...more }) =>
  toy({
    w: long,
    h: up + 6,
    word: prompts.touch,
    lasts: 1.3,
    free: true,
    lives(it, w) {
      if (it.left === undefined || it.left >= count || w.time - it.at < it.left * 0.16) return
      w.play(it, it.back ? count - 1 - it.left : it.left, { name, up, over: up })
      it.left++
    },
    does(it) {
      it.left = 0
      // Next time from the other side.
      it.back = !it.back
    },
    paint({ d }, x, y, u, it) {
      if (!u) return
      const n = it.back ? 1 - u : u
      for (const k of [0, 3, 6]) d('#ffcc87', R(x - long / 2 + n * long), y - up - k, 1, 2)
    },
    ...more,
  })

/** A speaking tube. Whatever is said into it comes out somewhere else, and somewhere else answers. */
export const speaking = (more = {}) =>
  toy({
    w: 16,
    h: 40,
    layer: -3,
    word: prompts.blow,
    lasts: 3,
    does(it, w) {
      w.noise('whoosh', it.x, it.y - 34, { soft: true })
      it.asked = true
    },
    // Each time somebody else is at the other end.
    lives(it, w) {
      if (!it.asked || w.time - it.at < 1.4) return
      it.asked = false
      w.noise(['muffled', 'gurgle', 'knock', 'croak'][(it.times - 1) % 4], it.x, it.y - 34)
    },
    paint({ d, disk }, x, y, u) {
      d(ink, x - 2, y - 74, 6, 36)
      d(brass.body, x - 1, y - 74, 4, 36)
      d(brass.light, x - 1, y - 74, 1, 36)
      // The lid jumps when the answer comes.
      disk(ink, x - 2, y - 36, 7)
      disk(brass.light, x - 2, y - 36, 5)
      disk('#152434', x - 2, y - 36, 3)
      const open = u && (u < 0.25 || (u > 0.45 && u < 0.75))
      if (open) d(brass.rim, x - 9, y - 45, 13, 2)
      else disk(brass.rim, x - 2, y - 36, 3)
      if (u > 0.45 && u < 0.75) for (const n of [0, 1, 2]) d('#cfeadb', x - 13 - n * 4 - R((u - 0.45) * 12), y - 38 + n * 2, 2, 1) // prettier-ignore
    },
    ...more,
  })

/** One suitcase holds a whole seaside. `over`: laid over the trolley, from its foot. */
export const seaside = (more = {}) =>
  toy({
    w: 50,
    h: 44,
    word: prompts.open,
    lasts: 2.4,
    ...cues(['latch', 0, 34], ['lapping', 0.3, 34], ['gull', 0.9, 40]),
    paint({ d }, x, y, u) {
      if (!u) return
      const open = R(11 * Math.min(1, u * 6, (1 - u) * 6))
      const top = y - 40
      d(ink, x - 16, top - open, 32, open + 1)
      d('#2f6167', x - 15, top - open + 1, 30, open)
      if (open < 8) return
      d('#7fd0cf', x - 13, top - 3, 26, 3)
      for (let n = 0; n < 5; n++)
        d('#ffffff', x - 12 + n * 6 + R(2 * Math.sin(u * 20 + n)), top - 4, 3, 1)
      d('#fff3bb', x + 5, top - 9, 4, 4)
      const g = x - 14 + R(u * 30)
      for (const s of [-1, 1])
        d('#ffffff', g + s * 2 - (s < 0 ? 1 : 0), top - 14 - (R(u * 14) % 2), 2, 1)
      d('#ffffff', g, top - 13)
    },
    ...more,
  })

/** A leg out of the shop window. It still knows one step. */
export const leg = (more = {}) =>
  toy({
    w: 16,
    h: 32,
    word: prompts.tap,
    lasts: 1.2,
    ...cues(['wood', 0], ['wood', 0.25], ['wood', 0.4]),
    paint({ d }, x, y, u) {
      const lift = u ? R(5 * Math.abs(Math.sin(u * Math.PI * 3)) * (1 - u)) : 0
      d(ink, x - 5, y - 32 - lift, 11, 26)
      d('#d9a27c', x - 4, y - 31 - lift, 9, 25)
      d('#f2c9a4', x - 4, y - 31 - lift, 3, 25)
      d('#a45658', x - 4, y - 15 - lift, 9, 8)
      d('#fff3bb', x - 4, y - 16 - lift, 9, 2)
      d(ink, x - 5, y - 8 - lift, 17, 7)
      d('#25213f', x - 4, y - 7 - lift, 15, 5)
      d('#6b5a90', x + 3, y - 7 - lift, 6, 1)
      d(ink, x - 5, y - 2 - lift, 4, 2)
      d(ink, x - 3, y - 32 - lift, 7, 2)
      d(iron.light, x - 1, y - 34 - lift, 3, 3)
    },
    ...more,
  })
