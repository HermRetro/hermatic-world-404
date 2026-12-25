import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { leftOf, size, topOf } from '../../kit/tiles.js'
import { houseOf, hurry, levelOf, named } from './house.js'

// The pipes between the four waters. They run through rock and along walls, each with its own number of
// collars, and here and there a piece of them is glass. Whenever a mark goes from one room to another, one can
// see it go by: the pipe swells, the glass fills, and if the eel is on its way, it is in there too.
const R = Math.round
const half = 7
const tones = { body: '#22405a', light: '#38617a', rim: '#6fa0ac', dark: '#142a40' }
// Every so many pixels a piece of glass, so long.
const [apart, pane] = [112, 46]
const tail = 210

function lay(it) {
  const { col0, row0 } = it.land
  const points = it.path.map(([c, r]) => [R(leftOf(col0) + c * size), R(topOf(row0) + r * size)])
  const pieces = []
  let s = 0
  for (let n = 1; n < points.length; n++) {
    const [[x, y], [u, v]] = [points[n - 1], points[n]]
    if (x !== u && y !== v) throw Error(`the pipe of ${it.moves} may only run level or upright`)
    const long = Math.abs(u - x) + Math.abs(v - y)
    pieces.push({ x, y, dx: Math.sign(u - x), dy: Math.sign(v - y), long, s })
    s += long
  }
  it.pieces = pieces
  it.long = it.whole = s
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const [left, right] = [Math.min(...xs) - 30, Math.max(...xs) + 30]
  const [top, bottom] = [Math.min(...ys) - 30, Math.max(...ys) + 160]
  Object.assign(it, { x: (left + right) / 2, y: bottom, w: right - left, h: bottom - top })
}

/** The place `s` pixels along the pipe, and past its end along the ride it pours into. */
export function placeOn(it, s) {
  if (s > it.long && it.run) {
    const { x, y } = it.run.line.at(s - it.long)
    return { x, y: y - 6, dx: -1, dy: 0 }
  }
  const at = Math.max(0, Math.min(it.long, s))
  const one = it.pieces.find((piece) => at <= piece.s + piece.long) ?? it.pieces.at(-1)
  return { x: one.x + one.dx * (at - one.s), y: one.y + one.dy * (at - one.s), dx: one.dx, dy: one.dy }
}

// A stretch of the pipe, from edge to edge.
function stretch(b, one, from, to, wide, tone, off = 0) {
  if (to <= from) return
  const [a, z] = [from - one.s, to - one.s]
  if (one.dx) {
    const x = one.dx > 0 ? one.x + a : one.x - z
    b.d(tone, x, one.y - wide + off, z - a, 2 * wide - Math.abs(off))
  } else {
    const y = one.dy > 0 ? one.y + a : one.y - z
    b.d(tone, one.x - wide + off, y, 2 * wide - Math.abs(off), z - a)
  }
}

const inSight = (b, one) => {
  const { e, f } = b.ctx.getTransform()
  const [u, v] = [one.x + one.dx * one.long, one.y + one.dy * one.long]
  return (
    Math.max(one.x, u) > -e - 40 &&
    Math.min(one.x, u) < b.ctx.canvas.width - e + 40 &&
    Math.max(one.y, v) > -f - 40 &&
    Math.min(one.y, v) < b.ctx.canvas.height - f + 40
  )
}

function metal(it, b, one) {
  const [from, to] = [one.s, one.s + one.long]
  stretch(b, one, from, to, half + 1, ink)
  stretch(b, one, from, to, half, tones.body)
  stretch(b, one, from, to, half, tones.dark, 10)
  // Lit from above, and from the left where it is upright.
  const strip = (off, wide, tone) =>
    one.dx
      ? b.d(tone, Math.min(one.x, one.x + one.dx * one.long), one.y + off, one.long, wide)
      : b.d(tone, one.x + off, Math.min(one.y, one.y + one.dy * one.long), wide, one.long)
  strip(-5, 3, tones.light)
  strip(-5, 1, tones.rim)
}

function windows(it, b, one, flow, w) {
  const end = one.s + one.long
  for (let k = Math.floor(one.s / apart); k * apart < end; k++) {
    const [a, z] = [Math.max(one.s + 9, k * apart + 34), Math.min(end - 9, k * apart + 34 + pane)]
    if (z - a < 16) continue
    stretch(b, one, a - 3, z + 3, half + 2, ink)
    stretch(b, one, a - 2, z + 2, half + 1, '#a85c50')
    stretch(b, one, a, z, half - 1, '#0a1a26')
    if (flow) {
      const [from, to] = flow.still ? [a, z] : [Math.max(a, flow.at - tail), Math.min(z, flow.at)]
      if (to > from) {
        stretch(b, one, from, to, half - 2, '#2f7f97')
        stretch(b, one, from, to, half - 4, '#5fb7c6')
        for (let n = 0; n < 5; n++) {
          const s = from + ((n * 17 + (flow.still ? 0 : R(flow.at * 1.7))) % Math.max(1, to - from))
          const { x, y } = placeOn(it, s)
          const off = R(speck(n, k, 5) * 8) - 4
          b.d('#d8f4ff', x + (one.dy ? off : 0), y + (one.dx ? off : 0), 2, 2)
        }
        if (to === flow.at && !flow.still) stretch(b, one, to - 3, to, half - 2, '#f3f7e2')
      }
    }
    // A glint that stays, so that it is glass also when nothing is in it.
    const g = placeOn(it, a + 6)
    b.d('#7fb6c6', g.x + (one.dy ? -4 : 0), g.y + (one.dx ? -4 : 0), one.dx ? 12 * one.dx || 1 : 1, one.dx ? 1 : 12 * Math.abs(one.dy)) // prettier-ignore
    if (flow?.eel !== undefined && flow.eel !== null) ribbon(it, b, a, z, flow.eel, w)
  }
}

