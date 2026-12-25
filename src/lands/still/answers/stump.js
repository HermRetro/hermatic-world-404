import { at } from '../../kit/place.js'
import { mod } from '../../kit/numbers.js'
import { mousePoses } from '../../kit/parts/creatures/mouse.js'
import { answer } from '../parts/answer.js'
import { block, face, gold, ink, light, linen, R, rim, wood, worn } from '../look/tones.js'
import { burst, drifts, rings, wisp } from './draw.js'

// The inn in the stump, the cellar under it, and the mice, who have never moved out.

const pillow = answer({
  w: 24,
  h: 30,
  reach: 10,
  dx: -20,
  says: 'Shake',
  voice: 'cloth',
  draw: (b, x, y, age) =>
    drifts(b, x, y - 18, age, { n: 11, up: 34, wide: 60, tones: [linen, rim], long: 4 }),
})

// The book on the night table lies on its face. She may turn a page, and the page takes its time.
const book = answer({
  w: 16,
  h: 34,
  says: 'Turn',
  voice: 'paper',
  draw(b, x, y, age) {
    if (age < 0) return
    const [u, v] = [x, y - 20]
    b.d(ink, u - 9, v - 1, 19, 4)
    b.d(linen, u - 8, v - 1, 8, 2)
    b.d(linen, u + 1, v - 1, 8, 2)
    const turn = Math.min(1, age / 1.2)
    if (turn < 1) {
      const [px, py] = [R(8 * Math.cos(turn * Math.PI)), R(8 * Math.sin(turn * Math.PI))]
      b.line(ink, u, v - 1, u + px, v - 2 - py, 2)
      b.line(rim, u, v - 2, u + px, v - 2 - py, 1)
    }
  },
})

// Not everybody who sleeps here has paid.
const sleeper = answer({
  w: 18,
  h: 8,
  dx: 4,
  says: 'Look',
  voice: 'mouse',
  draw({ d }, x, y, age, it, w) {
    const breath = w.reduced ? 0 : Math.floor(it.land.kept.t * 1.2) % 2
    d(ink, x - 3, y - 6 - breath, 6, 4)
    d('#96747a', x - 2, y - 5 - breath, 4, 3)
    d('#e69468', x + 3, y - 4, 3, 1)
    if (age < 0 || age > 2.5) return
    d(ink, x - 5, y - 10, 9, 8)
    d('#96747a', x - 4, y - 9, 7, 6)
    for (const u of [-6, 2]) {
      d(ink, x + u, y - 13, 4, 4)
      d('#e69468', x + u + 1, y - 12, 2, 2)
    }
    for (const u of [-3, 1]) d(age < 1.2 ? rim : ink, x + u, y - 8, 1, 2)
  },
})

const stand = answer({
  w: 22,
  h: 40,
  dx: 10,
  says: 'Pull',
  voice: ['pop', 'flap'],
  // The wrong one: it opens where it stands.
  draw({ d }, x, y, age) {
    if (age < 0 || age > 6) return
    const wide = R(24 * Math.min(1, age * 6) * (age > 5 ? 6 - age : 1))
    const top = y - 58
    d(ink, x, top, 2, 32)
    for (let v = 0; v < 13; v++) {
      const half = R(wide * Math.sqrt(1 - ((12 - v) / 13) ** 2))
      d(ink, x - half - 1, top + v, 2 * half + 3, 1)
      for (let u = -half; u <= half; u++)
        d(Math.floor((u + 40) / 8) % 2 ? '#a45658' : '#c57351', x + u, top + v, 1, 1)
    }
    for (let u = -wide; u < wide; u += 8) d(ink, x + u + 3, top + 12, 3, 1)
    d(light, x - R(wide * 0.5), top + 3, 5, 1)
  },
})

const desk = answer({
  w: 16,
  h: 40,
  dx: -8,
  says: 'Ring',
  voice: 'handbell',
  // Nobody comes. Far below somebody drops a spoon.
  draw(b, x, y, age, it) {
    rings(b, x - 2, y - 32, age, { r: 9 })
    if (age > 1 && it.told !== it.times) it.told = it.times
  },
  lives(it, w) {
    if (it.touched === null || it.answered === it.times || w.time - it.real < 1.1) return
    it.answered = it.times
    w.noise('spoon', it.x, it.y + 120, { quiet: true })
  },
})

