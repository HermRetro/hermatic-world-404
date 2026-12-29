import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { windAt } from '../../kit/parts/currents/winds.js'
import { write } from '../../kit/text/write.js'
import { prompts } from '../../words.js'
import { bunting, ribbon, whirl } from '../parts/flutter.js'
import { prints } from '../texts.js'
import { block, blue, brass, green, pale, piece, red, steel, trestle, wood } from './wood.js'

// Under the open sky: a picnic that has been going on for a while, a nest with somebody's things in it, and a perch
// for one musician.
const R = Math.round
const S = Math.sin

// ---- the Hill ----

const tones = [red, blue, brass]
/** Croquet on a lawn that breathes. The ball never lies where one left it. */
const hoop = (n) =>
  piece(16, 16, ({ d }, w, h) => {
    d(ink, 2, h - 13, 12, 3)
    for (const u of [2, 11]) d(ink, u, h - 12, 3, 12)
    d('#fff3bb', 3, h - 12, 10, 1)
    for (const u of [3, 12]) d(tones[n % 3][1], u, h - 11, 1, 11)
  })
const ball = toy({
  id: 'croquet',
  w: 12,
  h: 12,
  word: prompts.tap,
  lasts: 2.4,
  does: (it, w) => void w.noise('knock', it.x, it.y - 6, { volume: 0.8, pitch: 1.5 }),
  paint(b, x, y, u) {
    // It goes through the hoop, thinks, and comes back.
    const far = R(34 * S(Math.min(1, u * 1.15) * Math.PI))
    b.disk(ink, x + far, y - 5, 5)
    b.disk('#c2453f', x + far, y - 5, 4)
    b.d('#fff3bb', x + far - 2 + ((far >> 2) % 3), y - 7, 2, 2)
  },
})
const mallets = piece(30, 34, (b, w, h) => {
  for (const [n, u] of [4, 13, 22].entries()) {
    b.line(ink, u + 3, h, u + n * 2, h - 26, 3)
    b.line('#d48a59', u + 3, h, u + n * 2, h - 26, 1)
    block(b, u - 4 + n * 2, h - 31, 11, 6, tones[n])
  }
  block(b, 0, h - 11, 28, 3, wood)
  for (const u of [1, 25]) block(b, u, h - 11, 2, 11, wood)
})
const deckchair = toy({
  id: 'deckchair',
  w: 38,
  h: 28,
  word: prompts.touch,
  lasts: 0.9,
  // One cannot sit in it. Nobody ever could.
  does: (it, w) => void w.noise('clack', it.x, it.y - 10),
  paint(b, x, y, u) {
    const down = u ? R(9 * S(u * Math.PI)) : 0
    b.line(ink, x - 16, y, x + 12, y - 26 + down, 4)
    b.line('#d48a59', x - 16, y, x + 12, y - 26 + down, 2)
    b.line(ink, x + 14, y, x - 8, y - 14 + down * 0.6, 4)
    b.line('#9f514b', x + 14, y, x - 8, y - 14 + down * 0.6, 2)
    for (let i = 0; i <= 26; i++) {
      const k = i / 26
      const [u1, v1] = [x - 13 + k * 25, y - 8 - k * 17 + 11 * S(k * Math.PI) * 0.7 + down]
      b.d((i >> 2) % 2 ? '#fff3bb' : '#2f7f97', u1, v1, 2, 3)
    }
  },
})

/** Whatever lies on the grass goes up and down with it, and is gone as long as the Hill is. */
function onHill(thing) {
  const { kind } = thing
  return {
    ...thing,
    free: true,
    kind: {
      ...kind,
      step(it, w, dt) {
        it.hill ??= it.land.things.find((one) => one.id === it.land.id + '/hill')
        const y = it.hill?.kind.floor(it.hill, it.x, w) ?? null
        it.lost = y === null
        if (y !== null) it.y = Math.round(y) + 1
        kind.step?.(it, w, dt)
      },
      prompt: (it, w) => (it.lost ? null : (kind.prompt?.(it, w) ?? null)),
      paint: (it, b, w, t) => void (it.lost || kind.paint(it, b, w, t)),
    },
  }
}

// ---- the Highest Nest ----

