import { ink, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { still } from '../../paint/decor.js'
import { ring, rising } from '../../paint/oldpage.js'
import { colorOf, lengthOf } from '../../tunes.js'

const R = Math.round
const S = Math.sin

const conch = still(44, 46, ({ d, disk, rock }) => {
  rock(22, 45, 17, 13)
  // The shell winds in on itself, lighter with every turn.
  /** @type {[number, number, number, string][]} */
  const turns = [
    [20, 21, 15, ink],
    [20, 21, 14, '#7a4d5e'],
    [18, 19, 11, '#a96a68'],
    [17, 18, 9, ink],
    [17, 18, 8, '#c98a78'],
    [16, 17, 5, ink],
    [16, 17, 4, '#ffcc87'],
  ]
  for (const [x, y, r, color] of turns) disk(color, x, y, r, R(r * 0.92))
  for (const [x, y] of [
    [8, 9],
    [15, 5],
    [24, 6],
    [5, 18],
  ]) {
    d(ink, x - 1, y - 2, 5, 5)
    d('#e8b08d', x, y - 1, 2, 3)
  }
  disk(ink, 33, 25, 8, 11)
  disk('#e8b08d', 33, 25, 7, 10)
  disk('#5b2f4a', 34, 25, 5, 8)
  disk('#2a1938', 35, 26, 3, 6)
  d(cream, 28, 17, 2, 7)
})

/**
 * A big shell that says again what it heard, `delay` seconds later and `range`
 * pixels far. Shells pass a sound on from one to the next, but never back.
 * Blowing into it brings back the last thing it heard.
 */
export function echo({ delay = 1.4, range = 420, ...rest } = {}) {
  return { kind: echoing, delay, range, w: 34, h: 40, ...rest }
}

const passed = (it, by) => {
  for (let one = by; one; one = one.from) if (one === it) return true
  return false
}

const echoing = {
  layer: -1,
  keen: 60,
  start(it) {
    it.last = null
    it.from = null
    it.due = 0
  },
  prompt: () => 'Blow',
  use(it, w) {
    it.from = null
    w.call(it.last ?? 'whistle', it.x, it.y - 24, it, it.range)
    it.said = w.time
    return 'operate'
  },
  hear(it, w, { name, by }) {
    if (it.due || passed(it, by)) return
    it.last = name
    it.from = by?.kind === echoing ? by : null
    it.due = w.time + it.delay
  },
  step(it, w) {
    if (!it.due || w.time < it.due) return
    it.due = 0
    it.said = w.time
    w.call(it.last, it.x, it.y - 24, it, it.range)
  },
  paint(it, b, w) {
    conch(b.ctx, it.x, it.y + 1)
    const { d } = b
    const x = R(it.x)
    const y = R(it.y)
    if (it.due) {
      // The sound runs round inside, from the mouth to the middle.
      const u = 1 - (it.due - w.time) / it.delay
      for (let i = 0; i < 4; i++) {
        const a = (u * 1.6 - i * 0.05) * 2 * Math.PI
        const r = 12 * (1 - 0.7 * u)
        d(colorOf(it.last), x - 4 + r * Math.cos(a), y - 26 + r * S(a), 2, 2)
      }
      emit(b.ctx, x, y - 24, 26, colorOf(it.last), 0.5)
    }
  },
  near(it, b, w) {
    const age = w.time - (it.said ?? -9)
    if (age > lengthOf(it.last ?? '') + 1) return
    const color = colorOf(it.last ?? '')
    if (w.reduced ? age < 0.8 : age < 0.9)
      ring(b, it.x + 12, it.y - 20, w.reduced ? 40 : it.range * (age / 0.9), color)
    if (it.last) rising(b, it.last, it.x + 14, it.y - 32, age, w.reduced)
  },
}
