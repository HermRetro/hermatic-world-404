// High up where the Wire ends the sky is not finished. A painter's seat hangs there on its rope, with pots and
// a long brush, and nobody in it. When she keeps still up there the brush goes on: it covers one more square
// of bare paper with evening. On the other side a bar with stars hangs at the same place, and for every square
// that gets its colour in front one more star is let down there.
import { ease } from '@hermretro/hermatic-engine/core/math'
import { emit } from '../../../../lighting/lights.js'
import { still } from '../../../kit/paint/decor.js'
import { across, colOfX, down, fold } from '../../look/places.js'
import { everywhere } from '../everywhere.js'

const ink = '#1b1430'
const wood = ['#9f514b', '#6d3945', '#472a3c']
const rope = '#8a4a50'
const seat = { x: across(180), y: down(16), rope: down(11) }
const bar = { x: 2 * fold - seat.x, y: down(10), wide: 118 }
/** She is up there as soon as she stands above this row, not farther from the edge than this. */
const near = { row: 26, col: 158 }
const after = 6
const one = { paint: 3.4, wait: 1.6 }

// Squares of paper that nobody has covered yet, column and row.
/** @type {[number, number][]} */
const bare = [
  [182, 14],
  [183, 14],
  [183, 13],
  [184, 12],
  [177, 12],
  [176, 13],
  [184, 15],
]
// The stars behind: how far along the bar, and how long the thread is. The first ones have hung for years.
const hung = 4
const stars = [
  [8, 34],
  [27, 70],
  [71, 52],
  [104, 28],
  [48, 96],
  [90, 84],
  [16, 58],
  [60, 24],
  [81, 38],
  [38, 44],
  [111, 66],
]

const kind = {
  always: true,
  start(it) {
    Object.assign(it, { done: 0, u: 0, rest: 0 })
    it.land.state.painter = it
  },
  step(it, w, dt) {
    const h = w.hero
    if (!h || it.done === bare.length) return
    const col = colOfX(h.x < fold ? 2 * fold - h.x : h.x)
    const up = h.y < down(near.row) && col > near.col
    // What has been begun is finished, also when she goes on.
    if (!it.u && (!up || it.land.state.idle < after)) return
    it.rest -= dt
    if (it.rest > 0) return
    const was = Math.floor(it.u * 6)
    it.u = Math.min(1, it.u + dt / one.paint)
    if (up && Math.floor(it.u * 6) !== was) {
      const front = h.x > fold
      if (front) w.noise('scrape', seat.x, seat.y, { volume: 0.3, pitch: 1.6 })
      else if (was % 3 === 0) w.noise('thread', bar.x, bar.y, { volume: 0.4 })
    }
    if (it.u < 1) return
    Object.assign(it, { done: it.done + 1, u: 0, rest: one.wait })
    if (up && h.x < fold) w.noise('glass-note', bar.x, bar.y, { volume: 0.35, note: it.done - 8 })
  },
}

export const thePainter = { kind, ...everywhere, id: 'painter' }

const chair = still(46, 108, ({ d, line }) => {
  // One rope becomes two above the head of whoever sat here.
  line(ink, 23, 0, 5, 82, 2)
  line(ink, 23, 0, 40, 82, 2)
  line(rope, 23, 0, 5, 82)
  line(rope, 23, 0, 40, 82)
  d(ink, 20, 0, 7, 6)
  d('#c57351', 21, 1, 5, 1)
  d('#c57351', 21, 4, 5, 1)
  d(ink, 1, 82, 44, 6)
  d(wood[1], 2, 83, 42, 4)
  d(wood[0], 2, 83, 42, 1)
  // Pots on it and one below it, in the colours of the hour.
  /** @type {Record<string, [number, number]>} */
  const pots = { '#c76a5e': [27, 71], '#5c354a': [16, 71], '#3a3570': [8, 95] }
  for (const [tone, [x, y]] of Object.entries(pots)) {
    d(ink, x, y, 10, 11)
    d('#5b5b66', x + 1, y + 1, 8, 9)
    d('#8f8c94', x + 1, y + 1, 2, 9)
    d(tone, x + 1, y + 1, 8, 2)
    d(tone, x + 5, y + 3, 2, 4)
  }
  d(ink, 13, 88, 1, 7)
  // The rag.
  d('#b9b4b0', 38, 86, 4, 9)
  d('#8f8c94', 40, 87, 2, 10)
  d('#c76a5e', 38, 91, 2, 3)
})

