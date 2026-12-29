import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'

// Small things that answer and mean nothing by it. Each is drawn here once and may stand in several rooms.
const R = Math.round
const wave = (u, times = 1) => Math.sin(u * times * Math.PI)
const drops = (w, x, y, colors, more = {}) =>
  w.puff({ x, y, vy: -46, spread: 34, gravity: 190, count: 7, life: 0.7, colors, ...more })

/** A paper windmill on a stick. The wind turns it a little, a finger a lot. */
export const windmill = (tones = ['#e17c50', '#ead9b4']) =>
  toy({
    w: 16,
    h: 32,
    lasts: 2.6,
    busy: 0.2,
    does: (it, w) => void w.noise('paper', it.x, it.y - 26, { soft: true }),
    lives(it, w, dt) {
      const fast = Math.max(0, 1 - (w.time - it.at) / it.lasts)
      it.turn = (it.turn ?? 0) + (w.reduced ? 0 : dt * (0.6 + 17 * fast * fast))
    },
    paint(b, x, y, u, it) {
      b.d(ink, x - 1, y - 26, 3, 26)
      b.d('#c57351', x, y - 25, 1, 25)
      for (let n = 0; n < 4; n++) {
        const a = (it.turn ?? 0) + (n * Math.PI) / 2
        const [c, s] = [Math.cos(a), Math.sin(a)]
        for (let r = 2; r < 10; r++) {
          const [X, Y] = [x + c * r, y - 26 + s * r]
          b.d(ink, X - 1, Y - 1, 3, 3)
          b.d(tones[n % 2], X - s * (r * 0.25), Y + c * (r * 0.25), 2, 2)
        }
      }
      b.d('#ffcc87', x - 1, y - 27, 3, 3)
    },
  })

const pail = still(24, 20, (b, w, h) => {
  for (let v = 0; v < 15; v++) {
    const half = R(9 - v * 0.2)
    b.d(ink, 12 - half - 1, 5 + v, 2 * half + 2, 1)
    b.d(v === 4 || v === 11 ? '#8794b8' : '#c57351', 12 - half, 5 + v, 2 * half, 1)
    b.d('#ed965b', 12 - half, 5 + v, 3, 1)
  }
  b.d(ink, 2, 4, 20, 2)
  b.d('#1b2344', 4, 4, 16, 1)
})
/** Somebody lives in this pail, and comes up as far as his eyes. */
export const crabPail = () =>
  toy({
    w: 24,
    h: 24,
    word: prompts.look,
    lasts: 2.4,
    does: (it, w) => void w.noise('crab', it.x, it.y - 10),
    paint(b, x, y, u, it, t) {
      const up = R(9 * Math.min(1, wave(u) * 2))
      if (up > 0) {
        for (const side of [-1, 1]) {
          b.d(ink, x + side * 4 - 2, y - 16 - up, 4, up + 3)
          b.d('#b5533f', x + side * 4 - 1, y - 15 - up, 2, up + 2)
          b.d('#fff3bb', x + side * 4 - 1, y - 16 - up, 2, 2)
          b.d(ink, x + side * 4 - (side > 0 ? 0 : 1), y - 16 - up, 1, 1)
        }
        // One claw over the rim, and it waves back.
        const nod = R(Math.sin(t * 9) * 2)
        b.d(ink, x + 8 + nod, y - 20 - (up >> 1), 7, 6)
        b.d('#e17c50', x + 9 + nod, y - 19 - (up >> 1), 5, 4)
        b.d(ink, x + 11 + nod, y - 20 - (up >> 1), 1, 3)
      }
      pail(b.ctx, x, y)
    },
  })

/** Water that stands in a pail and jumps. */
export const wetPail = () =>
  toy({
    w: 24,
    h: 20,
    word: prompts.kick,
    does(it, w) {
      w.noise('clank', it.x, it.y, { soft: true })
      w.noise('plip', it.x, it.y - 10)
      drops(w, it.x, it.y - 16, ['#6fa9bd', '#b9d3cf'])
    },
    paint(b, x, y, u) {
      pail(b.ctx, x + R(wave(u, 6) * 2 * (1 - u)), y)
      b.d('#6fa9bd', x - 7, y - 15, 14, 1)
    },
  })

