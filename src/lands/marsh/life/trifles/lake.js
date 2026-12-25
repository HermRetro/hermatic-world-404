import { ink } from '../../../../art/brush.js'
import { bats, duck, fish, otter } from '../../../kit/parts/creatures/index.js'
import { toy } from '../../../kit/parts/toy.js'
import { at } from '../../../kit/place.js'
import { prompts } from '../../../words.js'
import { boards, faded, iron, reed, standing, turned } from '../../furniture/wood.js'
import { sitting } from '../../parts/onlooker.js'
import { edgeOf, middleOf } from '../../parts/spot.js'

// The halt, the Long Water and what lives in it.
const R = Math.round
const S = Math.sin
const arc = (u) => S(u * Math.PI)
const calm = { reduced: false }

// ---- the halt

const signal = toy({
  id: 'signal-arm',
  w: 18,
  h: 70,
  word: prompts.pull,
  lasts: 3,
  does: (it, w) => void w.call('whistle', it.x - 60, it.y - 10, it, 90, { pitch: -3 }),
  // It goes up, something whistles far below, and it comes down again.
  paint(b, x, y, u) {
    standing(b, x - 2, y - 70, 70, 5, { body: iron[2], face: iron[3], dark: iron[1] })
    const a = 0.5 - 1.1 * Math.min(1, arc(u) * 2)
    for (let n = 0; n < 24; n++) {
      const [u0, v0] = [x + 1 + Math.cos(a) * n, y - 62 + S(a) * n]
      b.d(ink, u0 - 1, v0 - 4, 2, 9)
      b.d(n > 15 && n < 19 ? faded[5] : faded[2], u0 - 1, v0 - 3, 2, 7)
    }
    b.disk(ink, x + 1, y - 62, 4)
    b.disk(u ? '#8b9a74' : faded[4], x + 1, y - 62, 2)
    b.line(iron[3], x + 5, y - 60, x + 5, y - 14, 1)
    b.d(ink, x + 3, y - 14 + (u ? 3 : 0), 5, 5)
  },
})

const horn = toy({
  id: 'fog-horn',
  w: 26,
  h: 26,
  word: prompts.blow,
  lasts: 2.4,
  does(it, w) {
    w.play(it, 0, { name: 'horn', sound: 'organ', up: 26, range: 320 })
  },
  // Out comes the low note, and after it whoever had moved in.
  paint(b, x, y, u, it, t) {
    standing(b, x - 6, y - 16, 16, 4)
    for (let n = 0; n < 22; n++) {
      const half = 2 + R((n / 22) ** 2 * 8)
      b.d(ink, x - 11 + n, y - 19 - half, 1, 2 * half + 2)
      b.d(n > 19 ? faded[5] : faded[4], x - 11 + n, y - 18 - half, 1, 2 * half)
      b.d(faded[3], x - 11 + n, y - 18, 1, half)
    }
    if (u > 0 && u < 0.4)
      for (let n = 0; n < 3; n++) b.d('#a9cfc4', x + 16 + n * 6 + R(u * 20), y - 24 + n, 2, 11 - n)
    if (u > 0.45) {
      const s = (u - 0.45) / 0.55
      sitting(it, b, calm, t, { x: x + 12 + s * 24, y: y - 12 + s * 12 - arc(s) * 14, dir: 1 })
    }
  },
})

