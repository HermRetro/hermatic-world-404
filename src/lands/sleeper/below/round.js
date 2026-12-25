import { emit } from '../../../lighting/lights.js'
import { below, go, leftOf, lineOf, xOf } from '../line.js'
import { mount, stand } from '../../kit/parts/rides/motion.js'
import { agnes } from './agnes.js'
import { back } from './backs.js'
import { wideView } from './bow.js'
import { rollers } from './rollers.js'

// The way back of the country, for whoever sits on it: over the roller at the tail, down, forward below the
// whole train and up again behind the curtain at the front. How far she has come follows from the line
// alone, so the piece she sits on comes out just where it would have come out without her.
const out = 48
const depth = -1420
const reach = 150
/** Where the country comes in again, left of the front edge of the land. */
const inside = 64
const lap = 8320

/** On the thirteenth piece she goes the long way round, which takes longer: so many pixels a second. */
const gentle = 48

const smooth = (k) => k * k * (3 - 2 * k)
const share = 0.1

/** Where she is after `u` (0 to 1) of the way, for one who left the train at height `y`. */
export function wayBelow(land, y, u) {
  const [tail, front] = [land.left - out, land.right - inside]
  if (u < share) {
    const k = u / share
    return [tail - reach * Math.sin(k * Math.PI), y + (depth - y) * smooth(k)]
  }
  if (u > 1 - share) {
    const k = (1 - u) / share
    return [front + reach * Math.sin(k * Math.PI), y + (depth - y) * smooth(k)]
  }
  return [tail + ((front - tail) * (u - share)) / (1 - 2 * share), depth]
}

/** How much of the way back (0 to 1) lies behind something that stands `dx` pixels from the start of a part. */
export function shareOf(land, part, dx) {
  const from = land.right - inside
  const far = from - (leftOf(land, part.hook) + part.col * 16 + dx)
  // Counted from where it left the train; it is the same way every time.
  const beside = from - (land.left - out)
  return Math.min(1, ((((far - beside) % lap) + lap) % lap) / (lap - beside))
}

const partOf = (h) => {
  const it = h.ground ?? h.hold?.thing
  return it?.of ? it : null
}

function take(w, land, h, part) {
  const line = lineOf(land)
  const dx = h.x - Math.round(part.x)
  // Whoever hung on a rope has climbed up by the time it comes round.
  const hung = !!h.hold && h.hold.kind !== 'seat'
  const sits = h.low || h.sit > 0.2 || h.hold?.kind === 'seat'
  const rows = part.levels?.find(([from, to]) => dx >= from * 16 && dx < to * 16)
  const trip = {
    land: land.id,
    part,
    dx,
    dy: hung ? 0 : h.y - part.y,
    y: h.y,
    level: rows?.[2] ?? 0,
    from: h.x,
    u: 0,
    safe: true,
    wide: part.of === 'x',
    seat: h.hold?.kind === 'seat' ? h.hold : null,
    stance: sits ? 'sit' : hung ? 'hang' : 'stand',
    step(hero, input) {
      if (line.rest !== null && Object.values(input).some((one) => one === true)) go(land)
      line.rush = (input.right ? 2 : 1) * (trip.wide ? gentle / line.pace : 1)
      if (trip.wide && input.use && trip.u > share && trip.u < 1 - share) wave(w, hero, trip)
      const u = shareOf(land, part, dx)
      const before = hero.x
      const [x, y] = wayBelow(land, trip.y, u)
      const back = u >= 1 || u < trip.u
      trip.u = u
      if (back) return finish(w, land, hero, trip)
      hero.x = x
      hero.y = y
      hero.vx = (hero.x - before) * 60
      if (u > share && u < 1 - share) hero.dir = 1
    },
  }
  mount(h, trip)
  land.state.round = trip
  w.call('creak', h.x, h.y, part, 200)
}

// She dips her lamp, and they answer.
function wave(w, h, trip) {
  if (trip.asked !== undefined && w.time - trip.asked < 4) return
  trip.asked = w.time
  w.noise('tick', h.x, h.y)
}

function finish(w, land, h, { part, dx, dy, seat }) {
  w.set(land, 'round', true, true)
  lineOf(land).rush = 1
  land.state.round = null
  const floor = part.kind.rope && part.rope ? land.top + 12 * 16 : part.y + dy
  h.dropping = 0
  stand(w, h, { x: Math.round(xOf(land, part.of, part.col)) + dx, y: floor })
  // Whoever sat all the way still sits, and is taken over the funnel to the cab.
  if (!seat) return
  h.hold = seat
  h.ground = null
}

const kind = {
  always: true,
  layer: -4,
  step(it, w) {
    const { land } = it
    const h = w.hero
    if (land.state.round && h.ride !== land.state.round) {
      land.state.round = null
      lineOf(land).rush = 1
    }
    if (h.ride || h.x > land.left - out || h.x < land.left - out - 80) return
    const part = partOf(h)
    if (part && !below(land, part.hook)) take(w, land, h, part)
  },
  paint(it, b, w, t) {
    const { land } = it
    const trip = land.state.round
    if (!trip) return
    const h = w.hero
    const { u, part } = trip
    const shown = Math.max(0, Math.min(1, (u - 0.03) / 0.06, (0.985 - u) / 0.06))
    b.ctx.save()
    b.ctx.globalAlpha = shown
    if (trip.wide) wideView(b, land, trip, w, t, shareOf)
    else {
      rollers(b, land, h.x, depth, lineOf(land).phi, w.reduced)
      back(b, part.of, Math.round(h.x), Math.round(h.y))
      agnes(b, (land.left + land.right) / 2, depth + 62, w, lineOf(land), t)
    }
    const [x, y] = [Math.round(h.x) - trip.dx, Math.round(h.y) - trip.dy]
    if (part.art) part.art.flat(b.ctx, x, y - (part.rise ?? 0))
    part.draw(b, x, y, part, w, t)
    b.ctx.restore()
    if (!trip.wide) emit(b.ctx, h.x, h.y - 60, 130, 0xffb060, 0.5 * shown)
  },
}

/** The ride back below the train, on whatever piece she sits. */
export const round = (land) => ({
  kind,
  id: 'round',
  era: 'now',
  x: land[0] + 3200,
  y: depth,
  free: true,
  w: 7000,
  h: 700,
})
