import { emit } from '../../../lighting/lights.js'
import { cream } from '../../../art/brush.js'
import { sense } from '../../kit/sense.js'
import { somersault } from '../../kit/parts/water/sides.js'

// Falling water is a sheet that stands on its edge. Whoever crosses its middle, from left to right or from
// right to left, is turned over; whoever goes back is as before. On its left the water runs down, on its
// right it runs up, and between them stands a bright line.
const R = Math.round
const brass = ['#3a2038', '#a85c50', '#ffcc87']
const tones = ['#dd8160', '#f3a672', '#ffcc87', cream]
// Whoever is suddenly on the other side by more than this has not walked there.
const stride = 24

const middleOf = (one) => one.y - (sense(one) * (one.h ?? 34)) / 2
const within = (it, y) => y > it.y - it.h && y < it.y
const loose = (one) => one.weight !== undefined && 'vy' in one && !one.gone

/** Whether a body has gone through the line since it was last asked. */
function crossed(it, one, y) {
  const last = it.last.get(one)
  // Whole pixels, or somebody could stand on the line and be on neither side.
  const now = R(one.x)
  it.last.set(one, now)
  if (last === undefined || !within(it, y) || !wet(it, y) || Math.abs(now - last) > stride) return false
  return last < it.x !== now < it.x
}

// A snap of canvas parts just one band, at the height of her hands.
// Both the little falls and the shower still turn things above and below it.
function part(it, w, h) {
  const { y } = mouth(it, w)
  it.gust = { y, way: h.dir, until: w.time + 1.25 }
  w.call('splash', it.x, y, it, 180)
}
const mouth = (it, w) => ({
  x: it.x,
  y: Math.max(it.y - it.h + 12, Math.min(it.y - 12, middleOf(w.hero))),
})
const wet = (it, y) => it.flow > 0.5 && (!it.gap || Math.abs(it.gust.y - y) > it.gap)

// Keep both drains wet. The gap narrows just before the strands meet.
function cut(it, ctx, x, top) {
  if (!it.gap) return
  const a = Math.max(top + 4, it.gust.y - it.gap)
  const z = Math.min(it.y - 4, it.gust.y + it.gap)
  ctx.beginPath()
  ctx.rect(x - 6, top, it.w + 12, a - top)
  ctx.rect(x - 6, z, it.w + 12, it.y - z)
  ctx.clip()
}

function spray(it, b, left, top, t) {
  const { y, way } = it.gust
  for (const s of [-1, 1]) {
    const edge = Math.min(it.y - 4, Math.max(top + 4, y + it.gap * s))
    for (let n = 0; n < it.w; n += 4) {
      const u = (t * 2.3 + n * 0.27) % 1
      const x = left + n + way * R(16 * u)
      b.d(tones[1 + ((n / 4) % 3)], x, edge - s * R(4 * u ** 2), 4, 1)
      b.d(tones[2], left + n, edge - 1, 3, 2)
    }
  }
}