const rope = toy({
  id: 'long-rope',
  w: 16,
  h: 16,
  word: prompts.pull,
  lasts: 2.6,
  busy: 1,
  does: (it, w) => void w.noise('rope', it.x, it.y),
  // Something at the other end pulls back. Twice.
  lives(it, w) {
    const u = (w.time - it.at) / it.lasts
    for (const [n, when] of [0.42, 0.68].entries()) {
      if (u < when || u > 1 || it.answered === it.times * 2 + n) continue
      if ((it.answered ?? 0) > it.times * 2 + n) continue
      it.answered = it.times * 2 + n
      w.noise('rope', it.x, it.y + 20)
      w.puff({
        x: it.x + 12,
        y: it.y + 32,
        count: 5,
        spread: 14,
        vy: -18,
        life: 0.8,
        colors: ['#a9cfc4', '#dff2d2'],
      })
    }
  },
  paint(b, x, y, u) {
    const pull = u < 0.3 ? arc(u / 0.3) * 8 : (u > 0.42 && u < 0.54) || (u > 0.68 && u < 0.8) ? -6 : 0
    b.d(ink, x - 6, y - 15, 13, 15)
    b.d(iron[2], x - 5, y - 12, 11, 11)
    b.d(iron[3], x - 7, y - 14, 15, 3)
    for (const v of [9, 6, 3]) b.d(boards.light, x - 6, y - v, 13, 2)
    b.line(ink, x + 5, y - 5, x + 12, y + 2 - pull, 4)
    b.line(boards.light, x + 5, y - 5, x + 12, y + 2 - pull, 2)
    b.line(ink, x + 12, y + 2 - pull, x + 13, y + 34, 3)
    b.line(boards.light, x + 12, y + 2 - pull, x + 13, y + 34, 1)
  },
})

// ---- on the water

const buoy = toy({
  id: 'bell-buoy',
  w: 24,
  h: 34,
  dy: 36,
  free: true,
  reach: 44,
  word: prompts.push,
  lasts: 2.6,
  does: (it, w) => void w.play(it, 3, { name: 'clink', sound: 'bell', up: 26, range: 220, pitch: 4 }),
  paint(b, x, y, u, it, t) {
    const lean = u ? 7 * S(u * 15) * (1 - u) : 1.4 * S(t * 1.1)
    for (let v = 0; v < 30; v++) {
      const half = v < 10 ? 9 - (v < 3 ? 3 - v : 0) : R(6 - (v - 10) * 0.16)
      const u0 = x + R((lean * v) / 26)
      b.d(ink, u0 - half - 1, y - v, 2 * half + 2, 1)
      if (v < 10) b.d(v > 5 ? faded[3] : faded[2], u0 - half, y - v, 2 * half, 1)
      else for (const side of [-half, half - 1]) b.d(iron[3], u0 + side, y - v, 1, 1)
    }
    const top = x + R(lean * 1.1)
    b.d(ink, top - 5, y - 32, 10, 3)
    b.d(ink, top - 4 - R(lean / 2), y - 28, 8, 9)
    b.d(faded[4], top - 3 - R(lean / 2), y - 27, 6, 7)
    b.d(faded[5], top - 3 - R(lean / 2), y - 27, 2, 6)
  },
})

const glass = toy({
  id: 'pier-glass',
  w: 20,
  h: 32,
  word: prompts.look,
  lasts: 3,
  busy: 1,
  // East first, then west, then up: what it shows is a little further off than she can see by herself.
  does(it, w) {
    const [col, row] = [
      [222, 9],
      [150, 22],
      [177, 11],
      [200, 40],
    ][(it.times - 1) % 4]
    w.glance(middleOf(it.land, col), edgeOf(it.land, row), 2.2)
    w.noise('lens-ratchet', it.x, it.y - 24)
  },
  paint(b, x, y, u) {
    for (const side of [-1, 1]) b.line(ink, x, y - 18, x + side * 7, y - 1, 3)
    for (const side of [-1, 1]) b.line(boards.face, x, y - 18, x + side * 7, y - 1, 1)
    const tilt = u ? R(4 * arc(u)) : 0
    b.line(ink, x - 9, y - 19, x + 11, y - 25 - tilt, 8)
    b.line(faded[3], x - 9, y - 19, x + 11, y - 25 - tilt, 6)
    b.line(faded[4], x - 9, y - 21, x + 11, y - 27 - tilt, 1)
    b.d(ink, x + 9, y - 29 - tilt, 5, 9)
    b.d('#a9cfc4', x + 12, y - 28 - tilt, 1, 7)
  },
})