/** The eel on its way, seen where there is glass. */
function ribbon(it, b, a, z, at, w) {
  for (let n = 0; n < 34; n++) {
    const s = at - n * it.eelWay
    if (s < a || s > z) continue
    const { x, y, dx } = placeOn(it, s)
    const off = R(3 * Math.sin(n * 0.35 + (w.reduced ? 0 : w.time * 9)))
    const thick = n < 4 ? 3 : n < 26 ? 2 : 1
    b.d(n < 4 ? '#fff3bb' : '#d9f7c4', x + (dx ? 0 : off), y + (dx ? off : 0), thick, thick)
  }
}

function collars(it, b, one) {
  for (let k = Math.floor(one.s / apart); k * apart < one.s + one.long; k++)
    for (let n = 0; n < it.collars; n++) {
      const s = k * apart + 6 + n * 8
      if (s < one.s + 6 || s > one.s + one.long - 8) continue
      stretch(b, one, s - 1, s + 5, half + 3, ink)
      stretch(b, one, s, s + 4, half + 2, '#7a4348')
      stretch(b, one, s, s + 1, half + 2, '#ed965b')
    }
}

// Where it bends an elbow as thick as both.
function elbow(b, { x, y }) {
  b.d(ink, x - half - 3, y - half - 3, 2 * half + 6, 2 * half + 6)
  b.d('#7a4348', x - half - 2, y - half - 2, 2 * half + 4, 2 * half + 4)
  b.d('#a85c50', x - half, y - half, 2 * half, 2 * half)
  b.d('#ed965b', x - half - 2, y - half - 2, 2 * half + 4, 1)
  b.d(tones.dark, x - 3, y - 3, 6, 6)
}

// Whoever runs through it: its own control, or once all of them at the same time.
const working = (it) => {
  const { busy } = houseOf(it.land)
  return busy?.control === it.moves && busy.flows !== null ? busy : null
}
function ordered(w, it) {
  const busy = working(it)
  if (busy) return busy.flows
  const { fresh } = it.land.state
  return fresh && w.time > fresh && (w.time - fresh) * hurry < it.whole + tail ? fresh : null
}

const kind = {
  always: true,
  layer: -9,
  start(it) {
    lay(it)
    it.flow = null
    it.run = null
  },
  // Its water goes on along a ride: how far, in pixels.
  step(it, w) {
    if (it.along && !it.run) {
      it.run = named(it.land, it.along)
      it.whole = it.long + it.run.line.length
    }
    const since = it.begins(w, it)
    if (since === null) {
      it.flow = null
      if (it.shown === 'now') it.shown = 'seen'
      return
    }
    const { whole } = it
    const at = Math.min(whole + tail, (w.time - since) * hurry)
    const eel = working(it)?.eel ?? null
    const part = Math.min(1, at / whole)
    it.eelWay = eel === 'against' ? -1 : 1
    it.flow = {
      at,
      still: w.reduced,
      eel: eel ? (eel === 'against' ? it.long * (1 - part) : it.long * part) : null,
    }
    const head = placeOn(it, Math.min(at, whole))
    if (it.flow.eel !== null && at < whole) {
      const { x, y } = placeOn(it, it.flow.eel)
      w.hold('water', { id: it.id + '-eel', pitch: -7, gain: 0.38, x, y, range: 300 })
    }
    if (at < whole) w.hold('water', { id: it.id, gain: 0.5, x: head.x, y: head.y, range: 520 })
    if (it.falls && at > it.long) {
      const { x, y } = placeOn(it, it.long)
      const surface = Math.min(levelOf(it.land, it.into), y + 400)
      w.hold('water', { id: it.id + '-end', gain: 0.8, x, y: surface, range: 480 })
      if (w.ticks % 5 === 0)
        w.puff({ x, y: surface, count: 2, wide: 8, vy: -60, spread: 50, life: 0.4, colors: ['#d8f4ff', '#a5f3ee'] }) // prettier-ignore
    }
    // Along a ride it runs in the open, a wave with foam on it.
    if (it.run && at > it.long && at < whole + 40 && w.ticks % 3 === 0)
      w.puff({ x: head.x, y: head.y - 4, vx: -160, vy: -50, count: 2, spread: 40, life: 0.45, colors: ['#d8f4ff', '#5fb7c6'] }) // prettier-ignore
    follow(it, w, head)
  },
  paint(it, b, w) {
    const near = it.pieces.filter((one) => inSight(b, one))
    for (const one of near) metal(it, b, one)
    const { flow } = it
    if (flow && !flow.still)
      for (const one of near) {
        // The pipe swells round the front of the water.
        for (const [back, wide, tone] of /** @type {[number, number, string][]} */ ([[26, half + 2, ink], [25, half + 1, tones.light], [18, half + 3, ink], [17, half + 2, tones.rim]])) // prettier-ignore
          stretch(b, one, Math.max(one.s, flow.at - back), Math.min(one.s + one.long, flow.at - 26 + back), wide, tone) // prettier-ignore
      }
    for (const one of near) {
      collars(it, b, one)
      windows(it, b, one, flow, w)
      if (one.s) elbow(b, one)
    }
    if (near.length) mouths(it, b)
  },
  over(it, b, w, t) {
    const { flow } = it
    if (!flow) return
    if (it.falls && flow.at > it.long) jet(it, b, w, t)
    if (it.run && !flow.still) wave(it, b, flow)
  },
}

