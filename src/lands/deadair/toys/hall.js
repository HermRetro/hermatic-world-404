import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { spring } from '../../kit/parts/movers/spring.js'
import { prompts } from '../../words.js'
import { people } from '../texts.js'
import { relic } from '../parts/relic.js'

// What stands about in the hall, three things and more on each of the four programmes.
const R = Math.round
const bow = (u) => Math.sin(Math.min(1, u) * Math.PI)

// ---- 1, The Weather

/** A small cloud in a wheelbarrow, on its way to where it is needed. It cannot hold it. */
const barrow = relic({
  id: 'cloud-barrow',
  page: 'now',
  w: 44,
  h: 34,
  layer: -2,
  word: prompts.poke,
  lasts: 2,
  opens: 40,
  does: (it, w) => void w.noise('rain', it.x, it.y - 20, { soft: true }),
  paint(b, x, y, u) {
    b.disk(ink, x - 14, y - 6, 6)
    b.disk('#a9a2c0', x - 14, y - 6, 3)
    b.line(ink, x - 14, y - 8, x + 21, y - 14, 3)
    b.line('#c98a5b', x - 13, y - 8, x + 21, y - 14, 1)
    b.d(ink, x - 13, y - 18, 27, 9)
    b.d('#5fb3a5', x - 12, y - 17, 25, 6)
    b.d(ink, x + 8, y - 10, 3, 10)
    const swell = R(3 * bow(u))
    for (const [v, up, r] of [
      [-7, 22, 7],
      [1, 26, 9],
      [9, 21, 6],
    ]) {
      b.disk(ink, x + v, y - up, r + 1 + (swell >> 1))
      b.disk('#d9d3e6', x + v, y - up, r + (swell >> 1))
      b.disk('#f7f8fb', x + v - 1, y - up - 2, r - 3)
    }
    if (!u) return
    for (let n = 0; n < 7; n++) {
      const fall = (u * 3 + n * 0.31) % 1
      b.d('#8fb4d0', x - 14 + n * 5, y - 15 + R(14 * fall), 1, 3)
    }
  },
})

/** Umbrellas in a stand. The one she touches opens, sees that it is indoors, and shuts. */
const umbrellas = relic({
  id: 'umbrellas',
  page: 'now',
  w: 24,
  h: 40,
  layer: -2,
  word: prompts.open,
  lasts: 1.7,
  opens: 40,
  does: (it, w) => void w.noise('canopy', it.x, it.y - 30),
  paint(b, x, y, u) {
    const wide = R(16 * bow(u))
    for (const [v, tone] of /** @type {[number, string][]} */ ([
      [-5, '#5fb3a5'],
      [5, '#d9b45c'],
    ])) {
      b.line(ink, x + v, y - 8, x + v * 1.4, y - 34, 4)
      b.line(tone, x + v, y - 8, x + v * 1.4, y - 34, 2)
    }
    b.line(ink, x, y - 8, x, y - 40, 3)
    for (let n = 0; n < 9; n++) {
      const half = Math.max(2, R((wide * n) / 8))
      b.d(ink, x - half - 1, y - 44 + n, 2 * half + 3, 2)
      b.d(n % 3 ? '#cf554a' : '#fff5d9', x - half, y - 44 + n, 2 * half + 1, 1)
    }
    b.d(ink, x - 9, y - 16, 19, 16)
    b.d('#8d4a4c', x - 8, y - 15, 17, 14)
    b.d('#c98a5b', x - 8, y - 15, 17, 2)
  },
})

/** Its hand goes round to whatever she would like, and then back to rain. */
const barometer = relic({
  id: 'barometer',
  page: 'now',
  w: 22,
  h: 44,
  layer: -3,
  word: prompts.tap,
  lasts: 1.8,
  does: (it, w) => void w.noise('glass-tap', it.x, it.y - 30),
  paint(b, x, y, u) {
    b.d(ink, x - 2, y - 24, 4, 24)
    b.d('#c98a5b', x - 1, y - 24, 2, 23)
    b.d(ink, x - 7, y - 2, 14, 2)
    b.disk(ink, x, y - 32, 11)
    b.disk('#c98a5b', x, y - 32, 10)
    b.disk(ink, x, y - 32, 8)
    b.disk('#fff5d9', x, y - 32, 7)
    const a = 2.6 + 4.4 * bow(u)
    b.line(ink, x, y - 32, x + R(6 * Math.sin(a)), y - 32 - R(6 * Math.cos(a)), 1)
    b.d('#cf554a', x - 1, y - 33, 2, 2)
  },
})

// ---- 2, The Serial

