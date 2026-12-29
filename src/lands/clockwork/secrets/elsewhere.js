import { mouse } from '../../kit/parts/creatures/index.js'
import { square } from '../../kit/parts/squares/square.js'
import { label } from '../../kit/parts/notes/label.js'
import { at } from '../../kit/place.js'
import { rehearse } from '../parts/cuckoo.js'
import { blind } from '../parts/blind.js'
import { parlourCat } from '../parts/parlourcat.js'
import { small, sway } from '../parts/small.js'
import { idle } from '../parts/idle.js'
import { signs } from '../texts.js'

// In every other room somebody has left something standing, and somebody small lives behind it.
const ink = '#17101c'
const R = Math.round

// ---- beside the wheels and in the corridors of the Parlour

const metronome = small({
  id: 'metronome',
  w: 16,
  h: 22,
  word: 'Push',
  lasts: 8,
  sounds: [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n, n % 2 ? 'tock' : 'tick']),
  draw(b, x, y, age) {
    for (let v = 0; v < 20; v++) {
      const half = 3 + R(v * 0.25)
      b.d(ink, x - half - 1, y - 20 + v, 2 * half + 2, 1)
      b.d(v < 13 ? '#8a4a43' : '#6d3945', x - half, y - 20 + v, 2 * half, 1)
    }
    b.d('#f2e3c4', x - 2, y - 17, 4, 11)
    const u = age < 8 ? 7 * Math.cos(age * Math.PI) : 0
    b.line('#ffcc87', x, y - 6, x + R(u), y - 24, 1)
    b.d(ink, x + R(u * 0.7) - 1, y - 20, 3, 3)
  },
})
/** A picture that hangs askew. Put straight it holds for as long as anybody looks. */
const picture = small({
  id: 'askew',
  layer: -3,
  w: 26,
  h: 44,
  word: 'Push',
  lasts: 3,
  sounds: ['wood', [2.6, 'creak']],
  draw(b, x, y, age) {
    const lean = age < 2.6 ? 0 : 3
    for (let u = -13; u < 13; u++) {
      const v = y - 46 + R((u * lean) / 13)
      b.d(ink, x + u, v, 1, 24)
      b.d(Math.abs(u) > 10 ? '#d98a52' : '#ffcc87', x + u, v + 1, 1, 22)
      if (Math.abs(u) < 10) b.d('#35507c', x + u, v + 4, 1, 16)
      // The mountain, seen from outside. There is a light in it.
      if (Math.abs(u) < 8) b.d('#8fa5c0', x + u, v + 9 + Math.abs(u), 1, 11 - Math.abs(u))
      if (u === 1) b.d('#ffe3a0', x + u, v + 15, 2, 2)
    }
  },
})
const bellPush = small({
  does(it,w) {
    const bird = it.land.things.find(one=>one.name==='bird')
    if(bird) rehearse(bird,w)
  },
  id: 'bell-push',
  w: 14,
  h: 34,
  word: 'Ring',
  lasts: 1.5,
  sounds: ['handbell', [0.8, 'muffled']],
  // Somebody inside opens one eye at the peephole, and shuts it.
  draw(b, x, y, age) {
    b.d(ink, x - 6, y - 38, 13, 20)
    b.d('#d98a52', x - 5, y - 37, 11, 18)
    b.d('#ffcc87', x - 5, y - 37, 11, 1)
    b.disk(ink, x, y - 25 + (age < 0.2 ? 1 : 0), 3)
    b.disk('#fff3bb', x, y - 25 + (age < 0.2 ? 1 : 0), 2)
    b.d(ink, x - 3, y - 34, 7, 4)
    if (age > 0.5 && age < 1.4) {
      b.d('#fff3bb', x - 2, y - 33, 5, 2)
      b.d(ink, x, y - 33, 2, 2)
    }
  },
})

// ---- where the seven mice skate