const trap = toy({
  id: 'eel-trap',
  w: 22,
  h: 14,
  word: prompts.pull,
  lasts: 3,
  busy: 1,
  does: (it, w) => void w.call('splash', it.x + 14, it.y + 32, it, 80),
  // Up comes the basket, somebody long looks out of it, and takes it down again.
  paint(b, x, y, u) {
    const up = Math.min(1, arc(u) * 1.6)
    const v = y + 34 - R(up * 38)
    standing(b, x - 6, y - 26, 26, 4)
    b.d(ink, x - 6, y - 28, 24, 4)
    b.d(boards.face, x - 5, y - 27, 22, 1)
    b.line(boards.light, x + 14, y - 25, x + 14, v - 14, 1)
    if (!u) return
    for (let n = 0; n < 16; n++) {
      const half = 5 + R(3 * S((n / 15) * Math.PI))
      b.d(ink, x + 14 - half - 1, v - 14 + n, 2 * half + 2, 1)
      b.d(n % 3 ? reed[2] : reed[4], x + 14 - half, v - 14 + n, 2 * half, 1)
    }
    const out = R(12 * Math.max(0, up - 0.6) * 2.5)
    for (let n = 0; n < out; n++)
      b.d(n % 4 ? '#3a6a70' : ink, x + 18 + n, v - 8 - R(3 * S(n * 0.45)), 2, 4)
    if (out > 4) b.d('#fff3bb', x + 17 + out, v - 9 - R(3 * S(out * 0.45)), 1, 2)
  },
})

// ---- on top of the Needle

const thistle = toy({
  id: 'needle-thistle',
  w: 14,
  h: 22,
  word: prompts.blow,
  lasts: 5,
  does(it, w) {
    w.noise('whoosh', it.x, it.y - 18, { volume: 0.4 })
    w.puff({
      x: it.x,
      y: it.y - 21,
      count: 14,
      vx: 46,
      vy: -16,
      spread: 34,
      gravity: 7,
      life: 3.4,
      colors: ['#fff3d6', '#dff2d2'],
    })
  },
  // It has new ones by the time anybody looks again.
  paint(b, x, y, u, it, t) {
    const sway = R(S(t * 0.9))
    b.line(ink, x, y, x + sway, y - 17, 3)
    b.line(reed[3], x, y, x + sway, y - 17, 1)
    for (const [v, side] of [[5, -1], [9, 1], [13, -1]]) b.line(reed[4], x, y - v, x + side * 5, y - v - 3, 1) // prettier-ignore
    b.d(ink, x + sway - 3, y - 21, 7, 5)
    b.d(faded[1], x + sway - 2, y - 20, 5, 3)
    const full = u ? Math.max(0, u - 0.4) / 0.6 : 1
    for (let n = 0; n < R(full * 9); n++) {
      const a = Math.PI + (n / 8) * Math.PI
      b.line('#dff2d2', x + sway, y - 21, x + sway + Math.cos(a) * 6, y - 21 + S(a) * 6, 1)
    }
  },
})

const cairn = toy({
  id: 'needle-cairn',
  w: 18,
  h: 24,
  word: prompts.tap,
  lasts: 1.8,
  does: (it, w) => void w.noise('stack', it.x, it.y - 20),
  // The topmost hops once and comes down the other way round.
  paint(b, x, y, u, it) {
    for (const [n, half] of [9, 7, 5].entries()) {
      b.d(ink, x - half - 1, y - 7 - n * 6, 2 * half + 2, 7)
      b.d(['#3d4f50', '#5d6f5f', '#74808a'][n], x - half, y - 6 - n * 6, 2 * half, 5)
      b.d('#8b9a74', x - half, y - 6 - n * 6, half, 1)
    }
    const up = R(11 * arc(u))
    const way = (it.times + (u && u < 0.5 ? 1 : 0)) % 2 ? 1 : -1
    b.d(ink, x - 4, y - 24 - up, 9, 6)
    b.d('#a3aaa8', x - 3, y - 23 - up, 7, 4)
    b.d(ink, x + way * 2, y - 22 - up, 1, 2)
  },
})

// ---- at the bottom