/** A mooring buoy that has come ashore and cannot lie down. */
export const buoy = () =>
  toy({
    w: 24,
    h: 32,
    word: prompts.push,
    lasts: 3,
    busy: 0.15,
    does(it, w, h) {
      it.way = h.x < it.x ? 1 : -1
      w.noise('hollow', it.x, it.y - 10)
    },
    paint(b, x, y, u, it) {
      const lean = u ? wave(u, 5) * (1 - u) * 11 * (it.way ?? 1) : 0
      for (let v = 0; v < 32; v++) {
        const half = v < 10 ? 1.5 + v * 0.35 : v < 22 ? 5 + (v - 10) * 0.45 : 10 - (v - 22) * 0.5
        const X = x + lean * (1 - v / 32)
        b.d(ink, X - half - 1, y - 32 + v, 2 * half + 2, 1)
        b.d(v < 3 || (v > 12 && v < 18) ? '#ead9b4' : '#b5533f', X - half, y - 32 + v, 2 * half, 1)
        b.d(v < 3 || (v > 12 && v < 18) ? '#fff3bb' : '#e17c50', X - half, y - 32 + v, half * 0.7, 1)
      }
    },
  })

/**
 * The end of a speaking tube with a whistle in it. Whoever blows into it is answered at its other end, `to` the name
 * of that one, and after a moment here.
 */
export const tube = (id, to) =>
  toy({
    id,
    to,
    w: 18,
    h: 40,
    reach: 7,
    word: prompts.blow,
    lasts: 1.8,
    does(it, w) {
      w.noise('puff', it.x, it.y - 34)
      it.answers = w.time + 1.5
    },
    lives(it, w) {
      if (!it.answers || w.time < it.answers) return
      it.answers = 0
      w.noise('puffin', it.x, it.y - 34, { soft: true })
      puffOut(w, it)
      const other = it.land.things.find((one) => one.name === it.to)
      if (other) puffOut(w, other)
    },
    paint(b, x, y, u) {
      b.d(ink, x - 3, y - 30, 6, 30)
      b.d('#c57351', x - 2, y - 30, 4, 30)
      b.d('#ffcc87', x - 2, y - 30, 1, 30)
      for (const v of [22, 8]) {
        b.d(ink, x - 4, y - v, 8, 4)
        b.d('#8a4a3c', x - 3, y - v + 1, 6, 2)
      }
      const wide = 7 + (u && u < 0.2 ? 1 : 0)
      b.disk(ink, x + 2, y - 33, wide + 1, 6)
      b.disk('#c57351', x + 2, y - 33, wide, 5)
      b.disk('#1b2344', x + 3, y - 33, wide - 3, 3)
      b.d('#ffcc87', x - 3, y - 36, 5, 1)
    },
  })
const puffOut = (w, it) =>
  w.puff({
    x: it.x + 5,
    y: it.y - 34,
    vx: 14,
    vy: -14,
    spread: 14,
    count: 7,
    life: 1.1,
    colors: ['#ead9b4', '#aebbd0'],
  })

/** A globe of glass with a small red house in it, where it only snows when somebody shakes it. */
export const globe = (more = {}) =>
  toy({
    w: 20,
    h: 22,
    word: prompts.shake,
    lasts: 5,
    busy: 0.12,
    does: (it, w) => void w.noise('glass', it.x, it.y - 10, { soft: true }),
    paint(b, x, y, u) {
      const X = x + (u > 0 && u < 0.1 ? R(wave(u * 10, 4) * 2) : 0)
      b.disk(ink, X, y - 13, 9)
      b.disk('#2b5b86', X, y - 13, 8)
      b.d('#dfe3da', X - 6, y - 9, 13, 3)
      b.d('#b5533f', X - 3, y - 13, 7, 5)
      b.d('#7a3344', X - 4, y - 14, 9, 2)
      b.d('#ffcc87', X - 1, y - 12, 2, 2)
      if (u)
        for (let n = 0; n < 11; n++) {
          const fall = Math.min(1, u * (0.8 + (n % 4) * 0.25) + (n % 5) * 0.06)
          const v = -19 + fall * 10
          b.d('#fff3bb', X - 6 + ((n * 5 + R(wave(u + n, 3))) % 13), y + v, 1, 1)
        }
      b.d('#b9d3cf', X - 5, y - 18, 2, 3)
      b.d(ink, X - 8, y - 6, 17, 6)
      b.d('#6d3945', X - 7, y - 5, 15, 4)
      b.d('#c57351', X - 7, y - 5, 15, 1)
    },
    ...more,
  })

/** An oilskin on its hook. Its sleeve is glad of any hand. */
export const coat = () =>
  toy({
    w: 24,
    h: 46,
    lasts: 1.8,
    does: (it, w) => void w.noise('cloak', it.x, it.y - 24),
    paint(b, x, y, u) {
      const swing = R(wave(u, 4) * 3 * (1 - u))
      b.d(ink, x - 2, y - 48, 5, 4)
      b.d('#8794b8', x - 1, y - 47, 3, 2)
      for (let v = 0; v < 32; v++) {
        const half = v < 5 ? 3 + v * 0.9 : 7 + v * 0.09
        const X = x + (swing * v) / 32
        b.d(ink, X - half - 1, y - 45 + v, 2 * half + 2, 1)
        b.d('#c57351', X - half, y - 45 + v, 2 * half, 1)
        b.d('#ed965b', X - half, y - 45 + v, 3, 1)
        if (v % 8 === 6) b.d('#ffcc87', X, y - 45 + v, 2, 2)
      }
      // The sleeve comes up, shakes, and hangs again.
      const up = u ? Math.min(1, wave(u) * 1.6) : 0
      const [X, Y] = [x + 9 + 7 * up, y - 20 - 13 * up + (up === 1 ? wave(u, 9) * 2 : 0)]
      b.line(ink, x + 6, y - 38, X, Y, 6)
      b.line('#9f514b', x + 7, y - 37, X, Y, 4)
    },
  })