const snowMouse = small({
  id: 'snow-mouse',
  w: 16,
  h: 18,
  word: 'Poke',
  lasts: 2,
  sounds: ['step snow', [1.4, 'mouse', { volume: 0.5 }]],
  draw(b, x, y, age) {
    const u = R(sway(age, 0.6, 1.5, 30))
    b.disk('#8fb3c4', x, y - 5, 7, 6)
    b.disk('#f4fbf4', x, y - 6, 6, 5)
    b.disk('#8fb3c4', x + 1 + u, y - 13, 5, 4)
    b.disk('#f4fbf4', x + 1 + u, y - 14, 4, 3)
    for (const k of [-3, 5]) b.disk('#cfe6e6', x + k + u, y - 18, 2)
    b.d(ink, x + 2 + u, y - 15, 1, 2)
    b.d('#d9655a', x + 6 + u, y - 13, 2, 1)
    b.d('#9f514b', x - 4 + u, y - 10, 10, 2)
    // It is hollow, and somebody looks out at the top.
    if (age > 0.7 && age < 1.9) {
      b.disk('#605878', x + 1, y - 19, 3)
      for (const k of [-2, 4]) b.d('#bf7161', x + k, y - 22, 2, 2)
      b.d(ink, x + 1, y - 20, 1, 1)
      b.d(ink, x + 3, y - 20, 1, 1)
    }
  },
})
const icicles = small({
  id: 'ice-harp',
  w: 40,
  h: 30,
  word: 'Pluck',
  lasts: 1.6,
  does(it, w) {
    // From the long one to the short one, one each time.
    it.last = (it.times - 1) % 5
    w.play(it, it.last, {
      name: 'crystal',
      sound: 'crystal',
      up: 20,
      aside: -16 + it.last * 8,
      range: 200,
    })
  },
  draw(b, x, y, age, it) {
    b.d(ink, x - 21, y - 34, 42, 4)
    b.d('#cfe6e6', x - 20, y - 33, 40, 2)
    for (const u of [-20, 18]) b.d(ink, x + u, y - 34, 2, 34)
    for (let n = 0; n < 5; n++) {
      const long = 22 - n * 3
      const u = n === it.last ? R(sway(age, 1.6, 1.6, 40)) : 0
      for (let v = 0; v < long; v++) {
        const half = Math.max(1, R(3 * (1 - v / long)))
        b.d('#4d6c8a', x - 16 + n * 8 - half + u, y - 30 + v, 2 * half, 1)
        b.d('#cfe6e6', x - 16 + n * 8 - half + u, y - 30 + v, half, 1)
      }
    }
  },
})
const mittens = small({
  id: 'mittens',
  w: 26,
  h: 40,
  word: 'Pull',
  sounds: 'cloth',
  draw(b, x, y, age) {
    const u = R(sway(age, 1, 3, 14))
    b.line('#cdb79a', x - 14, y - 40, x, y - 36, 1)
    b.line('#cdb79a', x, y - 36, x + 14, y - 40, 1)
    for (const [k, m] of [
      [-6, 1],
      [6, -1],
    ]) {
      // prettier-ignore
      b.d(ink, x + k - 4 + u * m, y - 37, 8, 12)
      b.d('#9f514b', x + k - 3 + u * m, y - 36, 6, 10)
      b.d('#fff3dc', x + k - 3 + u * m, y - 36, 6, 2)
      b.d(ink, x + k + 3 * m + u * m, y - 31, 3, 4)
      b.d('#9f514b', x + k + 3 * m + u * m, y - 30, 2, 2)
    }
  },
})

// ---- round the barrel and round the round room

