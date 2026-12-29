import { still } from '../../kit/paint/decor.js'
import { atCup } from './bench-guests.js'
import { at } from '../../kit/place.js'
import { sight } from '../fold.js'
import { answered } from '../puzzles/answer.js'
import { seat } from './bench-art.js'
import { thing } from './find.js'

// Somebody sits in the middle of the bench in the sixth hill, in a big coat and a wide hat, and looks into the
// fog. There is no face to be seen, from no side. It wants nothing but that nobody wants anything.
const size = 16
const R = Math.round
const [ink, dark, grey, pale, white] = ['#0b0c12', '#16171f', '#3c3f4c', '#8b8f9c', '#f4f6f4']
const [near, needed] = [3.6 * size, 3]
/** So far it moves along, away from her. On the left there is the cup, which stays where it is. */
const along = { left: -9, right: 13 }
const [wide, high] = [44, 60]

/** It is white where she is white: an edge round everything, and nothing in between but folds. */
const back = still(wide, high, (b, w, h) => {
  const mid = w / 2
  const shape = (grow, tone) => {
    // Coat, shoulders, collar.
    for (let v = 0; v < 34; v++) {
      const u = v / 33
      const half = R(9 + 5 * Math.min(1, u * 3) + 3 * u * u) + grow
      b.d(tone, mid - half, h - 34 + v, 2 * half, 1 + grow)
    }
    b.d(tone, mid - 7 - grow, h - 41 - grow, 14 + 2 * grow, 9 + grow)
    // Hat.
    b.d(tone, mid - 15 - grow, h - 43 - grow, 30 + 2 * grow, 3 + 2 * grow)
    b.d(tone, mid - 8 - grow, h - 50 - grow, 16 + 2 * grow, 8 + grow)
    b.d(tone, mid - 6 - grow, h - 52 - grow, 12 + 2 * grow, 3 + grow)
  }
  shape(1, white)
  shape(0, dark)
  b.d(ink, mid - 8, h - 45, 16, 2)
  b.d(grey, mid - 7, h - 40, 14, 1)
  b.d(pale, mid - 6, h - 36, 5, 1)
  b.d(pale, mid + 1, h - 36, 5, 1)
  // The seam down the back, a belt with a button too many, folds.
  for (let v = 0; v < 26; v += 1) if (v % 7 !== 6) b.d(ink, mid, h - 30 + v, 1, 1)
  b.d(grey, mid - 11, h - 16, 23, 2)
  for (const u of [-4, 3]) b.d(white, mid + u, h - 16, 1, 1)
  for (const [u, v, long] of [
    [-12, 12, 9],
    [-7, 10, 7],
    [8, 13, 10],
    [12, 9, 6],
  ])
    b.d(grey, mid + u, h - v, 1, long)
})

const benchOf = (it) => thing(it.land, 'bench')
const cupOf = (it) => thing(it.land, 'cup')
export const isThere = (it) => it.land.kept.hill === 6 && !it.gone6

const kind = {
  always: true,
  layer: 1,
  reach: 8,
  sign: { rise: 78 },
  first: () => 8,
  start: (it) =>
    Object.assign(it, {
      off: 0,
      waited: 0,
      finger: -9,
      hand: 1,
      gives: 'right',
      poured: null,
      gone6: false,
      hill: 0,
    }),
  step(it, w, dt) {
    const { land } = it
    const bench = benchOf(it)
    if (it.hill !== land.kept.hill) {
      it.hill = land.kept.hill
      Object.assign(it, { off: 0, waited: 0, poured: null, filled: false, gone6: false })
    }
    const there = isThere(it)
    bench.shared = there ? it.off : null
    bench.taken = there && !land.kept.answered
    if (!there) return
    it.x = bench.x + it.off
    it.y = bench.y
    const h = w.hero
    if (land.kept.answered) {
      it.off += Math.max(-dt * 26, Math.min(dt * 26, along[it.gives] - it.off))
      pour(it, w, h)
      it.gone6 = Math.abs(h.x - it.x) > sight
      return
    }
    // Every haste begins it anew, but not quite from the beginning.
    const beside = h.ground && h.sit > 0.2 && Math.abs(h.x - it.x) < near && Math.abs(h.y - it.y) < 24
    // A pair of wet footprints is enough for a first glance.
    // The last invitation has to come from somebody staying with it.
    const ink = w.gear.tools.pocket.print
    const here = ink && Math.abs(ink.x - it.x) < near && Math.abs(ink.y - it.y) < 22
    it.waited = beside
      ? it.waited + dt
      : here
        ? Math.min(needed * 0.6, it.waited + dt)
        : Math.max(0, it.waited - 2 * dt)
    if (it.waited > 0 && !beside && here && w.time - it.finger > 4.4) {
      it.hand = ink.x > it.x ? 1 : -1
      it.finger = w.time - 2
    }
    if (it.waited < needed) return
    it.gives = h.x > it.x ? 'left' : 'right'
    w.call('creak', it.x, it.y - 10, it, 200)
    answered(land, w, it)
  },
  prompt(it, w) {
    if (!isThere(it) || it.land.kept.answered) return null
    const cup = cupOf(it)
    if (cup.under === benchOf(it) && atCup(cup, w.hero) && !cup.hidden) return null
    return 'Talk'
  },
  wants: () => null,
  touchedBy: { flag: true },
  use(it, w) {
    it.finger = w.time
    // On the side on which she is not in the way.
    it.hand = w.hero.x > it.x ? -1 : 1
    it.waited = 0
    w.noise('cloth', it.x, it.y - 20)
    return 'operate'
  },
  paint(it, b, w, t) {
    if (!isThere(it)) return
    const [x, y] = [R(it.x), R(it.y) - seat + 8]
    const breath = w.reduced ? 0 : Math.sin(t * 1.5) > 0.5 ? 1 : 0
    back(b.ctx, x, y + breath)
    lifted(it, b, x, y - 28, w)
    own(it, b, x, y, w)
  },
  // It reaches across her lap.
  near(it, b, w) {
    if (isThere(it) && it.poured !== null) pot(benchOf(it), b, w.time - it.poured)
  },
}

