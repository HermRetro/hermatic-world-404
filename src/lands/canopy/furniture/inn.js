import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { toy } from '../../kit/parts/toy.js'
import { act } from '../../kit/stance.js'
import { prompts } from '../../words.js'
import { ribbon } from '../parts/flutter.js'
import { block, blue, brass, cup, dark, green, pale, piece, red, trestle, wood } from './wood.js'

// Big Aunt: an inn for customers of every size, so everything is there from large to very small.
const R = Math.round
const S = Math.sin

/** The scales bow to whoever steps up, first with the one pan, then with the other. */
const scales = toy({
  id: 'scales',
  w: 34,
  h: 48,
  word: prompts.press,
  lasts: 1.7,
  does: (it, w) => void w.noise('brass', it.x, it.y - 30, { volume: 0.6 }),
  paint(b, x, y, u) {
    trestle(b, x - 18, y - 20, 36, 20, wood)
    block(b, x - 5, y - 23, 10, 3, brass)
    block(b, x - 1, y - 42, 2, 20, brass)
    const tip = u ? R(5 * S(u * Math.PI * 3) * (1 - u * 0.6)) : 1
    b.line(ink, x - 13, y - 40 + tip, x + 13, y - 40 - tip, 3)
    b.line('#ffe08a', x - 13, y - 40 + tip, x + 13, y - 40 - tip, 1)
    for (const [side, v] of [
      [-13, tip],
      [13, -tip],
    ]) {
      for (const n of [-4, 4]) b.line('#d99a52', x + side, y - 39 + v, x + side + n, y - 30 + v, 1)
      b.d(ink, x + side - 6, y - 30 + v, 13, 4)
      b.d('#d99a52', x + side - 5, y - 30 + v, 11, 2)
    }
    b.disk('#8d4c47', x - 13, y - 33 + tip, 3)
  },
})

const till = toy({
  id: 'till',
  w: 28,
  h: 42,
  word: prompts.press,
  lasts: 2,
  does(it, w) {
    w.noise('bell', it.x, it.y - 30, { volume: 0.4, pitch: 1.5 })
    w.noise('slide', it.x, it.y - 24, { volume: 0.6 })
  },
  paint(b, x, y, u) {
    trestle(b, x - 15, y - 20, 30, 20, wood)
    const out = u ? R(6 * Math.min(1, 5 * S(u * Math.PI))) : 0
    if (out) block(b, x - 9 - out, y - 24, 18, 4, dark)
    block(b, x - 10, y - 32, 20, 11, brass)
    block(b, x - 8, y - 40, 16, 8, brass)
    b.d(ink, x - 6, y - 38, 12, 4)
    b.d('#fff3bb', x - 5 + (u ? 3 : 0), y - 37, 3, 2)
    for (let n = 0; n < 6; n++) b.d('#fff3bb', x - 8 + (n % 3) * 5, y - 30 + (n > 2 ? 4 : 0), 3, 2)
    if (!u) return
    // Takings: one moth, and it does not stay.
    const [mx, my] = [x - 12 - u * 26 + 4 * S(u * 20), y - 26 - u * 34]
    const flap = S(u * 60) > 0 ? 3 : 1
    b.d('#e6d3bd', mx - flap, my - 1, flap * 2 + 1, 2)
    b.d('#8d6f78', mx, my - 1, 1, 3)
  },
})

// What hangs over the fire is always the same soup.
const pot = piece(56, 62, (b, w, h) => {
  const x = w / 2
  for (const side of [-1, 1]) {
    b.line(ink, x + side * 26, h - 1, x, 3, 4)
    b.line('#9f514b', x + side * 26, h - 1, x, 3, 2)
  }
  b.line('#8a7f9e', x, 4, x, h - 44, 1)
  b.line('#8a7f9e', x - 9, h - 36, x, h - 44, 1)
  b.line('#8a7f9e', x + 9, h - 36, x, h - 44, 1)
  for (let v = 0; v < 14; v++) {
    const half = R(11 - Math.max(0, v - 6) ** 2 * 0.09)
    b.d(ink, x - half - 1, h - 36 + v, half * 2 + 2)
    b.d('#3d4668', x - half, h - 36 + v, half * 2)
    b.d('#8a7f9e', x - half, h - 36 + v, 2)
    b.d('#c5553f', x - half + 4, h - 24 + (v % 3), 6, 1)
  }
  b.d('#efa855', x - 9, h - 36, 18, 2)
  b.line('#d48a59', x + 4, h - 36, x + 14, h - 50, 1)
}, { layer: -3 }) // prettier-ignore

