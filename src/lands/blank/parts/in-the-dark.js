// What answers behind the page and at the back of the big words.
import { at } from '../../kit/place.js'
import { emit } from '../../../lighting/lights.js'
import { across, down, fold, opposite, stamp } from '../look/places.js'
import { swing, touch } from './touch.js'
import { prompts } from '../../words.js'

// ---- the flowers in the thick of the book have lost their colours, but they remember them by lantern light

const colours = {
  poppy: ['#c4545c', '#f2a08a', '#ffcc87'],
  fern: ['#4f8a5f', '#8fbf74', '#d9e08a'],
  ginkgo: ['#d9a24e', '#ffd36e', '#fff3bb'],
}
const blooms = [
  { id: 'poppy', col: 94, row: 48, dy: -46 },
  { id: 'fern', col: 89, row: 52, dy: -40 },
  { id: 'ginkgo', col: 96, row: 54, dy: -20 },
  { id: 'ginkgo', col: 78, row: 58, dy: -20 },
]
const flowers = {
  always: true,
  layer: 2,
  start: (it) => (it.lit = blooms.map(() => 0)),
  step(it, w, dt) {
    const h = w.hero
    const { cloak } = it.land.state
    if (h.x > fold) return
    blooms.forEach((one, n) => {
      const near =
        cloak?.on && cloak.held > 0.4 && Math.hypot(across(one.col) + 8 - h.x, down(one.row) - h.y) < 170
      const was = it.lit[n]
      it.lit[n] = Math.max(0, Math.min(1, was + (near ? dt / 1.5 : -dt / 5)))
      if (!was && it.lit[n]) w.noise('gleam-light', across(one.col), down(one.row), { volume: 0.4 })
    })
  },
  // The bloom opens in small dots of colour, from the heart outwards.
  paint(it, b) {
    blooms.forEach((one, n) => {
      const u = it.lit[n]
      if (!u) return
      const [x, y] = [across(one.col) + 8, down(one.row) + one.dy + 12]
      const tones = colours[one.id]
      for (let k = 0; k < Math.round(46 * u); k++) {
        const a = k * 2.39996
        const r = 3.1 * Math.sqrt(k)
        b.d(
          tones[k < 8 ? 2 : k % 3 ? 0 : 1],
          x + Math.round(r * Math.cos(a)),
          y + Math.round(r * 0.9 * Math.sin(a)),
          2,
          2,
        )
      }
      emit(b.ctx, x, y, 30, tones[1], 0.3 * u)
    })
  },
}

// ---- a hole here is a hole there: through the missing tooth of the Stamp daylight comes in behind

const daylight = {
  layer: -3,
  paint(it, b, w) {
    if (w.found.has('home:blank-1')) return
    const [x, y] = [across(opposite(stamp.left)), down(stamp.top)]
    b.d('#5d5c84', x, y, 16, 16)
    b.d('#fffdf2', x + 1, y + 1, 14, 14)
    emit(b.ctx, x + 8, y + 8, 34, '#fff3bb', 0.6)
  },
}

// Behind the Stamp the paper is thin. Tapped from here, whoever lives in the printed lake is a bump in it.
const bump = touch({
  id: 'back-of-stamp',
  verb: prompts.tap,
  sound: 'plate',
  lasts: 1.3,
  after: (it, w) => w.noise('drip', it.x, it.y + 40, { volume: 0.4 }),
  paint(b, x, y, u) {
    if (u === null) return
    const [fx, fy] = [x - 22 + Math.round(44 * u), y + 50 - Math.round(24 * Math.sin(u * Math.PI))]
    b.d('#3b4170', fx - 5, fy - 3, 10, 6)
    b.d('#8f8c94', fx - 4, fy - 3, 8, 1)
    b.d('#3b4170', fx + 5, fy + (u < 0.5 ? 1 : -3), 3, 3)
  },
})

