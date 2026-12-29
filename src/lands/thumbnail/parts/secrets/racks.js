import { ink, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { done } from '../../../kit/parts/finds/done.js'
import { ring } from '../../../kit/ring.js'
import { clear, dotted, last } from '../dotted.js'

// Five bottle racks in the cellar. On the post of each is a dot, lower or higher, and that is how high its
// bottles sound. Whoever knocks them from low to high has Luz's Tuesday blue in one chord, and the third rack has
// always hung a little loose.
const R = Math.round
/** @type {[string, string][]} */
const glass = [
  ['#24607f', '#6fb6bd'],
  ['#2f6f7d', '#99e3ca'],
  ['#33507c', '#8fb3d8'],
  ['#1f5570', '#a5f3ee'],
  ['#3d6a86', '#d6f0e0'],
]
const wood = ['#3a2a4a', '#5d4a63', '#8d7088']
const [wide, tall] = [26, 46]
const slides = 22

const bottle = (d, x, y, high, [dark, light]) => {
  d(ink, x, y - high, 7, high)
  d(ink, x + 1, y - high - 4, 5, 5)
  d(dark, x + 1, y - high + 1, 5, high - 2)
  d(dark, x + 2, y - high - 3, 3, 4)
  d(light, x + 1, y - high + 2, 1, high - 5)
  d(light, x + 2, y - high - 3, 1, 2)
}
const drawing = (n) =>
  dotted(
    wide,
    tall,
    ({ d }) => {
      for (const x of [0, wide - 5]) {
        d(ink, x, 0, 5, tall)
        d(wood[1], x + 1, 1, 3, tall - 1)
        d(wood[2], x + 1, 1, 1, tall - 1)
      }
      for (const [row, y] of [15, 30, 45].entries()) {
        d(ink, 0, y - 1, wide, 3)
        d(wood[2], 1, y - 1, wide - 2, 1)
        for (const k of [0, 1])
          if ((row * 2 + k + n) % 5 !== 4)
            bottle(d, 5 + k * 8, y - 1, 7 + ((row + k + n) % 3) * 1, glass[(n + row + k) % 5])
      }
    },
    3,
  )
const drawings = new Map()

const sung = (it, w) => w.on(it.land, 'bottles')
const all = (it) => it.land.things.filter((one) => one.kind === kind)

const kind = {
  layer: -2,
  reach: 10,
  touchedBy: { fork: true, bobbin: true },
  toolPoint: (it) => ({ x: it.x, y: it.y - 20 }),
  start(it, w) {
    it.struck = -9
    if (it.loose && w.on(it.land, 'rack')) it.x = it.homeX + slides
  },
  // What hung behind it goes first.
  first: (it, w) => (it.loose && w.on(it.land, 'rack') ? last() : 0),
  prompt: () => 'Knock',
  use(it, w) {
    if (it.loose && !w.on(it.land, 'rack')) {
      w.set(it.land, 'rack', true, true)
      w.noise('scrape', it.x, it.y - 10)
    }
    strike(it, w)
    if (sung(it, w)) {
      for (const one of all(it)) if (one !== it) one.due = w.time + 0.16 * one.height
      return 'operate'
    }
    const heard = (it.land.state.knocked ??= [])
    if (it.height === heard.length + 1) heard.push(it.height)
    else it.land.state.knocked = it.height === 1 ? [1] : []
    if (heard.length === 5) chord(it, w)
    return 'operate'
  },
  step(it, w, dt) {
    if (it.loose && w.on(it.land, 'rack'))
      it.x = Math.min(it.homeX + slides, it.x + (w.reduced ? slides : 60 * dt))
    if (!it.due || w.time < it.due) return
    it.due = 0
    strike(it, w)
  },
  // They have been humming to themselves ever since, for whoever listens with the handheld.
  hum: (it, w) => (sung(it, w) ? { name: 'glass-note', loud: 0.6 } : null),
  paint(it, b, w) {
    const { height, n } = it
    if (!drawings.has(n)) drawings.set(n, drawing(n))
    const age = w.time - it.struck
    const shake = w.reduced || age > 0.5 ? 0 : R(1.4 * Math.sin(age * 34) * (1 - age * 2))
    const x = R(it.x) + shake
    const y = R(it.y)
    // Something orange looks out behind the loose one.
    if (it.loose && !w.on(it.land, 'rack')) {
      b.d('#ee9b68', x + 13, y - 20, 4, 6)
      b.d(peach, x + 13, y - 20, 4, 1)
    }
    drawings.get(n)(b.ctx, x, y, clear(w, it))
    const glow = Math.max(0, 1 - age / 1.4)
    if (glow || sung(it, w)) emit(b.ctx, x, y - 24, 34, 0x8fe0e8, 0.25 + glow * 0.6)
    // The brass stud survives the dark. It stays lit for as long
    // as the bottles remember the right order.
    const held = sung(it, w) || it.land.state.knocked?.includes(height)
    const stud = x + wide / 2 - 5
    const level = y - 5 - height * 8
    b.d(ink, stud - 1, level - 1, 7, 7)
    b.d(held ? '#82e3cf' : peach, stud, level, 5, 5)
    b.d(held ? cream : '#a65444', stud + 1, level + 1, 3, 3)
    if (held) b.d('#82e3cf', x - 8, y - 45, 15, 2)
    if (age < 0.9) {
      const v = y - 51 - (w.reduced ? 0 : R(6 * age))
      for (let k = 0; k < height; k++) b.d(cream, x - 2 * height + k * 4, v, 3, 3)
    }
  },
}

function strike(it, w) {
  it.struck = w.time
  w.play(it, it.height - 6, { name: 'glass-note', color: '#99e3ca' })
}

function chord(it, w) {
  for (const one of all(it)) {
    one.due = w.time + 0.5 + 0.16 * one.height
    ring(w, it.land, one.x, one.y - 24, { color: '#99e3ca', to: 30, lasts: 1.4 })
  }
  done(w, it, { sets: 'bottles', y: it.y - 24 })
  it.then?.(w, it)
}

/**
 * One of the five. `height` 1 to 5 is its note, `n` tells it from the others, `loose` slides aside when it is
 * knocked, for good; `then(w, it)` once all have been heard from low to high.
 *
 * @param {{ id: string, height: number, n: number, loose?: boolean, [more: string]: any }} options
 */
export const rack = (options) => ({ kind, w: wide - 4, h: tall, free: true, ...options })

/** Bottles behind a wall ring very faintly for whoever is quiet, until what lies among them is found. */
export const behindTheWall = (options) => ({
  w: 16,
  h: 24,
  free: true,
  kind: {
    start: (it) => (it.wait = 1),
    step(it, w, dt) {
      const h = w.hero
      if (w.found.has(it.until) || w.quiet < 0.9 || Math.hypot(h.x - it.x, h.y - it.y) > 130)
        return void (it.wait = Math.max(it.wait, 0.6))
      it.wait -= dt
      if (it.wait > 0) return
      it.turn = ((it.turn ?? 0) + 1) % 3
      it.wait = it.turn ? 0.5 : 3.2
      w.noise('glass-note', it.x, it.y - 12, { note: [2, -1, 4][it.turn], volume: 0.5, quiet: true })
      ring(w, it.land, it.x, it.y - 14, { from: 2, to: 13, lasts: 1.2, color: '#99e3ca' })
    },
  },
  ...options,
})
