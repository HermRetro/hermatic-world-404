import { still } from '../../kit/paint/decor.js'
import { prompts } from '../../words.js'
import { phrases, waltzed } from '../../sound/phrases.js'
import { brass, ink, slab, wood } from '../furniture/piece.js'

// The piano of the fourth floor, on the rubble where it came down. Each time E is pressed it knows one more note of
// the waltz. After six of them somebody else plays the left hand. And when she has gone a few steps away it goes on
// alone, and stops the moment she turns round to it.
const R = Math.round
const tune = [phrases[2], phrases[0]].flatMap((one) => {
  const { notes } = waltzed(one)
  return Object.keys(notes)
    .map(Number)
    .sort((a, b) => a - b)
    .map((at) => notes[at])
})
const pace = 0.42
const [wide, tall] = [66, 46]
const keys = 17
const shelf = 24

const body = still(wide, tall + 4, ({ d, line }, w, h) => {
  // It leans a little; three books hold up the corner whose foot is gone.
  for (const [n, c] of ['#5f7478', '#8a4a5b', '#4d5a78'].entries()) {
    d(ink, w - 15 + n, h - 4 - n * 3, 13, 4)
    d(c, w - 14 + n, h - 3 - n * 3, 11, 2)
  }
  d(ink, 3, h - 6, 8, 6)
  d(wood[1], 4, h - 6, 6, 5)
  slab({ d }, 2, 4, w - 4, h - 11, ['', '#2b1c36', '#41234b', '#694459'])
  // Behind the broken panel are its strings, all but four.
  d(ink, 8, 9, 34, 12)
  d('#2a2140', 9, 10, 32, 10)
  for (let u = 11; u < 40; u += 2) if (u % 13) d(brass[2], u, 10, 1, 10)
  line(brass[3], 23, 19, 30, 13)
  d(wood[1], 44, 9, 15, 11)
  d(wood[2], 44, 9, 15, 1)
  // Two brackets for candles, one candle.
  for (const u of [45, 57]) d(brass[3], u, 7, 3, 2)
  d('#fbeadb', 46, 2, 2, 5)
  d(ink, 0, shelf - 1, w, 9)
  d(wood[2], 1, shelf, w - 2, 7)
  d(wood[3], 1, shelf, w - 2, 1)
  d(brass[2], 20, h - 9, 3, 3)
  d(brass[2], 27, h - 9, 3, 3)
})

const kind = {
  layer: -1,
  // Whatever else is near comes first.
  first: () => -4,
  start(it) {
    it.n = 0
    it.down = []
    it.alone = -1
    it.next = 0
  },
  prompt: (it, w) => (w.hero.ground ? prompts.tap : null),
  use(it, w) {
    const at = it.n % tune.length
    strike(it, w, tune[at], 1)
    if (it.n >= 6) it.left = { at: w.time + pace / 2, step: tune[at] - (it.n % 3 ? 5 : 7) }
    it.n++
    it.alone = -1
    return 'operate'
  },
  step(it, w) {
    const { hero } = w
    if (it.left && w.time >= it.left.at) {
      strike(it, w, it.left.step, 0.6)
      it.left = null
    }
    const dx = hero.x - it.x
    const looks = dx * hero.dir < 0
    if (it.n < 6 || it.alone === 0) return
    if (it.alone < 0) {
      if (Math.abs(dx) > 90 && !looks) [it.alone, it.next] = [tune.length, w.time + 1.2]
      return
    }
    if (looks) {
      it.alone = 0
      it.n = Math.min(it.n, 5)
      return
    }
    if (w.time < it.next) return
    strike(it, w, tune[(it.n + tune.length - it.alone) % tune.length], 0.7)
    it.next = w.time + pace * (it.alone % 3 ? 1 : 2)
    it.alone--
  },
  paint(it, { ctx, d }, w) {
    const [x, y] = [R(it.x) - wide / 2, R(it.y) - tall]
    body(ctx, it.x, it.y)
    for (let n = 0; n < keys; n++) {
      const pressed = it.down.some((one) => one.key === n && w.time - one.at < 0.25) ? 1 : 0
      d(ink, x + 6 + n * 3, y + shelf + 1, 3, 4)
      // Two keys are gone.
      if (n === 4 || n === 13) continue
      d(pressed ? '#ffcc87' : '#e9dcc6', x + 6 + n * 3, y + shelf + 1 + pressed, 2, 3)
    }
  },
}

function strike(it, w, note, volume) {
  it.down = [...it.down.slice(-3), { key: (((note + 7) % keys) + keys) % keys, at: w.time }]
  w.noise('pluck', it.x, it.y - 24, { note, volume })
}

export const piano = (options) => ({ kind, w: wide, h: tall, era: 'now', ...options })