const clam = toy({
  id: 'sleepy-clam',
  w: 30,
  h: 14,
  word: prompts.knock,
  lasts: 3.2,
  does(it, w) {
    w.noise('creak', it.x, it.y)
    w.puff({
      x: it.x,
      y: it.y - 12,
      count: 5,
      vy: -30,
      spread: 16,
      life: 1.4,
      colors: ['#a9cfc4', '#66a6a2'],
    })
  },
  // Something round lies in it, and opens one eye.
  paint(b, x, y, u) {
    const open = R(10 * Math.min(1, arc(u) * 1.6))
    const shell = ['#4a3350', '#7d5a80', '#a87a8a']
    if (open > 2) {
      b.d(ink, x - 12, y - 6 - open, 24, open + 2)
      b.d('#41234b', x - 11, y - 5 - open, 22, open)
      b.disk('#dff2d2', x, y - 9, 4)
      b.d('#fff9e0', x - 2, y - 11, 2, 2)
      if (u > 0.35 && u < 0.75) b.d(ink, x, y - 10, 2, 3)
    }
    turned(b, x, y - 6, [14, 14, 13, 11, 8], ['#4a3350', '#7d5a80', '#a87a8a'])
    for (let n = 0; n < 6; n++) {
      const half = 14 - R(((5 - n) / 5) ** 2 * 9)
      b.d(ink, x - half - 1, y - 12 - open + n, 2 * half + 2, 1)
      b.d(n % 2 ? shell[1] : shell[2], x - half, y - 12 - open + n, 2 * half, 1)
    }
  },
})

/** A crab under a tea bowl. It walks about with it, stops when somebody comes, and lifts it when asked. */
const crab = {
  layer: 1,
  reach: 12,
  start: (it) => Object.assign(it, { asked: -99, way: 1, gait: 0, home: it.x }),
  prompt: (it, w) => (w.time - it.asked < 2.4 ? null : prompts.knock),
  use(it, w) {
    it.asked = w.time
    w.noise('glass', it.x, it.y - 8)
    return 'operate'
  },
  step(it, w, dt) {
    const near = Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 46
    if (near || w.time - it.asked < 3 || w.time % 9 > 5.4) return void (it.goes = false)
    it.goes = true
    it.x += it.way * 13 * dt
    it.gait += 13 * dt
    if (Math.abs(it.x - it.home) > it.range) it.way = -Math.sign(it.x - it.home)
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const age = w.time - it.asked
    const up = age < 2.4 ? R(8 * Math.min(1, Math.sin((age / 2.4) * Math.PI) * 1.8)) : 0
    const step = it.goes ? Math.floor(it.gait / 3) % 2 : 0
    for (const [n, u] of [-9, -5, 5, 9].entries()) {
      b.d(ink, x + u - 1, y - 4, 3, 4 - ((n + step) % 2))
      b.d(faded[2], x + u, y - 4, 1, 3 - ((n + step) % 2))
    }
    b.d(ink, x - 9, y - 5 - up, 19, 3 + up)
    if (up > 3) {
      b.d(faded[2], x - 7, y - 4 - (up >> 1), 15, 3 + (up >> 1) - 1)
      const look = Math.sign(w.hero.x - x) || 1
      for (const u of [-3, 3]) {
        b.d('#fff9e0', x + u - 1, y - 3 - up, 3, 3)
        b.d(ink, x + u + look, y - 2 - up, 1, 2)
      }
    }
    // The bowl, upside down, with a blue rim and a chip in it.
    for (let v = 0; v < 9; v++) {
      const half = R(5 + 6 * Math.sqrt(v / 8))
      b.d(ink, x - half - 1, y - 14 - up + v, 2 * half + 2, 1)
      b.d(v > 6 ? '#3a6a70' : '#dfe0cf', x - half, y - 14 - up + v, 2 * half, 1)
      if (v < 7) b.d('#a3aaa8', x + half - 3, y - 14 - up + v, 3, 1)
    }
    b.d(ink, x - 4, y - 16 - up, 8, 2)
    b.d(ink, x + 6, y - 6 - up, 2, 1)
    if (it.goes && t % 3 < 0.1) b.d('#a9cfc4', x + 12, y - 12, 1, 1)
  },
}

