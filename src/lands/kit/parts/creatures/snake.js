import { mood, since, pleases, startling } from './being.js'
import { animal, blinks } from './manners.js'
import { ink, peach, cream } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { drawSquare } from '../squares/faces.js'
import { pictureOf } from '../squares/listed.js'
import { loose } from './mouths.js'
import { renamed } from '../../renamed.js'

// The oldest game on any telephone, still going. It never slides: a square is
// taken from its tail and put down before its head, so whoever stands on it stands
// on something that does not move, until it is the tail.

const kind = animal('snake', {
  layer: 1,
  // It is as long as its road, so its own middle says little about where it is.
  always: true,
  start(it) {
    it.cells = road(it)
    it.long = it.length
    it.head = it.long - 1
    it.way = 1
    it.balked = 0
    mood(it, 'crawl')
  },
  hear(it, w, { name }) {
    if (pleases(it, name)) mood(it, 'sleep')
    else if (startling.has(name) && it.mood === 'sleep') mood(it, 'crawl')
  },
  box: (it) => {
    const boxes = []
    for (let n = 0; n < it.long; n++) {
      const [x, y] = body(it, n)
      boxes.push({ left: x - size / 2, right: x + size / 2, top: y - size, bottom: y })
    }
    return boxes
  },
  step(it, w) {
    if (it.mood === 'sleep') return
    if (it.fear === 1) it.moodAt = it.clock
    if (since(it) < it.period) return
    it.moodAt = it.clock
    advance(it, w)
  },
  paint(it, b, w, t) {
    for (let n = it.long - 1; n >= 0; n--) {
      const [x, y] = body(it, n)
      // The next to go comes loose a moment before.
      const loosened = n === it.long - 1 && it.mood === 'crawl' && since(it) > it.period * 0.6
      b.d(ink, x - 9, y - size - 1, 18, 18)
      const face = it.made[n % it.made.length]
      const top = y - size + (loosened ? 1 : 0)
      drawSquare(b.ctx, face, x - size / 2, top, pictureOf(w, face))
      if (loosened) b.d(cream, x - 8, y - size - 1, 16, 1)
    }
    face(it, b, w, t)
  },
})

function road({ path, homeX, homeY }) {
  const cells = [[homeX, homeY]]
  let [c, r] = [0, 0]
  for (const [C, R] of path)
    while (c !== C || r !== R) {
      if (c !== C) c += Math.sign(C - c)
      else r += Math.sign(R - r)
      cells.push([homeX + c * size, homeY + r * size])
    }
  return cells
}

const around = (it, n) => {
  const all = it.cells.length
  return it.loop ? ((n % all) + all) % all : Math.max(0, Math.min(all - 1, n))
}
/** The place of its square number `n`, counted from the head. */
const body = (it, n) => it.cells[around(it, it.head - n * it.way)]

function advance(it, w) {
  const next = it.head + it.way
  if (!it.loop && (next < 0 || next >= it.cells.length)) return turn(it, w)
  const [x, y] = it.cells[around(it, next)]
  const h = w.hero
  const inHim = (left, right, top, bottom) =>
    left < x + 8 && right > x - 8 && top < y && bottom > y - size
  if (inHim(h.x - 9, h.x + 9, h.y - (h.low ? 20 : 34), h.y)) {
    // After you. If nothing comes of it, it goes the other way.
    if (++it.balked > 3 && !it.loop) turn(it, w)
    return
  }
  it.balked = 0
  for (const other of w.awake) {
    if (
      !loose(w, other) ||
      !inHim(other.x - other.w / 2, other.x + other.w / 2, other.y - other.h, other.y)
    )
      continue
    if (other.weight > 0.5) return it.loop ? undefined : turn(it, w)
    // Small things make it longer, as they always did.
    other.broken = true
    if (it.long < it.cells.length - 1) it.long++
    w.noise('coin', x, y)
    w.puff({ x, y: y - 8, count: 8, spread: 40, colors: ['#ffcc87', '#fff3bb'] })
  }
  it.head = it.loop ? around(it, next) : next
  ;[it.x, it.y] = it.cells[around(it, it.head)]
  w.noise('tick', x, y, { quiet: true })
}

// Its tail becomes its head. It has never needed to turn round.
function turn(it, w) {
  it.head -= (it.long - 1) * it.way
  it.head = Math.max(0, Math.min(it.cells.length - 1, it.head))
  it.way = -it.way
  it.balked = 0
  w.noise('hiccup', it.x, it.y)
}

function face(it, b, w, t) {
  const [x, y] = body(it, 0)
  const [u, v] = body(it, 1)
  const dx = Math.sign(x - u)
  const dy = Math.sign(y - v)
  const asleep = it.mood === 'sleep'
  const cy = y - 8
  // Two eyes, set where the front is, and a tongue now and then.
  for (const n of [-1, 1]) {
    const ex = x + dx * 3 + (dy ? n * 4 : 0) - 2
    const ey = cy + dy * 3 + (dx ? n * 3 : 0) - 2
    b.d(ink, ex - 1, ey - 1, 6, 6)
    if (asleep || blinks(it, t, 4)) {
      b.d(peach, ex, ey, 4, 4)
      b.d(ink, ex, ey + 2, 4, 1)
    } else {
      b.d(cream, ex, ey, 4, 4)
      b.d(ink, ex + 1 + dx, ey + 1 + dy, 2, 2)
    }
  }
  if (asleep || (t + it.homeX) % 2.6 > 0.5) return
  if (dx) {
    b.d('#e77885', dx > 0 ? x + 9 : x - 14, cy, 5, 1)
    b.d('#e77885', x + dx * 13, cy - 1, 1, 3)
  } else {
    b.d('#e77885', x, dy > 0 ? cy + 9 : cy - 14, 1, 5)
    b.d('#e77885', x - 1, cy + dy * 13, 3, 1)
  }
}

/**
 * A snake made of squares, from the game that was on every telephone. It crawls along `path`, a list of
 * corners `[columns, rows]` counted from its own square, and back again, or round and round with `loop`; the
 * squares it lies on are solid, a bridge that travels. `length` in squares, `period` seconds a square. It eats
 * light loads that lie before its head and grows by one each time. A tune (`tune`) sends it to sleep where it
 * lies, a loud noise wakes it. `made` lists the places its squares are from, see `kinds` in parts/squares/faces.js.
 */
export const snake = ({
  made = ['grass', 'brick', 'night', 'wheat', 'snow', 'dusk'],
  ...options
} = {}) => {
  renamed('snake', options, { pace: 'period' })
  return {
    kind,
    w: size,
    h: size,
    length: 5,
    period: 0.5,
    path: [[8, 0]],
    tune: 'lullaby',
    shy: 0,
    made,
    ...options,
  }
}