const sparePlate = small({
  id: 'spare-tooth',
  w: 20,
  h: 30,
  word: 'Pluck',
  lasts: 1.6,
  sounds: 'music-box',
  // One tooth too many for the comb. It has kept its note.
  draw(b, x, y, age) {
    b.d(ink, x - 9, y - 8, 18, 8)
    b.d('#6d3945', x - 8, y - 7, 16, 6)
    const u = sway(age, 1.6, 3, 60)
    for (let v = 0; v < 24; v++) {
      const k = R((u * v * v) / 576)
      b.d(ink, x - 2 + k, y - 8 - v, 5, 1)
      b.d('#a9a2c0', x - 1 + k, y - 8 - v, 3, 1)
      b.d('#fff3bb', x - 1 + k, y - 8 - v, 1, 1)
    }
  },
})
const resin = small({
  id: 'resin',
  w: 20,
  h: 14,
  word: 'Open',
  lasts: 2.4,
  sounds: ['clank', [2, 'shut', { volume: 0.4 }]],
  draw(b, x, y, age) {
    const open = age < 2 ? 1 : 0
    b.d(ink, x - 9, y - 9, 18, 9)
    b.d('#efa855', x - 8, y - 8, 16, 7)
    b.d('#c57351', x - 8, y - 4, 16, 3)
    if (open) {
      b.d(ink, x + 8, y - 20, 3, 12)
      b.d('#ffcc87', x + 9, y - 19, 1, 10)
      // It smells of a whole orchestra.
      for (let n = 0; n < 3; n++) b.d('#ffe3a0', x - 5 + n * 4, y - 12 - R(age * 8) - n * 2, 1, 2)
    } else {
      b.d(ink, x - 10, y - 12, 20, 4)
      b.d('#ffcc87', x - 9, y - 11, 18, 2)
    }
  },
})
/** Slippers before a door that is not always there. They step aside, and come back when she has passed. */
const slippers = small({
  id: 'slippers',
  w: 22,
  h: 8,
  word: 'Tap',
  lasts: 2.6,
  sounds: ['cloth', [0.3, 'cloth'], [1.9, 'cloth'], [2.2, 'cloth']],
  draw(b, x, y, age) {
    for (const [n, k] of [-5, 5].entries()) {
      const a = Math.max(0, Math.min(1, (age - n * 0.3) / 0.3) - Math.max(0, Math.min(1, (age - 1.9 - n * 0.3) / 0.3))) // prettier-ignore
      const hop = R(5 * Math.sin(a * Math.PI))
      const u = R(-15 * a)
      b.d(ink, x + k + u - 4, y - 5 - hop, 9, 5)
      b.d('#2f6d63', x + k + u - 3, y - 4 - hop, 7, 3)
      b.disk('#fff3dc', x + k + u + 2, y - 5 - hop, 2)
    }
  },
})

// ---- on the lowest floor