/** Three carp. They have seen many lamps go out down here, and follow each new one as long as it lasts. */
const carp = {
  always: true,
  layer: 1,
  start(it) {
    it.fish = [0, 1, 2].map((n) => ({ x: it.x + n * 30 - 30, y: it.y - n * 12, dir: 1, n }))
  },
  step(it, w, dt) {
    const h = w.hero
    const wet = w.levelAt(h.x, h.y - 10) !== null && Math.abs(h.x - it.x) < 620
    const bright = wet && w.lit(h.x, h.y - 20) > 0.45
    for (const one of it.fish) {
      const a = w.time * 0.22 + one.n * 2.1
      const goal = bright
        ? { x: h.x - h.dir * (46 + one.n * 26) + 12 * S(a * 3), y: h.y - 26 - one.n * 9 }
        : { x: it.x + 190 * S(a), y: it.y - 26 + 22 * S(a * 1.7) - one.n * 8 }
      const [dx, dy] = [goal.x - one.x, goal.y - one.y]
      const far = Math.hypot(dx, dy)
      if (far < 3) continue
      const go = Math.min(far, dt * (bright ? 70 : 34))
      const [x, y] = [one.x + (dx / far) * go, one.y + (dy / far) * go]
      // Never through rock and never out of the water.
      if (w.levelAt(x, y - 12) === null || w.plane.filled(R(x), R(y) - 6, R(y) + 6)) continue
      if (Math.abs(dx) > 6) one.dir = Math.sign(dx)
      Object.assign(one, { x, y })
    }
  },
  paint(it, b, w, t) {
    for (const { x, y, dir, n } of it.fish) {
      const d = (color, u, v, wide, tall = 1) =>
        b.d(color, R(x) + (dir > 0 ? u : -u - wide), R(y) + v, wide, tall)
      const wag = w.reduced ? 0 : R(1.6 * S(t * 4 + n))
      const [back, side, fin] = [['#7c4a4c', '#c57351', '#efa855'], ['#4d5866', '#8b949a', '#c3c6bd'], ['#5a4a3c', '#a97f56', '#e2c79a']][n] // prettier-ignore
      for (let u = -13; u < 13; u++) {
        const half = R(5.4 * Math.sqrt(Math.max(0, 1 - ((u - 2) / 13) ** 2)))
        if (half < 1) continue
        d(ink, u, -half - 1, 1, 2 * half + 2)
        d(side, u, -half, 1, 2 * half)
        d(back, u, -half, 1, Math.max(1, half - 1))
        if (u % 4 === 0) d(fin, u, 0, 1, half)
      }
      d(ink, -19, -5 + wag, 7, 10)
      d(back, -18, -4 + wag, 5, 8)
      d(ink, -19, -1 + wag, 3, 2)
      d(ink, 8, -2, 2, 2)
      d(fin, 13, 1, 2, 1)
    }
  },
}

export const lakeTrifles = [
  at(124, 27, signal),
  at(148, 27, horn),
  at(144, 27, rope),
  at(113, 39, bats({ count: 6, over: [30, 0], w: 30 })),
  // The last boards before the gap stay free: E belongs to the handheld there (puzzle 15).
  at(188, 27, { ...buoy, reach: 8 }, { ...buoy, id: 'bell-buoy-2', dx: 200 * 16 - 188 * 16 }),
  at(209, 27, glass),
  at(212, 27, trap),
  at(230, 29, otter({ range: 50, free: true })),
  at(150, 29, duck({ range: 50, free: true })),
  at(175, 14, thistle),
  at(179, 14, cairn),
  at(185, 55, clam),
  at(189, 55, { id: 'tea-crab', kind: crab, w: 20, h: 14, range: 34 }),
  at(170, 40, fish({ count: 9, range: 60, points: [-140, 96] })),
  at(209, 44, fish({ count: 11, range: 70, points: [140, 120] })),
  at(200, 44, { id: 'carp', kind: carp, free: true, w: 40, h: 20 }),
]
