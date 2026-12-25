import { ink, plum, violet, peach, cream } from '../../../../art/brush.js'
import { still } from '../../paint/decor.js'
import { plate, tail } from '../../text/speech.js'
import { measure, write } from '../../text/write.js'
import { choices } from './stops.js'
import { described } from '../../../words.js'

// How she says where to: the places she knows stand in a row as small pictures, the name of the chosen one
// under them. Left and Right go from one to the next, E goes there, Down stays. Balloon, cart and coach all
// ask in the same way.
const wide = 24
const tall = 16
const gap = 5
const cards = new WeakMap()

/** The picture of a stop, its upper left corner at `x, y`. */
export function card(b, stop, x, y) {
  let draw = cards.get(stop)
  if (!draw) cards.set(stop, (draw = still(wide, tall, stop.picture)))
  draw(b.ctx, x + wide / 2, y + tall)
}

const side = (input) => Number(!!input.right) - Number(!!input.left)

/** The row as she finds it. `before` is where she came from last: most of the time she wants back. */
export function offer(w, here, before) {
  const list = choices(w, here)
  const row = { list, n: Math.max(0, list.indexOf(before)), held: null, at: w.time, shaken: -9 }
  tell(row, w)
  return row
}

// For whoever does not see the pictures.
function tell({ list, n }, w) {
  const text = list.length ? described.stop(list[n].name, n + 1, list.length) : described.noStop
  w.beside = { text, until: w.time + 6 }
}

/** Reads her keys: a stop once she has chosen, 'stay' when she gets out again, or null. */
export function decide(row, w, input) {
  const way = side(input)
  // Keys still held from the walk here choose nothing.
  if (row.held === null) row.held = way
  if (way && way !== row.held && row.list.length > 1) {
    row.n = (row.n + way + row.list.length) % row.list.length
    row.at = w.time
    tell(row, w)
    w.noise('tick', w.hero.x, w.hero.y - 20)
  }
  row.held = way
  if (input.drop || input.jump) return 'stay'
  if (!input.use) return null
  if (row.list.length) return row.list[row.n]
  row.shaken = w.time
  w.noise('knock', w.hero.x, w.hero.y - 20)
  return null
}

function frame(b, x, y, chosen) {
  b.d(ink, x - 3, y - 3, wide + 6, tall + 6)
  b.d(chosen ? peach : violet, x - 2, y - 2, wide + 4, tall + 4)
  b.d(chosen ? cream : plum, x - 2, y - 2, wide + 4, 1)
  b.d(ink, x - 1, y - 1, wide + 2, tall + 2)
}

/** Draws the row on a plate of its own, whose tail ends at `x, y`, over her head. */
export function showRow(b, row, w, x, y) {
  const step = wide + 4 + gap
  const all = Math.max(1, row.list.length)
  // A narrow screen shows only as many as fit, and the row moves along under them.
  const { width: W } = b.ctx.canvas
  const count = Math.min(all, Math.max(2, Math.floor((W - 40) / step)))
  const first = Math.max(0, Math.min(all - count, row.n - (count >> 1)))
  const long = count * step - gap
  const name = row.list[row.n]?.name ?? ''
  // As wide as the longest name, so that it stays the same under all of them.
  const broad = Math.max(long + 20, ...row.list.map((one) => measure(one.name, 'small') + 12))
  const high = tall + (name ? 26 : 14)
  const since = w.time - row.shaken
  const shake = since < 0.4 && !w.reduced ? Math.round(2 * Math.sin(since * 40)) : 0
  const edge = 6 - b.ctx.getTransform().e
  const left = Math.round(Math.max(edge, Math.min(edge + W - 12 - broad, x - broad / 2))) + shake
  const top = y - 6 - high
  plate(b.d, left, top, broad, high)
  tail(b.d, x, y - 6, x, 1)
  const middle = left + (broad >> 1)
  const from = middle - (long >> 1)
  if (first > 0) more(b, left + 4, top + 15, -1)
  if (first + count < all) more(b, left + broad - 5, top + 15, 1)
  for (let i = first; i < first + count; i++) {
    const u = from + (i - first) * step + 2
    const chosen = i === row.n && row.list.length > 0
    frame(b, u, top + 7, chosen)
    if (row.list[i]) card(b, row.list[i], u, top + 7)
    else blank(b, u, top + 7)
    // An arrow under the chosen one says so without any colour.
    if (chosen) for (let k = 0; k < 3; k++) b.d(cream, u + wide / 2 - k, top + 26 + k, 2 * k + 1, 1)
  }
  if (name) write(b, name, middle, top + 31, { font: 'small', align: 'center' })
}

// An arrow at the end of the row: it goes on there.
function more(b, x, y, way) {
  for (let k = 0; k < 4; k++) b.d(cream, x - way * k, y - k, 1, 2 * k + 1)
}

// She knows no other place yet: an empty frame, waiting for its picture.
function blank(b, x, y) {
  b.d('#1b2247', x, y, wide, tall)
  for (let u = 2; u < wide - 3; u += 6) for (const v of [2, tall - 3]) b.d(violet, x + u, y + v, 3, 1)
  for (let v = 2; v < tall - 3; v += 5) for (const u of [2, wide - 3]) b.d(violet, x + u, y + v, 1, 3)
}

/** The same pictures without a choice, as they hang on a post: every place she knows here. */
export function pinned(b, here, w, x, y, across = 2) {
  const list = choices(w, here)
  for (const [i, stop] of [here, ...list].entries()) {
    const u = x + (i % across) * (wide + 4)
    const v = y + Math.floor(i / across) * (tall + 4)
    b.d(ink, u - 1, v - 1, wide + 2, tall + 2)
    card(b, stop, u, v)
    b.d(i ? peach : cream, u + wide / 2, v - 1, 1, 2)
  }
}