const kind = {
  overturns: true,
  // A bucket carried through it is full.
  wets: wet,
  touchedBy: { umbrella: part },
  toolPoint: mouth,
  acceptsTool: (it) => it.flow > 0.5,
  layer: 5,
  start(it, w) {
    it.last = new WeakMap()
    it.gust = null
    it.gap = 0
    it.flow = w.meets(it) ? 1 : 0
  },
  step(it, w, dt) {
    const goal = w.meets(it) ? 1 : 0
    it.flow += Math.max(-dt * 4, Math.min(dt * 4, goal - it.flow))
    it.gap = it.gust ? R(32 * Math.max(0, Math.min(1, (it.gust.until - w.time) * 4))) : 0
    if (it.flow)
      w.hold('water', {
        id: it.id,
        pitch: 2,
        gain: 0.4 * it.flow,
        x: it.x,
        y: it.y - it.h / 2,
        range: 380,
      })
    for (const one of w.awake)
      if (one !== w.carried && loose(one) && crossed(it, one, one.y - one.h / 2))
        w.turn(one)
  },
  push(it, w, h) {
    const through = crossed(it, h, middleOf({ y: h.y, turned: h.turned }))
    if (!through || h.looking || h.ride || h.hold) return
    if (somersault(w, h)) w.noise('splash', h.x, h.y, { volume: 0.5 })
    // Where the turn has moved her aside she is not to be turned back for it.
    it.last.set(h, R(h.x))
  },
  // Behind her it is thick and bright; in front of her only the threads run.
  paint(it, b) {
    const { ctx } = b
    const [left, top] = [R(it.x - it.w / 2), R(it.y - it.h)]
    // It comes out of a brass rose at the one end and goes into a grate at the other, and neither says which.
    for (const y of [top, top + it.h - 4]) {
      b.d(brass[0], left - 7, y, it.w + 14, 4)
      b.d(brass[1], left - 6, y === top ? y : y + 1, it.w + 12, 3)
      for (let u = left - 3; u < left + it.w + 3; u += 5) b.d(brass[2], u, y + (y === top ? 2 : 1), 2, 1)
    }
    if (it.flow <= 0) return
    ctx.save()
    cut(it, ctx, left, top)
    ctx.globalAlpha = 0.82 * it.flow
    b.d(tones[0], left, top, it.w, it.h)
    b.d(tones[1], left + 3, top, it.w - 6, it.h)
    ctx.globalAlpha = 0.5 * it.flow
    b.d(tones[2], left + it.w / 2 - 5, top, 11, it.h)
    ctx.restore()
  },
  over(it, b, w, t) {
    if (it.flow <= 0) return
    const { ctx } = b
    const [left, top] = [R(it.x - it.w / 2), R(it.y - it.h)]
    const half = it.w / 2
    const tall = it.h
    ctx.save()
    cut(it, ctx, left, top)
    ctx.globalAlpha = 0.2 * it.flow
    b.d(tones[1], left, top, it.w, tall)
    const time = w.reduced ? 0 : t
    for (let u = 1; u < it.w - 2; u += 4) {
      const way = u < half ? 1 : -1
      const lane = (u * 7919) % 97
      const [long, every] = [14 + (lane % 5) * 8, 58 + (lane % 7) * 6]
      const run = R(time * (150 + (lane % 4) * 18) + lane * 3)
      const from = ((((way * run) % every) + every) % every) - every
      ctx.globalAlpha = (0.42 + (lane % 3) * 0.16) * it.flow
      for (let v = from; v < tall; v += every) {
        const [a, z] = [Math.max(0, v), Math.min(tall, v + long)]
        if (a < z) b.d(tones[1 + (lane % 3)], left + u, top + a, lane % 2 ? 2 : 1, z - a)
        // Each runs with its head lit, so that one sees the way it goes also when it stands still.
        const head = way > 0 ? v + long : v
        if (z - a > 6 && head > 2 && head < tall - 2) b.d(cream, left + u - 1, top + head, 3, 1)
      }
    }
    ctx.globalAlpha = 0.95 * it.flow
    b.d(cream, R(it.x), top, 1, tall)
    ctx.globalAlpha = 0.7 * it.flow
    for (const x of [left, left + it.w - 1]) b.d(tones[2], x, top, 1, tall)
    // Foam at both ends: it comes down on the left and arrives on the right as well.
    for (let u = -4; u < it.w + 4; u += 4) {
      const lift = R(1.5 + 1.5 * Math.sin(time * 5 + u))
      b.d(cream, left + u, top + tall - 2 - lift, 3, 2 + lift)
      b.d(cream, left + u, top, 3, 2 + lift)
    }
    ctx.restore()
    if (it.gap) spray(it, b, left, top, time)
    for (let y = top + 24; y < top + tall; y += 72)
      if (wet(it, y)) emit(ctx, it.x, y, 50, 0xffb07a, 0.4 * it.flow)
  },
}

/** Stands on the letter's square: `wide` and `tall` in squares. While its `when` does not hold it is dry. */
export const curtain = ({ wide, tall, ...more }) => ({
  kind,
  w: wide * 16,
  h: tall * 16,
  free: true,
  era: 'now',
  ...more,
})
