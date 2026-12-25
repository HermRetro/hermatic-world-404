import { shareOf, wayBelow } from '../below/round.js'
import { hand, holderOf } from '../../kit/parts/loads/load.js'

// Whatever is left on a piece of the country comes round again with it, once a lap, and lies where it lay. And
// what has fallen on the rails and into the net at the tail stands in the van afterwards, before the shelf with
// the things that were lost.
const size = 16
const edge = 48
/** Behind the curtain at the front, where the last column is wall. */
const curtain = 24
/** Where nobody sees it, until it comes up again. */
const nowhere = 2000

const isLoad = (one) =>
  one.weight !== undefined && one.what !== undefined && !one.kind.square && !one.gone

// What is on the country goes by in front of whatever stands fixed: the funnel, the heap, a ridge.
function blocked(w, one, x, y) {
  for (const u of [-one.w / 2 - 4, -one.w / 2, 0, one.w / 2 - 1, one.w / 2 + 3])
    if (w.plane.filled(x + u, y - one.h, y - 1)) return true
  return false
}

const onTrain = (land, x) => x > land.left - edge && x < land.right - curtain

function aboard(it, w) {
  const { land, cargo } = it
  for (const one of w.awake) {
    const part = one.under
    if (!part?.of || part.away || !isLoad(one) || one === w.carried || holderOf(one)) continue
    cargo.set(one, { part, dx: one.x - Math.round(part.x), dy: one.y - part.y, held: false })
  }
  const h = w.hero
  const gone = !h.ride && w.landOf(h.x, h.y - 8) !== land && Math.abs(h.x - it.x) > 3900
  for (const [one, place] of cargo) {
    if (gone || one.gone || one === w.carried || (holderOf(one) && holderOf(one) !== it))
      drop(it, one, place)
    else carry(it, w, one, place)
  }
}

function drop({ land, cargo }, one, { held }) {
  if (held) land.state.holders?.delete(one)
  cargo.delete(one)
}

// It belongs to the piece now and not to the ground, wherever that is going.
function hold(it, one, place) {
  place.held = true
  one.under = null
  ;(it.land.state.holders ??= new Map()).set(one, it)
}

function carry(it, w, one, place) {
  const { land } = it
  const { part, dx, dy } = place
  // Fallen off or pushed aside: from now on it goes its own way.
  if (!place.held && !one.asleep && one.under !== part) return void it.cargo.delete(one)
  one.asleep = 0
  const x = Math.round(part.x) + dx
  const along = land.state.round?.part.of === part.of
  place.passes = !part.away && onTrain(land, x) && !along
  if (place.passes && !blocked(w, one, x, part.y + dy)) {
    if (place.held) land.state.holders.delete(one)
    if (place.held || !w.awake.includes(one))
      Object.assign(one, {
        x,
        y: part.y + dy,
        vx: 0,
        vy: 0,
        slipX: 0,
        slipY: 0,
        under: part,
        seatX: dx,
        seatY: dy,
      })
    place.held = false
    return
  }
  if (!place.held) hold(it, one, place)
  ;[one.x, one.y] = kind.seat(it, one)
}

/** What lies in the net, or has got past it. */
function gather(it, w) {
  const { land } = it
  for (const one of w.awake) {
    if (!isLoad(one) || one === w.carried || holderOf(one)) continue
    if (one.x > land.left - 12 || one.x < land.left - 260 || one.y < land.bottom - 40) continue
    if (one.under?.name !== 'net' && one.y < land.bottom + 60) continue
    hand(w, one, land.left + it.shelf * size + 8, land.top + 34 * size)
    one.slipX = one.slipY = 0
    w.call('knock', one.x, one.y, it, 200)
    w.puff({ x: one.x, y: one.y, vy: -14, spread: 20, count: 5 })
  }
}

const kind = {
  always: true,
  fast: true,
  start: (it) => (it.cargo = new Map()),
  step(it, w) {
    it.rider = w.hero
    aboard(it, w)
    if (w.ticks % 12 === 0) gather(it, w)
  },
  // Below the train it is where she sits, if she came along, and else out of sight.
  seat(it, one) {
    const { land } = it
    const { part, dx, dy, passes } = it.cargo.get(one)
    if (passes) return [Math.round(part.x) + dx, part.y + dy]
    const trip = land.state.round
    const h = it.rider
    if (trip?.part.of === part.of && h)
      return [
        Math.round(h.x - trip.dx + (part.col - trip.part.col) * size + dx),
        Math.round(h.y - trip.dy + (part.y - trip.part.y) + dy),
      ]
    const u = shareOf(land, part, dx)
    if (u > 0.1 && u < 0.9) return [land.left, land.bottom + nowhere]
    return wayBelow(land, part.y + dy, u).map(Math.round)
  },
}

/** `shelf` is the column where things stand that came back over the net. */
export const freight = (land, shelf) => ({
  kind,
  id: 'freight',
  shelf,
  x: land[0] + 3200,
  y: land[1] + 320,
  free: true,
})