// Hooks on the wall at the height of a hand, and under them others for whoever is no taller than a cone.
const coatHooks = piece(54, 40, (b) => {
  const { d } = b
  block(b, 0, 26, 52, 3, wood)
  for (let n = 0; n < 8; n++) {
    const u = 2 + n * 6.4
    const [shade, face, light] = [red, blue, green, brass, red, pale, blue, green][n]
    d('#ffe08a', u + 1, 28, 1, 2)
    d(ink, u - 1, 29, 6, 8)
    d(face, u, 30, 4, 6)
    d(light, u, 30, 4, 1)
    d(shade, u + 3, 31, 1, 5)
  }
  // The one for large ones has been free for a long time.
  block(b, 14, 2, 22, 3, wood)
  d('#ffe08a', 19, 5, 2, 5)
  d('#ffe08a', 30, 5, 2, 5)
})

/** Three hats, and she tries every one of them. */
const hats = [
  // A tower with a feather.
  (b, x, y) => {
    block(b, x - 5, y - 15, 10, 13, blue)
    b.d('#c2453f', x - 5, y - 6, 10, 3)
    block(b, x - 9, y - 3, 18, 3, blue)
    b.line('#fff3bb', x + 4, y - 7, x + 9, y - 19, 2)
  },
  // A nest, still in use.
  (b, x, y) => {
    b.disk(ink, x, y - 4, 10, 5)
    b.disk('#9f514b', x, y - 4, 9, 4)
    for (let n = 0; n < 6; n++) b.line('#d48a59', x - 8 + n * 3, y - 6, x - 5 + n * 3, y - 2, 1)
    for (const u of [-3, 1, 5]) b.disk('#a9d3d8', x + u, y - 9, 2, 3)
  },
  // One that is really a tea cosy.
  (b, x, y) => {
    for (let v = 0; v < 12; v++) {
      const half = R(8 * Math.sqrt(1 - ((11 - v) / 12) ** 2)) + 1
      b.d(ink, x - half - 1, y - 12 + v, half * 2 + 2)
      b.d(v % 4 < 2 ? '#e6d3bd' : '#c2453f', x - half, y - 12 + v, half * 2)
    }
    b.disk('#efa855', x, y - 14, 3)
  },
]
const hat = (n) =>
  toy({
    id: 'hat-' + (n + 1),
    w: 18,
    h: 38,
    word: prompts.try,
    lasts: 2.2,
    busy: 0.9,
    does(it, w, h) {
      w.noise('cloth', it.x, it.y - 24, { volume: 0.7 })
      it.shaken = false
      act(h, 'tilt')
    },
    // She looks up at it, and then she does not think so.
    lives(it, w) {
      if (it.shaken !== false || w.time - it.at < 1) return
      it.shaken = true
      act(w.hero, 'no')
    },
    paint(b, x, y, u) {
      block(b, x - 1, y - 20, 3, 19, wood)
      b.d(ink, x - 6, y - 2, 13, 2)
      b.disk(ink, x, y - 22, 4, 4)
      b.disk('#e3b98f', x, y - 22, 3, 3)
      // Up, over to her, and back on its stand.
      const lift = u ? S(Math.min(1, u * 1.1) * Math.PI) : 0
      hats[n](b, x, y - 23 - R(lift * 15))
    },
  })

const baskets = piece(54, 34, (b, w, h) => {
  // An awning over a stall that is as wide as a shelf.
  for (let u = 0; u < 46; u += 6) {
    b.d(ink, 3 + u, 0, 7, 9)
    b.d(u % 12 ? '#e6d3bd' : '#c2453f', 4 + u, 0, 6, 7)
    b.d(u % 12 ? '#c5b6b1' : '#8a2f3c', 5 + u, 7, 4, 1)
  }
  for (const u of [5, 47]) b.d('#9f514b', u, 8, 2, h - 8)
  for (const [n, tones] of [brass, red, green].entries()) {
    const u = 7 + n * 14
    for (let i = 0; i < 5; i++)
      b.disk(i % 2 ? tones[1] : tones[2], u + 3 + i * 2, h - 11 - (i % 2) * 2, 2)
    block(b, u, h - 9, 12, 8, wood)
    b.d('#573046', u + 3, h - 7, 1, 6)
    b.d('#573046', u + 7, h - 7, 1, 6)
  }
})

// Seats round a table, sorted by who is coming.
const smallTable = piece(44, 20, (b, w, h) => {
  trestle(b, 13, h - 10, 18, 10, wood, 3)
  for (let n = 0; n < 4; n++) cup(b, 13 + n * 4, h - 10, [red, blue, green, brass][n])
  for (const [u, high] of [[3, 7], [8, 4], [34, 5], [39, 3]]) {
    block(b, u, h - high, 4, high, dark)
  }
}) // prettier-ignore

// ---- the loft ----