const bottles = relic({
  id: 'milk',
  page: 'serial',
  w: 26,
  h: 20,
  layer: -1,
  word: prompts.touch,
  lasts: 1.2,
  // Each time another one of the three, each as full as it sounds.
  does: (it, w) => void w.play(it, (it.times * 2) % 6, { name: 'glass-note', up: 20 }),
  paint(b, x, y, u, it) {
    for (const [n, full] of [9, 5, 2].entries()) {
      const up = u && it.times % 3 === n ? R(3 * bow(u * 2)) : 0
      const v = x - 9 + n * 9
      b.d(ink, v - 4, y - 13 - up, 8, 13)
      b.d(ink, v - 3, y - 18 - up, 6, 6)
      b.d('#99e3ca', v - 3, y - 12 - up, 6, 11)
      b.d('#fff5d9', v - 3, y - 1 - full - up, 6, full)
      b.d('#cf554a', v - 2, y - 19 - up, 4, 2)
    }
  },
})

/** The trunk in the attic. Whatever lives in it does not want to be aired. */
const trunk = relic({
  id: 'trunk',
  page: 'serial',
  w: 36,
  h: 24,
  layer: -1,
  word: prompts.open,
  lasts: 2.2,
  opens: 40,
  does: (it, w) => void w.noise('creak', it.x, it.y - 14),
  paint(b, x, y, u) {
    const lid = R(9 * bow(u))
    b.d(ink, x - 18, y - 16, 36, 16)
    b.d('#8d4a4c', x - 17, y - 15, 34, 14)
    for (const v of [-12, 9]) b.d('#d9b45c', x + v, y - 15, 3, 14)
    if (lid) {
      b.d(ink, x - 16, y - 16 - lid, 32, lid)
      for (const v of [-6, 4]) b.d('#fff3bb', x + v, y - 13 - R(lid * 0.6), 3, 3)
    }
    b.d(ink, x - 18, y - 22 - lid, 36, 7)
    b.d('#c57351', x - 17, y - 21 - lid, 34, 5)
    b.d('#ffcc87', x - 17, y - 21 - lid, 34, 1)
  },
})

/** The clock both of them look at. It has only ever had one hour, and strikes it. */
const clock = relic({
  id: 'kitchen-clock',
  page: 'serial',
  w: 18,
  h: 26,
  free: true,
  layer: -4,
  reach: 10,
  word: prompts.wind,
  lasts: 1.8,
  does: (it, w) => void w.noise('clock', it.x, it.y - 12),
  paint(b, x, y, u) {
    const swing = R(3 * Math.sin(u * 4 * Math.PI))
    b.d(ink, x + swing - 1, y - 6, 3, 6)
    b.disk('#d9b45c', x + swing, y - 1, 2)
    b.d(ink, x - 9, y - 25, 19, 20)
    b.d('#a85c50', x - 8, y - 24, 17, 18)
    b.disk('#fff5d9', x, y - 15, 6)
    b.line(ink, x, y - 15, x, y - 19, 1)
    b.line(ink, x, y - 15, x + 2 + (u ? 1 : 0), y - 13, 1)
  },
})

// ---- 3, Nature

/** The camera of the one who whispers. It looks at whoever touches it. */
const camera = relic({
  id: 'hide-camera',
  page: 'nature',
  w: 26,
  h: 40,
  layer: -2,
  word: prompts.look,
  lasts: 1.6,
  does: (it, w) => void w.noise('lens-click', it.x, it.y - 30),
  paint(b, x, y, u) {
    for (const v of [-9, 0, 8]) b.line(ink, x, y - 24, x + v, y - 1, 3)
    const near = R(4 * bow(u))
    b.d(ink, x - 9, y - 37, 19, 14)
    b.d('#6aa36f', x - 8, y - 36, 17, 12)
    b.d('#99e3ca', x - 8, y - 36, 17, 1)
    b.d(ink, x + 9, y - 34, 5 + near, 8)
    b.d('#a9b8e0', x + 11 + near, y - 33, 2, 6)
    for (const v of [-7, -3, 2, 6]) b.line('#6aa36f', x + v, y - 37, x + v + 2, y - 42, 1)
    if (u && u < 0.6) b.d('#cf554a', x - 6, y - 34, 2, 2)
  },
})

/** Somebody small has an address here and does not get visitors. */
const hillock = relic({
  id: 'hillock',
  page: 'nature',
  w: 30,
  h: 12,
  layer: -1,
  word: prompts.knock,
  lasts: 2.2,
  does: (it, w) => void w.noise('mole', it.x, it.y - 6),
  paint(b, x, y, u) {
    const up = R(9 * bow(u))
    if (up > 1) {
      b.d(ink, x - 5, y - 9 - up, 10, up + 2)
      b.d('#8d9cc4', x - 4, y - 8 - up, 8, up + 1)
      b.d('#ed965b', x - 1, y - 6 - up, 3, 2)
      for (const v of [-3, 2]) b.d(ink, x + v, y - 7 - up, 1, 1)
    }
    for (let n = 0; n < 9; n++) b.d(n ? '#8d6a5c' : ink, x - 6 - n, y - 9 + n, 12 + 2 * n, 1)
    b.d('#c98a5b', x - 6, y - 8, 9, 1)
  },
})

