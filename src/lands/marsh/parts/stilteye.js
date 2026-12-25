import { holderOf } from '../../kit/parts/loads/holders.js'
import { colAt, rowAt } from './spot.js'
import { unmirrored } from './sight.js'
import { hollowsOf, lyingIn, treasuresOf } from './tidythings.js'

// What the heron sees, and what she makes of it: first whatever is missing from her nest, then a load that is
// not from here, then a girl who stands about. Whoever sits is a tussock, and so is a bundle of reeds with legs.
/** The five places in the lake where she puts her feet. She always stands on two that are neighbours. */
export const places = [166, 183, 191, 212, 230]
const beyond = 8

const span = (n) => [places[n] - beyond, places[n + 1] + beyond]
const middle = (n) => (places[n] + places[n + 1]) / 2

/** The boards of the lake under the open sky. Inside the arch of the Needle nobody can be picked up. */
function open(land, { x, y }) {
  const [col, row] = [colAt(land, x), rowAt(land, y)]
  return row > 25.4 && row < 30.6 && ((col > 158 && col < 173) || (col > 181 && col < 238.6))
}
const inNest = (land, { x, y }) => {
  const [col, row] = [colAt(land, x), rowAt(land, y)]
  return row > 6.5 && row < 9.6 && col > 215 && col < 231
}
const afloat = (land, { x, y }) => {
  const [col, row] = [colAt(land, x), rowAt(land, y)]
  return row >= 30 && row < 59 && col > 158 && col < 239
}

/** Whether she can get at a place from where she stands now. Whoever sits in the chair she only keeps company. */
export function reaches(it, { x, chair = false }) {
  if (chair) return false
  const [from, to] = span(it.at)
  const col = colAt(it.land, x)
  return col >= from && col <= to
}
/** Where she has to stand for it. */
export function standFor(it, { x, chair }) {
  if (chair) return 0
  const col = colAt(it.land, x)
  const all = [0, 1, 2, 3].filter((n) => span(n)[0] <= col && span(n)[1] >= col)
  return all.reduce(
    (a, n) => (Math.abs(n - it.at) < Math.abs(a - it.at) ? n : a),
    all[0] ?? (col < middle(1) ? 0 : 3),
  )
}

const mark = (thing, more) => ({ thing, x: thing.x, y: thing.y, ...more })

/** Whether she stands about in the open, as nothing that grows here would. */
function stands(land, w) {
  const h = w.hero
  if (h.ride || h.hold || h.looking || h.old || w.rewinding || w.paper) return false
  if (!h.ground || h.swimming || h.low || h.sit > 0) return false
  return open(land, h) && !unmirrored(land) && w.carried?.what !== 'reeds'
}

/** The girl on the boards within reach, whatever she does there. */
export function findHer(it, w) {
  const h = w.hero
  return !h.ride && open(it.land, h) && reaches(it, h) ? mark(h, { her: true }) : null
}

const missing = (it, w, one) => {
  if (one.gone || holderOf(one)) return false
  const own = hollowsOf(it.land).find((place) => place.of === one.name)
  return !lyingIn(own, w)
}

const local = new Set(['lantern', 'boot-scraper'])
const foreign = (land, one) =>
  one.weight !== undefined &&
  !!one.what &&
  !one.treasure &&
  !one.gone &&
  !one.kind.square &&
  !holderOf(one) &&
  one.what !== 'reeds' &&
  ((!!one.native && one.native !== land) || local.has(one.what))

/** What she would tidy away next, or null. */
export function wanted(it, w) {
  const { land } = it
  const h = w.hero
  if (h.sit > 0.6 && rowAt(land, h.y) < 15 && Math.abs(colAt(land, h.x) - 177.5) < 4.5)
    return mark(h, { chair: true })
  const upright = stands(land, w)
  for (const one of treasuresOf(land)) {
    if (one.land !== land || !missing(it, w, one)) continue
    if (w.carried === one ? upright : open(land, one) || inNest(land, one) || afloat(land, one))
      return mark(one)
  }
  const free = hollowsOf(land).find((place) => place.of && !lyingIn(place, w))
  if (free) {
    const one = w.awake.find((load) => load !== w.carried && foreign(land, load) && open(land, load))
    if (one) return mark(one, { hollow: free })
  }
  return upright && !it.sated ? mark(h, { her: true }) : null
}

/** Whatever is missing and out of sight she has fetched by herself. */
export function fetchesUnseen(it, w) {
  const h = w.hero
  for (const one of treasuresOf(it.land)) {
    if (w.carried === one || !missing(it, w, one)) continue
    if (one.land !== it.land || Math.abs(one.x - h.x) > 760 || Math.abs(one.y - h.y) > 560) w.begin(one)
  }
}