const lens = toy({
  id: 'telescope',
  w: 36,
  h: 40,
  word: prompts.look,
  lasts: 2.6,
  // There is no glass in it. One sees what one sees anyway, but round.
  does(it, w) {
    w.noise('brass', it.x, it.y - 24, { volume: 0.4 })
    w.glance(it.x + 160, it.y - 60, 1.6)
  },
  paint(b, x, y, u) {
    for (const u1 of [-9, 0, 9]) {
      b.line(ink, x, y - 22, x + u1, y, 3)
      b.line('#d48a59', x, y - 22, x + u1, y, 1)
    }
    const tip = u ? R(4 * S(u * Math.PI)) : 0
    b.line(ink, x - 14, y - 19, x + 14, y - 31 - tip, 8)
    b.line('#d99a52', x - 14, y - 19, x + 14, y - 31 - tip, 6)
    b.line('#ffe08a', x - 14, y - 21, x + 14, y - 33 - tip, 1)
    b.disk(ink, x + 15, y - 31 - tip, 3, 5)
    b.disk('#8d7f9b', x + 15, y - 31 - tip, 1, 3)
  },
})
/** A clock without a case, laid on its back in the straw. It shows no hour, only where one is. */
const clock = piece(38, 26, (b, w, h) => {
  block(b, 1, h - 23, 34, 20, ['#1f2438', '#3d4668', '#8a7f9e'])
  b.d(ink, 4, h - 20, 28, 13)
  write(b, prints.clock, 18, h - 11, { color: '#ffbe74', align: 'center' })
  for (const u of [4, 27]) block(b, u, h - 3, 5, 3, wood)
  b.line('#d48a59', 35, h - 9, 37, h - 1, 1)
})
const gloves = piece(26, 24, (b) => {
  // Two gloves over the edge, side by side, for whoever has to climb down again.
  b.d('#d48a59', 0, 2, 26, 1)
  for (const [n, u] of [3, 14].entries()) {
    b.d(ink, u - 1, 2, 9, 17 + n)
    b.d('#c2453f', u, 3, 7, 14 + n)
    b.d('#ee8a5e', u, 3, 2, 12 + n)
    b.d('#fff3bb', u, 4, 7, 3)
    for (const v of [0, 3, 6]) b.d('#c2453f', u + v, 16 + n, 1, 4)
  }
})

/** A string that goes straight up. Something up there tugs back. */
const string = toy({
  id: 'sky-string',
  w: 14,
  h: 200,
  sign: { rise: 59 },
  reach: 12,
  word: prompts.tug,
  lasts: 3.2,
  busy: 0.95,
  does(it, w) {
    w.noise('pluck', it.x, it.y - 20, { note: it.times % 5 })
    it.back = false
  },
  lives(it, w) {
    if (w.ticks % 6 === 0) it.goal = windAt(w, it.x, it.y - 60) / 200
    it.air = (it.air ?? 0) + ((it.goal ?? 0) - (it.air ?? 0)) * 0.03
    if (it.back !== false || w.time - it.at < 1.7) return
    it.back = true
    w.noise('pluck', it.x, it.y - 180, { note: 4, volume: 0.7 })
  },
  paint(b, x, y, u, it, t) {
    block(b, x - 3, y - 7, 6, 7, wood)
    // The sky goes on above the last row of the map, even when she looks up.
    const high = it.h * 2
    // First her tug goes up, and after a while one comes down.
    const up = u && u < 0.4 ? (u / 0.4) * high : -99
    const down = u > 0.54 ? (1 - (u - 0.54) / 0.46) * high : -99
    for (let v = 0; v < high; v += 2) {
      const k = v / high
      const jolt = Math.max(0, 1 - Math.abs(v - up) / 14, 1 - Math.abs(v - down) / 14)
      const out = (it.air ?? 0) * 46 * k * k + S(t * 1.3 + k * 5) * 2 * k + jolt * 5
      b.d(jolt > 0.2 ? '#fff3bb' : '#e6d3bd', x + out, y - 7 - v, 1, 2)
    }
    const hand = y - 17 + (u ? R(3 * S(u * Math.PI * 4) * (1 - u)) : 0)
    block(b, x - 8, hand - 2, 17, 5, red)
    for (const end of [-8, 8]) block(b, x + end - 1, hand - 3, 3, 7, brass)
    b.d('#fff3bb', x - 1, hand - 3, 3, 7)
  },
})

// ---- Dawn Perch ----

