import { span } from '../../kit/parts/movers/machinery.js'
import { trail } from '../look/trail.js'
import { dot, wide as round } from './dot.js'
import { drawLetter, heightOf, highOf, slip, spelled, turn, wide, wordOf } from './words.js'

// A gap that can be written shut. As soon as she stands before it the caret runs ahead and sets the word she
// has, letter by letter, and takes away again what she has left behind her.
const ink = '#0e1530'
const R = Math.round
// So long the caret takes for one letter, writing and deleting, and for a whole word once she has gone.
const setting = 0.12
const deleting = 0.35
const clearing = 0.5
// So near the edge she has to be, and so high above it she may be, for it to begin.
const near = 28
const above = 90
// So many letters on either side of her stay.
const kept = 3
// So long a dot that was left somewhere waits for her, and so far away she has to be, in seconds and pixels.
const patience = 60
const gone = 900

const leftOf = (it) => R(it.x) - it.w / 2
const floorOf = (it) => R(it.y) - wide
const middle = (it, n) => leftOf(it) + wide * (n + 0.5)

/** Where she is to this gap: null, or `{ on, n }`, `on` past its edge and `n` the letter she is at. */
function place(it, h) {
  if (!h || h.ride || h.hold) return null
  const [left, right, floor] = [leftOf(it), leftOf(it) + it.w, floorOf(it)]
  if (h.y > floor + 8 || h.y < floor - above) return null
  const n = (h.x - left) / wide
  if (h.x > left - 3 && h.x < right + 3) return { on: true, n }
  const before = h.dir > 0 ? h.x > left - near && h.x <= left : h.x < right + near && h.x >= right
  return before ? { on: false, n } : null
}

const wanted = (spot, n, h) =>
  !!spot && (h.dir > 0 ? n + 0.5 > spot.n - kept - 0.5 : n + 0.5 < spot.n + kept + 0.5)

const within = (one, half, tall, left, top, bottom) =>
  one.x + half > left && one.x - half < left + wide && one.y > top && one.y - tall < bottom

// Never where she is, or something she has left there.
function free(it, w, n) {
  const left = leftOf(it) + n * wide
  const top = floorOf(it) + wide - highOf(it.text[n])
  const bottom = floorOf(it) + wide
  if (within(w.hero, 8, 34, left, top, bottom)) return false
  return !w.awake.some(
    (one) =>
      one.weight !== undefined && one !== w.carried && within(one, one.w / 2, one.h, left, top, bottom),
  )
}

// Which letter is next: the first one, and once she is on her way the one nearest to her.
function next(it, w, spot) {
  let best = -1
  for (let n = 0; n < it.text.length; n++) {
    if (it.set[n] || heightOf(it.text[n]) === 'gap' || !wanted(spot, n, w.hero) || !free(it, w, n))
      continue
    if (best < 0 || (spot.on && Math.abs(n + 0.5 - spot.n) < Math.abs(best + 0.5 - spot.n))) best = n
  }
  return best
}

function put(it, w, n) {
  it.set[n] = true
  it.born[n] = w.time
  it.caret = n + 1
  w.noise('typewriter', middle(it, n), floorOf(it), { volume: 0.6, note: n % 5 })
  if (heightOf(it.text[n]) === 'dot') dotted(it, w, n)
}

// A new i has a dot on it, unless she has one in her hands. There is never more than one lying about.
function dotted(it, w, n) {
  if (w.carried?.what === 'dot') return
  for (const one of it.land.things) if (one.what === 'dot' && !one.gone) vanish(w, one)
  it.ball = w.add(it.land, { ...dot({ start: once }), x: middle(it, n), y: floorOf(it) })
  it.ball.of = it
}
// One that would have to go home has no home any more.
function once(it, w) {
  if (it.lain) w.remove(it)
  it.lain = true
}
function vanish(w, one) {
  w.puff({ x: one.x, y: one.y - round / 2, spread: 20, count: 5, colors: ['#4f7fd0', '#9cc0f2'] })
  w.remove(one)
}

function remove(it, w, n) {
  it.set[n] = false
  const { ball } = it
  if (heightOf(it.text[n]) === 'dot' && ball && !ball.gone && ball !== w.carried) {
    const lies = Math.abs(ball.x - middle(it, n)) < wide / 2 + 4 && Math.abs(ball.y - floorOf(it)) < 6
    if (lies) vanish(w, ball)
  }
  w.puff({
    x: middle(it, n),
    y: floorOf(it) + wide / 2,
    wide: 12,
    tall: 12,
    spread: 16,
    count: 4,
    colors: ['#4f7fd0', '#6f86ad'],
  })
}

// The one she has left farthest behind.
function last(it, spot, h) {
  let best = -1
  let far = -1
  for (let n = 0; n < it.text.length; n++) {
    if (!it.set[n] || wanted(spot, n, h)) continue
    const away = spot ? Math.abs(n + 0.5 - spot.n) : it.text.length - Math.abs(n + 0.5 - it.text.length)
    if (away > far) [best, far] = [n, away]
  }
  return best
}

function forget(it, w, dt) {
  const { ball } = it
  if (!ball) return
  if (ball.gone) it.ball = null
  else if (ball === w.carried || Math.hypot(ball.x - w.hero.x, ball.y - w.hero.y) < gone) it.alone = 0
  else if ((it.alone += dt) > patience) w.remove(ball)
}