// The two ends stick out of the wall with a lip.
function mouths(it, b) {
  for (const s of [0, it.long]) {
    const { x, y } = placeOn(it, s)
    b.d(ink, x - half - 4, y - half - 4, 2 * half + 8, 2 * half + 8)
    b.d('#a85c50', x - half - 3, y - half - 3, 2 * half + 6, 2 * half + 6)
    b.d('#ffcc87', x - half - 3, y - half - 3, 2 * half + 6, 1)
    b.d('#0a1a26', x - half + 1, y - half + 1, 2 * half - 2, 2 * half - 2)
  }
}

function jet(it, b, w, t) {
  const { x, y } = placeOn(it, it.long)
  const low = Math.min(levelOf(it.land, it.into), y + 400)
  const from = y + 4
  const age = Math.min(1, (it.flow.at - it.long) / 90)
  const to = from + (low - from) * age
  if (to <= from) return
  b.d('#2f7f97', x - 5, from, 11, to - from)
  b.d('#5fb7c6', x - 3, from, 7, to - from)
  const run = w.reduced ? 0 : R(t * 260) % 24
  for (let v = from - 24 + run; v < to; v += 24) {
    const top = Math.max(from, v)
    b.d('#d8f4ff', x - 2, top, 2, Math.max(0, Math.min(9, to - top)))
    b.d('#a5f3ee', x + 2, Math.min(to, top + 8), 1, Math.max(0, Math.min(8, to - top - 8)))
  }
  if (age === 1) {
    b.d('#f3f7e2', x - 10, low - 2, 21, 3)
    b.d('#a5f3ee', x - 15, low, 31, 2)
  }
}

function wave(it, b, flow) {
  const head = flow.at - it.long
  for (let s = Math.max(0, head - tail); s < Math.min(head, it.run.line.length); s += 3) {
    const { x, y } = it.run.line.at(s)
    const part = 1 - (head - s) / tail
    const high = R(13 * Math.sin(Math.min(1, part * 1.15) * Math.PI * 0.62) ** 2)
    if (high < 1) continue
    b.d('#2f7f97', x - 1, R(y) - 5 - high, 4, high + 2)
    b.d(part > 0.9 ? '#f3f7e2' : '#a5f3ee', x - 1, R(y) - 6 - high, 4, 2)
  }
}

// The first time a control is worked, the picture goes along with the water to where it comes out: this is
// what the whole house is about. It stays with her as soon as she walks.
function follow(it, w, head) {
  const h = w.hero
  if (it.shown === 'seen' || it.land.state.fresh) return
  // What goes on running, like the gutter, is not looked at for ever.
  const over = it.flow.at >= it.whole + tail
  if (over || h.ride || h.hold || Math.abs(h.vx) > 20 || w.lands.get(it.land.id) !== it.land) {
    if (it.shown && !over) w.gaze = null
    it.shown = 'seen'
    return
  }
  it.shown = 'now'
  const { flow } = it
  const last = placeOn(it, it.whole)
  if (w.reduced || flow.at > it.whole) w.glance(last.x, last.y + (it.falls ? 40 : 0), 0.7)
  else w.glance(head.x, head.y, 0.7)
}

/**
 * The pipe of one control. `path` in squares of the land, with halves, level and upright pieces only, from
 * where the water leaves to where it comes out. `collars` one, two or three; `along` a ride it pours into;
 * with `falls` it comes out over the vessel `into` and falls to its surface. `begins(w, it)` says since when
 * something has been running through it, or null.
 */
export const conduit = ({ moves, path, collars: n = 1, ...more }) => ({
  kind,
  id: 'pipe-' + moves,
  moves,
  path,
  collars: n,
  begins: ordered,
  falls: false,
  x: 0,
  y: 0,
  free: true,
  ...more,
})