function brushTo(b, col, row, u) {
  // Up and down, a little farther each time.
  const x = across(col) + 2 + Math.round(12 * u)
  const y = down(row) + 8 + Math.round(6 * Math.sin(u * Math.PI * 6))
  const [fx, fy] = [seat.x + (x > seat.x ? 14 : -14), seat.y - 26]
  b.line(ink, fx, fy, x, y, 3)
  b.line(wood[0], fx, fy, x, y)
  b.d(ink, x - 4, y - 3, 9, 8)
  b.d('#8f8c94', x - 3, y - 2, 7, 2)
  b.d('#5c354a', x - 3, y, 7, 4)
}

function front(it, b, { oy }) {
  bare.forEach(([col, row], n) => {
    if (n < it.done) return
    // The sky comes out from under the brush, with the edge of every stroke.
    const wide = n === it.done ? Math.round(15 * it.u) : 0
    for (let v = 0; v < 16; v += 4) {
      const from = wide ? Math.min(15, wide + ((v / 4) % 2) * 2) : 0
      b.d('#f4efdf', across(col) + from, down(row) + v, 16 - from, 4)
    }
  })
  const top = Math.min(oy, seat.rope)
  b.d(ink, seat.x - 1, top, 3, seat.rope - top + 2)
  b.d(rope, seat.x, top, 1, seat.rope - top + 2)
  chair(b.ctx, seat.x, seat.y + 26)
  const busy = it.u > 0 && it.done < bare.length
  if (busy) brushTo(b, ...bare[it.done], it.u)
  else {
    // It leans in the seat.
    b.line(ink, seat.x - 10, seat.y + 2, seat.x + 12, seat.y - 52, 3)
    b.line(wood[0], seat.x - 10, seat.y + 2, seat.x + 12, seat.y - 52)
    b.d(ink, seat.x + 8, seat.y - 60, 9, 9)
    b.d('#5c354a', seat.x + 9, seat.y - 59, 7, 5)
  }
}

function behind(it, b, { oy, t, w }) {
  const left = bar.x - bar.wide / 2
  for (const u of [9, bar.wide - 9]) {
    const top = Math.min(oy, bar.y)
    b.d(ink, left + u - 1, top, 3, bar.y - top)
    b.d(rope, left + u, top, 1, bar.y - top)
  }
  b.d(ink, left, bar.y, bar.wide, 5)
  b.d(wood[1], left + 1, bar.y + 1, bar.wide - 2, 3)
  b.d(wood[0], left + 1, bar.y + 1, bar.wide - 2, 1)
  stars.slice(0, hung + it.done + 1).forEach(([u, long], n) => {
    const share = n < hung + it.done ? 1 : it.done < bare.length ? ease(it.u) : 0
    if (!share) return
    const x = left + u
    const y = bar.y + 5 + Math.round(long * share)
    b.d('#555073', x, bar.y + 4, 1, y - bar.y - 6)
    const bright = w.reduced || Math.sin(t * 0.7 + n * 2.1) > -0.4
    b.d('#ffcc87', x - 3, y, 7, 1)
    b.d('#ffcc87', x, y - 3, 1, 7)
    b.d(bright ? '#fff3bb' : '#ffdc92', x - 1, y - 1, 3, 3)
    emit(b.ctx, x, y, 20, 0xffd986, bright ? 0.5 : 0.35)
  })
}

/** The seat before the unfinished sky, and the bar with the stars at the same place behind. */
export function paintPainter(b, view) {
  const it = view.land.state.painter
  const { ox, oy, W, H } = view
  if (!it || oy > seat.y + 40 || oy + H < down(0)) return
  if (Math.abs(ox + W / 2 - seat.x) < W / 2 + 110) front(it, b, view)
  if (Math.abs(ox + W / 2 - bar.x) < W / 2 + 80) behind(it, b, view)
}