/** @type {[number, number, string[]][]} */
const beds = [
  [58, 24, red],
  [36, 17, blue],
  [23, 12, green],
  [14, 8, brass],
  [8, 5, pale],
]
/** Five beds in a row, made for the night, the last one no longer than a finger. */
const dormitory = piece(156, 32, (b, w, h) => {
  let u = 2
  for (const [long, high, tones] of beds) {
    const post = Math.max(1, R(long / 14))
    block(b, u, h - high, post, high, wood)
    block(b, u + long - post, h - high * 0.75, post, high * 0.75, wood)
    block(b, u + post, h - high * 0.42, long - post * 2, Math.max(2, high * 0.2), wood)
    block(b, u + post, h - high * 0.68, long - post * 2, Math.max(2, high * 0.28), tones)
    block(b, u + post, h - high * 0.86, Math.max(2, long * 0.24), Math.max(2, high * 0.2), pale)
    u += long + 5
  }
})
export const luggage = (first) =>
  piece(44, 30, (b, w, h) => {
    let v = h
    for (const [n, [long, high]] of [[36, 11], [26, 9], [17, 7]].entries()) {
      v -= high
      const tones = [red, blue, brass, green][(n + first) % 4]
      const u = 4 + n * 3
      block(b, u, v, long, high - 1, tones)
      b.d(tones[0], u + 5, v, 2, high - 1)
      b.d(tones[0], u + long - 8, v, 2, high - 1)
      b.d('#ffe08a', u + long / 2 - 1, v + 1, 3, 2)
    }
  }) // prettier-ignore

/** Every key has a number, and most hooks a key. */
const keys = piece(38, 26, (b) => {
  block(b, 0, 0, 37, 25, dark)
  for (let n = 0; n < 12; n++) {
    const [u, v] = [4 + (n % 6) * 6, 4 + Math.floor(n / 6) * 11]
    b.d('#d48a59', u, v, 2, 1)
    if (n === 4 || n === 7) continue
    b.d('#ffe08a', u, v + 1, 2, 2)
    b.d('#d99a52', u, v + 3, 1, 4)
    b.d('#d99a52', u + 1, v + 6, 1, 1)
  }
})

// ---- the cellar of the finches ----

const tiny = still(84, 26, (b, w, h) => {
  // Eight beds as long as a hand, in a row along the wall, each with a red thread over its end.
  for (let n = 0; n < 8; n++) {
    const u = 2 + n * 10
    const tones = [red, blue, green, brass][n % 4]
    block(b, u, h - 9, 1, 9, wood)
    block(b, u + 7, h - 6, 1, 6, wood)
    block(b, u + 1, h - 5, 6, 3, tones)
    block(b, u + 1, h - 8, 2, 3, pale)
    b.d('#c2453f', u - 1, h - 11, 4, 1)
    b.d('#c2453f', u - 1, h - 10, 1, 3)
  }
})
/** And eight more pushed together, for somebody of quite another size. */
const joined = toy({
  id: 'eight-beds',
  w: 40,
  h: 16,
  word: prompts.touch,
  lasts: 1.2,
  does: (it, w) => void w.noise('bird', it.x, it.y - 10, { volume: 0.7 }),
  paint(b, x, y, u) {
    for (let n = 0; n < 4; n++) {
      const v = u ? R(Math.max(0, 2 * S(u * 12 - n))) : 0
      block(b, x - 19 + n * 9.5, y - 6, 8, 6, wood)
      block(b, x - 19 + n * 9.5, y - 9 - v, 8, 4, [red, blue, green, brass][n])
    }
    block(b, x - 20, y - 15, 3, 15, wood)
    block(b, x - 16, y - 13, 10, 4, pale)
  },
})

const jar = (more) => lamp({ look: 'jar', radius: 46, ...more })
export const atInn = [
  at(98, 35, { ...pot, dy: 1 }),
  at(104, 35, { ...till, dx: 2 }),
  at(101, 32, { ...baskets, dx: 12 }),
  at(96, 29, { ...hat(0), dx: -8, w: 14, reach: 2 }),
  at(97, 29, { ...hat(1), dx: -4, w: 14, reach: 2 }),
  at(98, 29, { ...hat(2), dx: 0, w: 14, reach: 2 }),
  at(101, 35, { ...scales, dx: -13, w:18, reach: 4 }),
  at(101, 28, { ...coatHooks, free: true, dx: 18, dy: 6 }),
  at(101, 30, jar({ hang: false, dx: 20, dy: -18, free: true, radius: 40 })),
  // Outside, where one waits for a table.
  at(109, 35, { ...smallTable, dx: 0 }),
  at(107, 35, ribbon({ up: 26, dx: 6 })),
  at(90, 35, { ...smallTable, dx: 0 }),
  at(100, 24, { ...dormitory, dx: 0 }),
  at(98, 21, { ...luggage(0), dx: 2 }),
  at(103, 22, { ...keys, free: true, dx: 0, dy: 0 }),
  at(100, 42, { kind: { layer: -2, paint: (it, b) => tiny(b.ctx, it.x, it.y) }, w: 84, h: 26, dx: 2 }),
  at(102, 42, { ...joined, dx: 6 }),
].flat()