const stand = toy({
  id: 'music-stand',
  w: 24,
  h: 36,
  word: prompts.turn,
  lasts: 0.9,
  does(it, w) {
    w.noise('paper', it.x, it.y - 26)
    // The page has one bird on it, and the next has two.
    for (let n = 0; n <= it.times % 3; n++)
      w.noise('bird', it.x + n * 6, it.y - 30, { note: n * 2, volume: 0.35 })
  },
  paint(b, x, y, u, it) {
    for (const side of [-7, 0, 7]) b.line(ink, x, y - 9, x + side, y, 2)
    b.d(ink, x - 1, y - 22, 3, 14)
    b.d('#8a7f9e', x, y - 22, 1, 14)
    block(b, x - 11, y - 34, 22, 13, pale)
    b.d('#c08a6a', x, y - 34, 1, 13)
    const many = 1 + (it.times % 3)
    for (const v of [31, 28, 25]) b.d('#c08a6a', x - 9, y - v, 18, 1)
    for (let n = 0; n < many; n++) {
      b.d('#573046', x - 8 + n * 7, y - 30 + n, 3, 2)
      b.d('#573046', x - 6 + n * 7, y - 33 + n, 1, 4)
    }
    if (u) b.line('#fff3bb', x, y - 34, x + 10 * Math.cos(u * Math.PI), y - 34 - 6 * S(u * Math.PI), 2)
  },
})
const bath = toy({
  id: 'bird-bath',
  w: 28,
  h: 24,
  word: prompts.touch,
  lasts: 1.4,
  does: (it, w) => void w.noise('splash', it.x, it.y - 18, { volume: 0.35 }),
  paint(b, x, y, u) {
    block(b, x - 3, y - 14, 6, 13, pale)
    block(b, x - 8, y - 3, 16, 3, pale)
    b.d(ink, x - 14, y - 20, 28, 6)
    b.d('#e3b98f', x - 13, y - 19, 26, 4)
    b.d('#5fb7c6', x - 11, y - 20, 22, 2)
    if (!u) return
    for (let n = 0; n < 5; n++)
      b.d('#fff3bb', x - 8 + n * 4 + (n - 2) * u * 8, y - 22 - 12 * S(u * Math.PI) + n, 1, 2)
  },
})
const pots = piece(44, 26, (b, w, h) => {
  for (const [n, u] of [2, 16, 31].entries()) {
    const high = [10, 7, 9][n]
    block(b, u, h - high, 11, high, [red, wood, blue][n])
    block(b, u - 1, h - high, 13, 2, [red, wood, blue][n])
    for (let i = 0; i < 5; i++) {
      const lean = (i - 2) * 2.5
      b.line(i % 2 ? '#8fae62' : '#4d7a56', u + 5, h - high, u + 5 + lean, h - high - 8 - (i % 3) * 2, 1)
      if (i % 2) b.d(n === 1 ? '#ffe08a' : '#fff3bb', u + 4 + lean, h - high - 11 - (i % 3), 3, 2)
    }
  }
})
const crate = piece(26, 18, (b, w, h) => {
  trestle(b, 0, h - 12, 24, 12, wood)
  block(b, 4, h - 17, 8, 5, steel)
  block(b, 15, h - 15, 6, 3, green)
})

export const atCrown = [
  at(47, 4, whirl({ up: 58, r: 14, first: 0, dx: -4 })),
  at(45, 4, ribbon({ up: 24, long: 18, dx: -2 })),
  at(69, 12, onHill(hoop(0))),
  at(70, 12, onHill({ ...ball, dx: 6 })),
  at(72, 12, onHill(hoop(1))),
  at(67, 12, onHill({ ...mallets, dx: -4 })),
  at(115, 11, { ...deckchair, dx: 4 }),
  at(138, 6, { ...lens, dx: 6 }),
  at(127, 6, { ...clock, dx: 0 }),
  at(140, 8, { ...gloves, free: true, dx: 6, dy: 4 }),
  at(142, 10, { ...string, dx: -7 }),
  at(184, 8, { ...stand, dx: 4 }),
  at(178, 13, { ...bath, dx: 0 }),
  at(174, 13, { ...crate, dx: 4 }),
  at(183, 12, { ...pots, dx: 4 }),
  at(180, 8, bunting({ w: 88, up: 34, sag: 6, first: 2, dx: 28 })),
  at(171, 14, ribbon({ up: 26, dx: 0 })),
].flat()