/** One finger, in a glove too large for it. Then the glove shows where: down there, in the grass beside it. */
function lifted(it, b, x, y, w) {
  const u = w.time - it.finger
  if (u > 4.4) return
  if (u > 1.9) return points(it, b, x, y, w.reduced ? 1 : Math.abs(Math.sin((u - 1.9) * 4)))
  const up = R(9 * Math.min(1, u * 5, (1.8 - u) * 5))
  const put = (tone, from, v, wide, tall) =>
    b.d(tone, it.hand > 0 ? x + from : x - from - wide, y - up + v, wide, tall)
  put(white, 14, 2, 7, 10 + up)
  put(dark, 15, 3, 5, 9 + up)
  put(white, 14, -5, 5, 7)
  put(white, 15, -9, 3, 5)
  put(dark, 16, -8, 1, 4)
}

/** Flat over the ground, up and down, as one pats a place for somebody. */
function points(it, { d }, x, y, down) {
  const put = (tone, from, v, wide, tall) =>
    d(tone, it.hand > 0 ? x + from : x - from - wide, y + v, wide, tall)
  const v = 18 + R(6 * down)
  for (let n = 0; n < 12; n++) put(white, 11 + n, 6 + R((n * v) / 14), 3, 6)
  for (let n = 0; n < 12; n++) put(dark, 11 + n, 7 + R((n * v) / 14), 2, 4)
  put(ink, 21, v, 13, 6)
  put(white, 22, v + 1, 11, 4)
  put(pale, 25, v + 4, 8, 1)
}

/** Its own cup, held at its side. It never spills. */
function own(it, b, x, y, w) {
  const u = x + 15
  b.d(ink, u - 1, y - 16, 8, 7)
  b.d(white, u, y - 16, 6, 5)
  b.d(pale, u + 4, y - 15, 2, 4)
  const now = w.reduced ? 0 : w.time
  for (let v = 0; v < 8; v++)
    if ((v + R(now * 5)) % 7 < 4) b.d('#a9b4bd', u + 2 + R(Math.sin(v * 0.7 - now * 2)), y - 18 - v)
}

/** Once she has sat down, it fills both cups. Nobody says anything. */
function pour(it, w, h) {
  const sits = h.ride?.bench === benchOf(it) && cupOf(it).under === benchOf(it)
  if (it.poured === null) {
    if (sits && h.sit > 0.9) {
      it.poured = w.time
      w.noise('pour', it.x, it.y - 20, { volume: 0.8 })
    }
    return
  }
  const cup = cupOf(it)
  if (w.time - it.poured > 1.3 && cup.dressed === 6 && !it.filled) {
    it.filled = true
    cup.full = 3
  }
}

/** The pot over the cup of `bench`, `u` seconds after somebody has begun to pour. */
export function pot(bench, b, u) {
  if (u > 2.4) return
  const [x, y] = [R(bench.x) - 6, R(bench.y) - seat - 11]
  b.d(white, x + 6, y + 5, 10, 5)
  b.d(dark, x + 7, y + 6, 10, 3)
  b.d(ink, x - 5, y - 5, 12, 10)
  b.d(white, x - 4, y - 4, 10, 8)
  b.d(pale, x + 3, y - 3, 3, 6)
  b.d(ink, x - 2, y - 7, 5, 2)
  b.d(white, x - 8, y - 2, 4, 2)
  if (u > 0.4 && u < 1.9) {
    b.d('#9f514b', x - 9, y - 1, 1, 8)
    b.d('#c57351', x - 8, y - 1, 1, 8)
  }
}

export const guest = at(140, 19, { kind, id: 'guest', w: 26, h: 44 })