/** A ship as long as a hand, hung up by its middle: it goes round once and is home again. */
export const model = (cord, more = {}) =>
  toy({
    w: 36,
    h: 30,
    reach: 22,
    lasts: 3.4,
    busy: 0.7,
    does: (it, w) => void w.noise('wires', it.x, it.y - 20, { soft: true }),
    paint(b, x, y, u) {
      const turn = Math.cos(2 * Math.PI * (u * u * (3 - 2 * u)))
      const long = Math.max(2, Math.abs(turn) * 16)
      const way = turn < 0 ? -1 : 1
      b.d('#8a5a4c', x, y - 26 - cord, 1, cord + 2)
      for (let v = 0; v < 8; v++) {
        const half = long - v * v * 0.16
        b.d(ink, x - half - 1, y - 8 + v, 2 * half + 2, 1)
        b.d(v < 2 ? '#ead9b4' : '#2f7f97', x - half, y - 8 + v, 2 * half, 1)
      }
      b.d(ink, x, y - 25, 1, 17)
      for (let v = 0; v < 13; v++) {
        const half = v * 0.75 * Math.abs(turn)
        b.d('#ead9b4', way > 0 ? x + 1 : x - half, y - 23 + v, half, 1)
        b.d('#cfa982', way > 0 ? x - half * 0.6 : x + 1, y - 21 + v, half * 0.6, 1)
      }
      b.d('#e17c50', x + (way > 0 ? 1 : -5), y - 26, 5, 2)
    },
    ...more,
  })

/** A pair of rubber boots. The left one goes first. */
export const boots = () =>
  toy({
    w: 26,
    h: 18,
    lasts: 1.6,
    does(it, w) {
      w.noise('footfall', it.x, it.y, { soft: true })
    },
    paint(b, x, y, u) {
      for (const [n, u0] of [-7, 5].entries()) {
        const hop = u ? Math.max(0, wave(Math.max(0, Math.min(1, u * 2 - n * 0.9)))) * 6 : 0
        const [X, Y] = [x + u0, y - R(hop)]
        b.d(ink, X - 4, Y - 17, 8, 17)
        b.d(ink, X - 4, Y - 6, 12, 6)
        b.d('#2f7f97', X - 3, Y - 16, 6, 14)
        b.d('#2f7f97', X - 3, Y - 5, 10, 4)
        b.d('#6fa9bd', X - 3, Y - 16, 2, 12)
        b.d('#ead9b4', X - 3, Y - 16, 6, 2)
        b.d('#11172f', X - 3, Y - 1, 10, 1)
      }
    },
  })

/** A kettledrum of a barrel. A puffin sleeps in it, and says so. */
export const barrel = () =>
  toy({
    w: 24,
    h: 30,
    word: prompts.knock,
    lasts: 2.2,
    does(it, w) {
      w.noise('wood', it.x, it.y - 14)
      w.noise('puffin', it.x, it.y - 24, { soft: true, pitch: 0.8 })
    },
    paint(b, x, y, u) {
      const lift = R(Math.min(1, wave(u) * 1.8) * 9)
      if (lift) {
        b.d(ink, x - 6, y - 26 - lift, 12, lift + 3)
        b.d('#26305a', x - 5, y - 25 - lift, 10, lift + 2)
        b.d('#ead9b4', x - 4, y - 23 - lift, 8, lift)
        for (const e of [-3, 2]) b.d(ink, x + e, y - 22 - lift, 2, 1)
        b.d('#e17c50', x - 1, y - 21 - lift, 3, 2)
      }
      for (let v = 0; v < 26; v++) {
        const half = R(9 + Math.sin((v / 26) * Math.PI) * 2.4)
        b.d(ink, x - half - 1, y - 26 + v, 2 * half + 2, 1)
        b.d(v === 5 || v === 20 ? '#8794b8' : '#9f514b', x - half, y - 26 + v, 2 * half, 1)
        if (v !== 5 && v !== 20) b.d('#c57351', x - half, y - 26 + v, R(half * 0.7), 1)
      }
      b.d(ink, x - 10, y - 28 - lift, 20, 3)
      b.d('#c57351', x - 9, y - 27 - lift, 18, 1)
    },
  })