// The sheet has been mended once, and the end of the thread still hangs out. It comes, a little more each time,
// and then all of it wants to go back in.
const longest = 5
const thread = touch({
  id: 'thread',
  verb: prompts.pull,
  sound: 'rope',
  lasts: 0.7,
  h: 40,
  then(it, w) {
    it.out = ((it.out ?? 0) + 1) % (longest + 1)
    if (!it.out) w.noise('line-twang', it.x, it.y - 30)
  },
  paint(b, x, y, u, w, it) {
    const { out = 0 } = it
    const from = out ? out - 1 : longest
    const long = 14 + Math.round(9 * (from + (out - from) * (u ?? 1)))
    for (const v of [0, 5, 10, 15]) b.line('#77768a', x - 4 + v * 2, y - 47, x + v * 2, y - 41, 1)
    for (let v = 0; v < long; v++) {
      const low = Math.min(v, 42)
      const aside = v > 42 ? v - 42 : Math.round(2 * Math.sin(v * 0.22 + long))
      b.d('#c4545c', x - 3 + aside, y - 43 + low, v > 42 ? 1 : 2, 1)
    }
  },
})

// ---- the planks and what is under them

// A tin somebody painted the big words with. It is gold, and it is not dry either.
const gold = touch({
  id: 'gold-paint',
  verb: prompts.touch,
  sound: 'ink-bubble',
  lasts: 0.9,
  h: 14,
  then: (it, w, h) => Object.assign(it, { left: 14, last: h.x, prints: [] }),
  paint(b, x, y, u, w, it) {
    const dip = u === null ? 0 : Math.round(4 * Math.sin(u * Math.PI))
    b.d('#1b1430', x - 7, y - 12, 14, 12)
    b.d('#6d3945', x - 6, y - 10, 12, 9)
    b.d('#8a4a50', x - 6, y - 10, 3, 9)
    b.d('#ffbf73', x - 6, y - 12, 12, 2)
    b.d('#fff3bb', x - 5, y - 12, 4, 1)
    b.d('#ffbf73', x + 3, y - 10, 2, 5)
    b.line('#1b1430', x + 1, y - 12 + dip, x + 7, y - 25 + dip, 3)
    b.line('#c57351', x + 1, y - 13 + dip, x + 7, y - 25 + dip, 1)
    for (const { x: px, y: py, dir } of it.prints ?? []) {
      b.d('#ffbf73', dir > 0 ? px - 1 : px - 3, py, 4, 1)
      b.d('#ffecad', dir > 0 ? px + 2 : px - 3, py, 1, 1)
    }
  },
})
const goldSteps = {
  always: true,
  step(it, w) {
    const tin = it.land.things.find((other) => other.id?.endsWith('gold-paint'))
    const h = w.hero
    if (!tin?.left || !h.ground || Math.abs(h.x - tin.last) < 15) return
    tin.prints.push({ x: Math.round(h.x), y: Math.round(h.y), dir: Math.sign(h.x - tin.last) })
    Object.assign(tin, { last: h.x, left: tin.left - 1 })
  },
}

// It shows where down is. Pushed, it takes its time to remember.
const plumb = (id) =>
  touch({
    id,
    verb: prompts.push,
    sound: 'creak',
    lasts: 5,
    h: 40,
    paint(b, x, y, u) {
      const lean = 13 * swing(u, 4)
      const top = y - 66
      for (let v = 0; v < 48; v += 1) b.d('#8f8c94', x + Math.round((lean * v) / 48), top + v, 1, 1)
      const [px, py] = [x + Math.round(lean), top + 48]
      b.d('#1b1430', px - 4, py, 9, 7)
      b.d('#d48a3f', px - 3, py + 1, 7, 5)
      b.d('#ffcc87', px - 3, py + 1, 2, 4)
      for (let n = 0; n < 5; n++)
        b.d(n ? '#98544e' : '#1b1430', px - 3 + n, py + 6 + n, 7 - 2 * Math.min(3, n), 1)
    },
  })

export const inTheDark = [
  at(89, 52, { kind: flowers, id: 'flowers', free: true, w: 420, h: 160 }),
  at(opposite(stamp.left), stamp.top, { kind: daylight, id: 'daylight', free: true, w: 16, h: 16 }),
  at(56, 36, bump),
  at(65, 55, thread),
]
export const atTheWords = [
  at(187, 39, gold, { kind: goldSteps, id: 'gold-steps', free: true }),
  at(180, 43, plumb('plumb')),
  at(12, 43, plumb('plumb-west')),
]
