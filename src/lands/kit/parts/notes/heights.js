import { ink, rose, peach } from '../../../../art/brush.js'
import { measure, write } from '../../text/write.js'
import { mention } from './shared.js'
import { described } from '../../../words.js'

const R = Math.round

const tall = 52
// How high somebody is at an age. The last mark is as high as she is.
const hers = 34
const heightAt = (age) => R(12 + 1.7 * Math.min(age, 12))
const lead = '#3a3656'
const old = '#6d3945'
// So long she has to stand against it before the pencil moves.
const still = 1.2

const markAt = (it, n) => (n === it.last ? hers : heightAt(n))

const post = {
  layer: -1,
  start(it, w) {
    it.told = numbered(it)
    it.stood = 0
    it.drawn = w.kept(it) ? -9 : null
  },
  step(it, w, dt) {
    mention(it, w, it.says)
    if (it.last === undefined || it.drawn !== null) return
    const { hero: h } = w
    const against = Math.abs(h.x - it.x) < 9 && Math.abs(h.y - it.y) < 3 && Math.abs(h.vx) < 1 && !h.low
    it.stood = against ? it.stood + dt : 0
    if (it.stood < still) return
    it.drawn = w.time
    w.keep(it)
    w.noise('pencil-paper', it.x, it.y - hers)
    w.event ??= 'read'
  },
  paint(it, b) {
    const { d } = b
    const x = R(it.x)
    const y = R(it.y)
    d(ink, x - 5, y - tall, 11, tall)
    d('#9f514b', x - 4, y - tall + 1, 9, tall - 1)
    d(rose, x - 4, y - tall + 1, 2, tall - 1)
    d('#6d3945', x + 4, y - tall + 1, 1, tall - 1)
    d(ink, x - 7, y - tall - 5, 15, 6)
    d('#9f514b', x - 6, y - tall - 4, 13, 4)
    d(peach, x - 6, y - tall - 4, 13)
    for (let n = it.from; n <= it.to; n++) stroke(it, b, x, y, n)
    for (const n of it.told) tag(b, x - 5, y - markAt(it, n), String(n))
    if (it.last === undefined) return
    stroke(it, b, x, y, it.last)
    // The pencil hangs on its string, so that anybody can go on.
    b.line('#c5b6b1', x + 5, y - tall + 6, x + 8, y - 24)
    d(ink, x + 7, y - 25, 3, 9)
    d('#efa855', x + 8, y - 24, 1, 6)
    d(peach, x + 8, y - 18, 1)
  },
  // Hers is drawn over her head, where she can see it.
  near(it, b, w) {
    if (it.drawn === null) return
    const u = w.reduced ? 1 : Math.min(1, (w.time - it.drawn) / 0.5)
    b.d(lead, R(it.x) - 4, R(it.y) - hers - 2, Math.max(1, R(9 * u)))
  },
}

function stroke(it, b, x, y, n) {
  const v = y - markAt(it, n)
  const fresh = n === it.last
  // One hand: always from the left, always a little too long.
  b.d(fresh ? lead : old, x - 4, v, 5 + (n % 3))
  if (fresh) b.d(lead, x + 1, v - 1, 2)
}

// A small board nailed to the side of the post, level with its stroke. `x` is its right edge.
function tag(b, x, y, text) {
  const wide = measure(text, 'small') + 4
  b.d(ink, x - wide - 2, y - 4, wide + 2, 8)
  b.d('#6d3945', x - wide - 1, y - 3, wide, 6)
  write(b, text, x - wide / 2 - 1, y - 2, numeral)
}

/** @type {{ font: 'small', align: 'center', color: string }} */
const numeral = { font: 'small', align: 'center', color: '#e0bf90' }

/** Only the ends have a number, and only as far as one does not stand on another. */
const numbered = (it) =>
  [it.last ?? it.to, it.to, it.from].filter(
    (n, i, all) => !all.slice(0, i).some((other) => Math.abs(markAt(it, other) - markAt(it, n)) < 7),
  )

/**
 * Pencil marks on a door post, all by one hand: how tall somebody was, year by year. Beside the `last` one,
 * which is as high as she is, hangs the pencil: if she stands against it for a moment, one stroke is added.
 *
 *   m: heightMarks({ from: 1, to: 5 })
 *
 * - `from`, `to` the ages, `last` one more that is fresh and at her height
 * - `says` what is told to whoever cannot see it
 * @param {Record<string, any>} options
 */
export function heightMarks({ from, to, last, says, ...own }) {
  if (!(from <= to))
    throw Error('Height marks go from the smaller age to the larger, not ' + from + ' to ' + to)
  const more = last === undefined ? '' : described.heightNow(last)
  return {
    kind: post,
    w: 14,
    h: tall,
    from,
    to,
    last,
    says: says ?? described.heights(from, to) + more,
    ...own,
  }
}