const keys = answer({
  w: 18,
  h: 60,
  dx: 12,
  reach: 10,
  says: 'Touch',
  voice: ['coin', 'chain'],
  draw({ d }, x, y, age, it, w) {
    if (age < 0) return
    const sway = w.reduced ? 2 : R(4 * Math.exp(-age * 0.5) * Math.sin(age * 7))
    for (const [u, v] of [
      [-10, -66],
      [-1, -66],
      [-10, -56],
      [8, -56],
    ]) {
      d(ink, x + u + sway - 2, y + v + 1, 5, 8)
      d(light, x + u + sway - 1, y + v + 2, 3, 2)
      d(gold, x + u + sway, y + v + 4, 1, 4)
    }
  },
})

// ---- the cellar

const cask = (n, voice) =>
  answer({
    w: 40,
    h: 40,
    says: 'Knock',
    voice,
    draw(b, x, y, age) {
      rings(b, x, y - 36, age, { r: 20 + n * 4, tone: '#c57351' })
      burst(b, x, y - 66, age, {
        n: 6,
        up: 5,
        wide: 60,
        floor: 62,
        tones: [worn, '#7e6258'],
        large: 1,
        salt: n,
      })
    },
  })

// Every bottle has its own note, and she always blows on the next one.
const bottles = answer({
  w: 50,
  h: 50,
  dx: 8,
  says: 'Blow',
  does: (it, w) => w.play(it, [0, 2, 4, 5, 7][(it.times - 1) % 5], { name: 'pluck', up: 30, range: 60 }),
  draw(b, x, y, age, it) {
    if (age < 0) return
    const n = (it.times - 1) % 5
    rings(b, x - 20 + n * 10, y - 35, age, { r: 5 })
  },
})

const apron = answer({
  w: 20,
  h: 30,
  says: 'Shake',
  voice: 'cloth',
  draw: (b, x, y, age) =>
    drifts(b, x, y - 22, age, { n: 14, up: 16, wide: 44, falls: 4, tones: [linen, worn], long: 2 }),
})

const wick = answer({
  free: true,
  w: 16,
  h: 50,
  reach: 10,
  says: 'Blow',
  voice: 'puff',
  // It leans over, and comes up again. This one is not for going out.
  draw(b, x, y, age, it, w) {
    if (age < 0 || age > 1.6) return
    const lean = w.reduced ? 2 : R(5 * Math.exp(-age * 2) * Math.cos(age * 9))
    b.d(light, x + lean, y - 57, 3, 2)
    wisp(b, x + 1, y - 60, age, { high: 14, lasts: 1.6 })
  },
})

// ---- the mice

// They run backwards as everything runs backwards here, tail first, and stand in the middle of a step while she does.
const lap = 6
export const runner = (from, to, off = 0) =>
  answer({
    w: 12,
    h: 9,
    says: 'Whistle',
    voice: 'mouse',
    lives(it) {
      const t = it.land.kept.t + off
      const u = mod(t, 2 * lap)
      const way = u < lap ? u / lap : 2 - u / lap
      it.x = it.homeX + 16 * (to - from) * way
      it.dir = u < lap ? -1 : 1
      if (to < from) it.dir = -it.dir
    },
    draw(b, x, y, age, it) {
      // Called, it sits up and looks for who it was.
      const pose = age >= 0 && age < 1.5 ? 2 : mod(Math.floor((it.land.kept.t + off) * 7), 2)
      mousePoses[pose](b, x, y, it.dir)
      if (it.cheese) {
        b.d(ink, x - it.dir * 9 - 2, y - 6, 5, 5)
        b.d(light, x - it.dir * 9 - 1, y - 5, 3, 3)
      }
    },
  })

const crate = answer({
  w: 18,
  h: 16,
  says: 'Look',
  voice: ['wood', 'cat'],
  draw(b, x, y, age) {
    block(b, x - 9, y - 13, 18, 12, wood, face, light)
    for (const v of [9, 5]) b.d(ink, x - 9, y - v, 18, 1)
    // Two eyes between the boards. They are not a mouse's.
    if (age >= 0 && age < 3 && !(age > 1.4 && age < 1.7))
      for (const u of [-4, 2]) b.d(rim, x + u, y - 8, 2, 2)
  },
})

export const underTheTower = [
  at(30, 55, pillow),
  at(33, 55, book),
  at(28, 55, sleeper),
  at(28, 65, stand),
  at(45, 65, desk, keys),
  at(49, 74, cask(0, 'hollow')),
  at(58, 74, cask(1, 'heave')),
  at(31, 73, bottles),
  at(28, 73, apron),
  at(35, 73, wick),
  at(41, 65, runner(41, 47)),
  at(40, 73, { ...runner(40, 44, 3), cheese: true }),
  at(61, 73, crate),
]