const kind = {
  always: true,
  layer: -2,
  steps: 'stone',
  start(it) {
    it.text = ''
    it.set = []
    it.born = []
    it.wait = it.alone = it.caret = 0
    it.ball = null
    it.here = false
  },
  box: (it) =>
    it.set.flatMap((on, n) => {
      if (!on) return []
      const left = leftOf(it) + n * wide
      const bottom = floorOf(it) + wide
      return { left, right: left + wide, top: bottom - highOf(it.text[n]), bottom }
    }),
  step(it, w, dt) {
    forget(it, w, dt)
    const spot = place(it, w.hero)
    it.here = !!spot
    const word = wordOf(it.land)
    if (!it.set.some(Boolean) && it.text !== word) {
      // What does not fit into the gap any more is not written.
      it.text = word.slice(0, Math.floor(it.w / wide))
      it.set = [...it.text].map(() => false)
      it.born = it.set.map(() => -9)
    }
    it.wait = Math.max(0, it.wait - dt)
    if (it.wait) return
    if (spot) {
      const n = next(it, w, spot)
      if (n >= 0) {
        put(it, w, n)
        it.wait = w.reduced ? 0 : setting
        return
      }
    }
    const n = last(it, spot, w.hero)
    if (n < 0) return
    remove(it, w, n)
    it.wait = w.reduced ? 0 : spot ? deleting : clearing / it.text.length
  },
  paint(it, b, w) {
    const [left, floor] = [leftOf(it), floorOf(it)]
    if (it.trail) trail(it, b, w, left, floor)
    frame(b, left, floor, it.w)
    for (const [n, on] of it.set.entries()) if (on) letter(it, b, w, n)
    // The line under the word is what carries it. It comes out of the edge it began at.
    const long = it.set.lastIndexOf(true) + 1
    if (long) {
      b.d(ink, left - 6, floor + wide, long * wide + 7, 5)
      b.d('#4f7fd0', left - 6, floor + wide + 1, long * wide + 6, 3)
      b.d('#9cc0f2', left - 6, floor + wide + 1, long * wide + 6, 1)
    }
    if (it.here && it.set.length) caret(b, w, left + Math.min(it.caret, it.set.length) * wide, floor)
  },
}

// A pane behind every letter shows where its upper edge can be stood on.
function letter(it, b, w, n) {
  const x = leftOf(it) + n * wide
  const bottom = floorOf(it) + wide
  const high = highOf(it.text[n])
  const u = w.reduced ? 1 : Math.min(1, (w.time - it.born[n]) / 0.16)
  b.ctx.globalAlpha = 0.72
  b.d('#1f2a50', x, bottom - high, wide, high)
  b.ctx.globalAlpha = 1
  b.d('#a9bfd6', x, bottom - high, wide, 1)
  b.d(u < 1 ? '#ffffff' : '#e4f0f5', x + 1, bottom - high, wide - 2, u < 1 ? 2 : 1)
  drawLetter(b, it.text[n], x + wide / 2, bottom, u < 0.6 ? 'fresh' : 'blue')
}

// The gap is framed from one side to the other, a thin wire with a stitch left out here and there.
function frame(b, left, floor, long) {
  for (let u = 0; u < long; u += 8) {
    b.d('#605878', left + u, floor + 2, 5, 1)
    b.d('#4a4668', left + u, floor + wide - 1, 5, 1)
  }
}

// Once a second, and soft on both sides.
function caret(b, w, x, floor) {
  const u = w.reduced ? 1 : 0.5 + 0.5 * Math.sin(w.time * 2 * Math.PI)
  b.ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, u * 1.6)
  b.d(ink, x - 2, floor - 3, 5, wide + 6)
  b.d('#fff3d6', x - 1, floor - 2, 3, wide + 4)
  b.d('#fff3d6', x - 4, floor - 2, 9, 2)
  b.d('#fff3d6', x - 4, floor + wide, 9, 2)
  b.ctx.globalAlpha = 1
}

/** A gap of so many squares that can be written shut. Its square is the lower middle one, or the one left of it. */
export const field = ({ long, ...more }) => ({
  kind,
  h: wide,
  free: true,
  ...more,
  ...span(long, more),
})

const raised = 34
const post = {
  touchedBy: { ink: turn },
  layer: -3,
  paint(it, b, w) {
    const text = wordOf(it.land)
    const long = text.length * 9 + 12
    // Over her head, so that she can read it where she stands.
    const [x, y] = [R(it.x), R(it.y) - raised]
    const left = x - (long >> 1)
    slip(it, b, x, y - 38)
    b.d(ink, x - 2, y - 14, 5, 14 + raised)
    b.d('#605878', x - 1, y - 14, 3, 14 + raised)
    b.d('#a9a2c0', x - 1, y - 14, 1, 14 + raised)
    b.d(ink, left - 1, y - 37, long + 2, 25)
    b.d('#a9bfd6', left, y - 36, long, 23)
    b.d('#e4f0f5', left + 1, y - 35, long - 2, 20)
    spelled(b, text, left + 3, y - 17)
    const u = w.reduced ? 1 : 0.5 + 0.5 * Math.sin(w.time * 2 * Math.PI)
    if (u > 0.4) b.d('#1f2a50', left + long - 5, y - 34, 1, 18)
  },
}
/** The little box at the edge of a gap that shows the word she would get. */
export const box = (more = {}) => ({ kind: post, w: 30, h: 33 + raised, ...more })