const rod = small({
  id: 'fishing-rod',
  w: 26,
  h: 30,
  word: 'Pull',
  lasts: 3.4,
  sounds: ['ratchet', [0.5, 'splash', { volume: 0.4 }], [2.8, 'plop']],
  begins: (it) => (it.n = 0),
  does: (it) => it.n++,
  draw(b, x, y, age, it) {
    b.line(ink, x - 8, y, x + 14, y - 28, 3)
    b.line('#d98a52', x - 8, y, x + 14, y - 28, 1)
    const up = age < 3.4 ? R(38 * Math.sin((age / 3.4) * Math.PI)) : 0
    b.line('#cdb79a', x + 14, y - 28, x + 16, y + 20 - up, 1)
    if (!up) return
    // A spoon, a wheel, a clock: it always bites, and it is never a fish.
    const [u, v] = [x + 16, y + 22 - up]
    if (it.n % 3 === 1) {
      b.d('#d5e4f0', u - 1, v, 2, 8)
      b.disk('#d5e4f0', u, v + 10, 2, 3)
    } else {
      b.disk(ink, u, v + 5, 6)
      b.disk(it.n % 3 ? '#d98a52' : '#f2e3c4', u, v + 5, 4)
      b.d(ink, u, v + 2, 1, 4)
      b.d(ink, u, v + 5, 3, 1)
    }
  },
})
const boots = small({
  id: 'boots',
  w: 22,
  h: 16,
  word: 'Lift',
  lasts: 1.8,
  sounds: ['pour', [1.3, 'drip'], [1.7, 'drip']],
  draw(b, x, y, age) {
    const up = age < 1.8 ? R(9 * Math.sin((age / 1.8) * Math.PI)) : 0
    for (const [n, k] of [-5, 6].entries()) {
      const v = y - (n ? 0 : up)
      b.d(ink, x + k - 4, v - 14, 7, 14)
      b.d(ink, x + k - 4, v - 5, 11, 5)
      b.d('#4a9392', x + k - 3, v - 13, 5, 12)
      b.d('#4a9392', x + k - 3, v - 4, 9, 3)
      b.d('#8fd0c8', x + k - 3, v - 13, 1, 9)
    }
    if (up > 2) for (let n = 0; n < 4; n++) b.d('#8fb0d8', x + 1 + (n % 2), y - up + n * 3, 2, 2)
  },
})
const lunch = small({
  id: 'lunch-tin',
  w: 22,
  h: 14,
  word: 'Open',
  lasts: 2.8,
  sounds: ['clank', [0.6, 'mole', { volume: 0.4 }], [2.5, 'shut', { volume: 0.4 }]],
  // Half a carrot, and a worm who is not the lunch.
  draw(b, x, y, age) {
    const open = age < 2.5
    b.d(ink, x - 11, y - 10, 22, 10)
    b.d('#35507c', x - 10, y - 9, 20, 8)
    b.d('#8fb0d8', x - 10, y - 9, 20, 1)
    if (!open) {
      b.d(ink, x - 11, y - 13, 22, 4)
      b.d('#4a72ae', x - 10, y - 12, 20, 2)
      return b.d(ink, x - 4, y - 16, 8, 3)
    }
    b.d(ink, x - 11, y - 23, 22, 3)
    b.d('#4a72ae', x - 10, y - 22, 20, 1)
    b.d('#ed965b', x - 7, y - 12, 6, 3)
    b.d('#4fa088', x - 9, y - 12, 2, 2)
    const v = R(4 * Math.min(1, age, (2.5 - age) * 2))
    b.d('#bf7161', x + 4, y - 9 - v, 3, v)
    b.d(ink, x + 6, y - 9 - v, 1, 1)
  },
})

export const wheelsAndCorridors = [
  at(76, 30, metronome),
  at(78, 51, picture),
  at(71, 51, label({ text: signs.parlourCord, look: 'brass', width: 52, up: 34, dx: -5 })),
  at(63, 50, parlourCat({ id: 'parlour-cat' })),
  at(3, 53, snowMouse),
  at(6, 54, icicles),
  at(36, 51, { ...mittens, dx: 4 }),
  at(8, 93, { ...lunch, dx: -27 }),
  at(23, 93, small({ id: 'drip-pan', w: 18, h: 6, word: 'Tap', sounds: ['drip', [0.25, 'clank', { volume: 0.4 }]], draw: pan })), // prettier-ignore
]
export const roundTheBarrel = [
  // Seen on every ride past the loft.
  at(195, 65, square({ art: 'clockwork-2', roam: 24 })),
  at(163, 75, resin),
  at(189, 75, sparePlate),
  at(172, 75, { ...mouse(), id: 'barrel-mouse', nest: -60, range: 32 }),
  at(166, 51, slippers),
  at(170, 51, bellPush),
  at(159, 51, { ...mouse(), id: 'cuckoo-mouse', nest: 40, range: 60 }),
  at(198, 51, blind({ id: 'fourth-blind', dx: -4 })),
]
export const below = [
  at(46, 93, { ...boots, dx: 4 }),
  at(70, 93, rod),
  at(112, 93, { ...mouse(), id: 'low-mouse', nest: -40 }),
  idle,
]

function pan(b, x, y, age, it, w, t) {
  b.d(ink, x - 10, y - 5, 20, 5)
  b.d('#605878', x - 9, y - 4, 18, 3)
  b.d('#8fb0d8', x - 8, y - 5, 16, 1)
  const v = t ? (t * 0.7) % 1 : 1
  if (v < 0.8) b.d('#8fb0d8', x, y - 44 + R(v * v * 60), 1, 2)
  else b.d('#d5f2ea', x - 3, y - 6, 7, 1)
}
