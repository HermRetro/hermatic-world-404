import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { prompts } from '../../words.js'

// Down the whole train goes the heating. Whoever knocks on it is answered from farther along, after a moment, and
// always with one knock more.
const [wide, high] = [78, 26]
const between = 0.42
const forgets = 1.1
const most = 6

const pipe = still(wide, high, ({ d, disk }, w, h) => {
  for (const y of [2, h - 7]) {
    d(ink, 0, y - 1, w, 6)
    d('#a5643c', 0, y, w, 4)
    d('#ffcc87', 0, y, w, 1)
  }
  for (let x = 8; x < w; x += 11) {
    d(ink, x - 1, 0, 8, h - 1)
    d('#7c4650', x, 1, 6, h - 3)
    d('#d4825f', x, 1, 2, h - 3)
  }
  disk(ink, w - 5, 4, 5)
  disk('#c75b55', w - 5, 4, 4)
})

const kind = {
  layer: -2,
  reach: 26,
  start(it) {
    it.knocks = it.owed = it.shaken = 0
    it.wait = 0
  },
  prompt: (it) => (it.owed || it.knocks >= most ? null : prompts.knock),
  use(it, w) {
    it.knocks++
    it.wait = forgets
    it.shaken = 0.25
    w.call('knock', it.x, it.y - 12, it, 160)
    return 'operate'
  },
  step(it, w, dt) {
    it.shaken = Math.max(0, it.shaken - dt)
    if (!it.knocks && !it.owed) return
    it.wait -= dt
    if (it.wait > 0) return
    if (!it.owed) {
      it.owed = it.knocks + 1
      it.knocks = 0
    }
    it.owed--
    it.wait = between
    it.shaken = 0.18
    // It comes from the carriages toward the engine, along the iron.
    w.noise('knock', it.x + 300, it.y - 12, { range: 700, volume: 0.6 })
    w.puff({
      x: it.x + wide / 2 - 5,
      y: it.y - high + 2,
      vy: -14,
      spread: 12,
      count: 2,
      life: 0.7,
      colors: ['#c9b8c0', '#8993ae'],
    })
  },
  paint(it, { ctx, d }, w) {
    const jolt = it.shaken > 0 && !w.reduced ? Math.round(Math.sin(it.shaken * 60)) : 0
    pipe(ctx, it.x, it.y + jolt)
    if (it.shaken > 0) d('#fff3bb', it.x + wide / 2 - 7, it.y - high + 2 + jolt, 4, 2)
  },
}

export const heating = (col, dx = 0) =>
  at(col, 33, { kind, id: 'pipe-' + col, era: 'now', free: true, dx, w: wide, h: high })
