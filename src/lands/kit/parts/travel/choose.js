import { ink, plum, violet, rose, peach, cream } from '../../../../art/brush.js'
import { still } from '../../paint/decor.js'
import { choices } from './stops.js'

// How she says where to: the places she knows hang in a row as small pictures. Left and Right go from
// one to the next, E goes there, Down stays. Balloon, cart and coach all ask in the same way.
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
  return { list, n: Math.max(0, list.indexOf(before)), held: null, at: w.time, shaken: -9 }
}

/** Reads her keys: a stop once she has chosen, 'stay' when she gets out again, or null. */
export function decide(row, w, input) {
  const way = side(input)
  // Keys still held from the walk here choose nothing.
  if (row.held === null) row.held = way
  if (way && way !== row.held && row.list.length > 1) {
    row.n = (row.n + way + row.list.length) % row.list.length
    row.at = w.time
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

/** Draws the row with its middle at `x` and the nail it hangs from at `y`. */
export function hangRow(b, row, w, x, y) {
  const count = Math.max(1, row.list.length)
  const step = wide + 4 + gap
  const long = count * step - gap
  const since = w.time - row.shaken
  const shake = since < 0.4 && !w.reduced ? Math.round(2 * Math.sin(since * 40)) : 0
  const left = Math.round(x - long / 2) + shake
  b.d(ink, left - 4, y - 2, long + 8, 4)
  b.d(rose, left - 3, y - 1, long + 6, 1)
  for (let i = 0; i < count; i++) {
    const u = left + i * step + 2
    const chosen = i === row.n && row.list.length > 0
    // The chosen one hangs lower, and an arrow under it says so without any colour.
    const v = y + (chosen ? 10 : 6)
    for (const s of [4, wide - 5]) b.d(ink, u + s, y, 1, v - y - 2)
    frame(b, u, v, chosen)
    if (row.list[i]) card(b, row.list[i], u, v)
    else blank(b, u, v)
    if (!chosen) continue
    for (let k = 0; k < 6; k++) b.d(ink, u + wide / 2 - k - 1, v + tall + 3 + k, 2 * k + 3, 1)
    for (let k = 0; k < 4; k++) b.d(cream, u + wide / 2 - k, v + tall + 4 + k, 2 * k + 1, 1)
  }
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