const reeds = relic({
  id: 'reeds',
  page: 'nature',
  w: 34,
  h: 34,
  layer: 3,
  word: prompts.shake,
  lasts: 2,
  opens: 40,
  does: (it, w) => void w.noise('leaf', it.x, it.y - 10),
  // What flies out of them is a frog that thinks better of it.
  paint(b, x, y, u) {
    if (u) {
      const at = x - 14 + R(28 * u)
      const up = R(26 * bow(u))
      b.disk(ink, at, y - 6 - up, 6, 5)
      b.disk('#6aa36f', at, y - 6 - up, 5, 4)
      b.d('#fff3bb', at + 1, y - 11 - up, 2, 2)
    }
    for (let n = 0; n < 9; n++) {
      const off = u ? R(4 * Math.sin(u * 12 + n) * (1 - u)) : 0
      const tall = 18 + ((n * 7) % 15)
      b.line(n % 2 ? '#8fc48a' : '#6aa36f', x - 15 + n * 4, y - 1, x - 14 + n * 4 + off, y - tall, 2)
    }
  },
})

// ---- 4, The Quiz

const microphone = relic({
  id: 'microphone',
  page: 'quiz',
  w: 16,
  h: 40,
  layer: 0,
  word: prompts.tap,
  lasts: 1.4,
  // One, two.
  does: (it, w) => void w.noise('drum', it.x, it.y - 36, { soft: true }),
  paint(b, x, y, u) {
    b.d(ink, x - 6, y - 3, 13, 3)
    b.d(ink, x - 1, y - 34, 3, 32)
    b.d('#a9c0f2', x, y - 34, 1, 31)
    const nod = u ? R(2 * Math.sin(u * 4 * Math.PI)) : 0
    b.disk(ink, x + nod, y - 37, 5, 6)
    b.disk('#a9c0f2', x + nod, y - 37, 4, 5)
    for (const v of [-40, -37, -34]) b.d(ink, x - 3 + nod, y + v, 7, 1)
  },
})

const prizes = ['#cf554a', '#fff3bb', '#5fb3a5', '#ed965b', '#a9c0f2', '#d9b45c']
const wheel = relic({
  id: 'prize-wheel',
  page: 'quiz',
  w: 36,
  h: 48,
  layer: -3,
  word: prompts.turn,
  lasts: 3,
  busy: 0.95,
  opens: 44,
  does: (it, w) => void w.noise('ratchet', it.x, it.y - 28),
  // It always stops at the same colour. There are six of them, and it is never one she would have picked.
  paint(b, x, y, u, it) {
    b.line(ink, x, y - 28, x - 10, y, 4)
    b.line(ink, x, y - 28, x + 10, y, 4)
    b.disk(ink, x, y - 28, 18)
    const turn = (it.times - (u ? (1 - u) ** 2 : 0)) * 2 * Math.PI
    for (let n = 0; n < 36; n++) {
      const a = turn + (n * Math.PI) / 18
      const tone = prizes[Math.floor(n / 6)]
      b.line(tone, x, y - 28, x + R(15 * Math.cos(a)), y - 28 + R(15 * Math.sin(a)), 2)
    }
    b.disk(ink, x, y - 28, 3)
    b.disk('#fff3bb', x, y - 28, 2)
    b.d(ink, x - 3, y - 49, 7, 5)
    b.d('#ffcc87', x - 2, y - 48, 5, 3)
  },
})

const button = relic({
  id: 'stage-buzzer',
  page: 'quiz',
  w: 16,
  h: 30,
  layer: 0,
  word: prompts.press,
  lasts: 1,
  does(it, w) {
    const host = it.land.things.find((one) => one.name === 'quizmaster')
    w.call('wrong', it.x, it.y - 24, it, 120)
    if (host && w.awake.includes(host) && w.here(host)) w.say(people.quizmaster.buzzer, host)
  },
  paint(b, x, y, u) {
    b.d(ink, x - 2, y - 22, 5, 22)
    b.d('#a9c0f2', x - 1, y - 22, 1, 21)
    b.d(ink, x - 6, y - 2, 13, 2)
    const down = u && u < 0.4 ? 2 : 0
    b.disk(ink, x, y - 25 + down, 7, 5)
    b.disk(u ? '#fff3bb' : '#ed965b', x, y - 25 + down, 6, 4)
    b.d(ink, x - 8, y - 23, 17, 3)
  },
})

export const inHall = [
  at(70, 63, barrow),
  at(86, 67, umbrellas),
  at(90, 53, barometer),
  at(88, 75, bottles),
  at(70, 59, trunk),
  // The bed has never been a trampoline. Nobody has ever said so.
  at(75, 59, spring({ id: 'attic-bed', look: 'mattress', power: 4, page: 'serial', clears: 28 })),
  at(80, 64, clock),
  at(98, 75, camera),
  at(74, 75, hillock),
  at(68, 75, reeds),
  at(66, 73, microphone),
  at(79, 73, wheel),
  at(75, 73, button),
]
