import * as art from './art.js'
import { emit } from '../../../../lighting/lights.js'
import { ride } from './ride.js'
import { surfaceFrom } from './path.js'
import { ink, plum, rose, peach, cream } from '../../../../art/brush.js'
import { wood, iron, brass } from './art.js'
import { prompts } from '../../../words.js'

const R = Math.round

/** Which way something faces while it runs, also where its line stands upright. */
export function facing(it) {
  const way = Math.sign(it.tx * it.way)
  if (Math.abs(it.tx) > 0.15 && (it.trip || it.bound !== null)) it.face = way
  return (it.face ??= Math.sign(it.line.xs.at(-1) - it.line.xs[0]) || 1)
}

/** Every pixel of a line between two distances, for whatever is laid along it. */
export function along(line, from, to, draw, step = 1) {
  for (let s = Math.ceil(from / step) * step; s <= to; s += step) draw(line.at(s), s)
}

/**
 * What holds a line up in the open, every `every` pixels. A ride may have them farther apart or do without:
 * `trestles` in its options.
 */
export function trestles(b, it, from, to, w, { every, depth, first = 0 }) {
  const step = it.trestles ?? every
  if (!step) return
  along(
    it.line,
    from - 60,
    to + 60,
    ({ x, y }, s) => s >= first && art.hold(b, w, x, y, { depth }),
    step,
  )
}

// Two rails on sleepers. In the open they stand on trestles or hang from the roof.
export function rails(b, it, from, to, w) {
  trestles(b, it, from, to, w, { every: 58, depth: 6 })
  along(
    it.line,
    from,
    to,
    ({ x, y }, s) => {
      const u = R(x) - 4
      b.d(ink, u - 1, R(y) + 2, 11, 6)
      b.d(s % 36 ? wood.dark : wood.face, u, R(y) + 3, 9, 4)
      b.d(wood.light, u, R(y) + 3, 9, 1)
    },
    12,
  )
  along(it.line, from, to, ({ x, y }) => b.d(ink, R(x), R(y) - 1, 2, 5))
  along(it.line, from, to, ({ x, y }, s) => {
    b.d(s % 48 < 2 ? ink : iron.face, R(x), R(y) + 1, 2, 2)
    b.d(s % 48 < 2 ? iron.face : '#d6c6d2', R(x), R(y), 2, 1)
  })
}

const tub = art.sprite(54, 30, (b) => {
  // The far wall and the floor she stands on.
  for (let i = 0; i < 17; i++) {
    const half = 24 - R(i * 0.22)
    b.d(ink, 27 - half - 1, 3 + i, 2 * half + 2)
    b.d(iron.deep, 27 - half, 3 + i, 2 * half)
  }
  b.d(iron.dark, 5, 4, 44, 2)
  for (const u of [10, 26, 42]) b.d(ink, u, 6, 1, 13)
  b.d(ink, 8, 20, 38, 4)
  b.d(iron.dark, 9, 20, 36, 2)
})

const panel = art.sprite(54, 30, (b) => {
  for (let i = 0; i < 13; i++) {
    const half = 24 - R(i * 0.28)
    b.d(ink, 27 - half - 1, 8 + i, 2 * half + 2)
    b.d(i < 3 ? wood.light : i < 9 ? wood.face : wood.dark, 27 - half, 8 + i, 2 * half)
  }
  b.d(peach, 4, 8, 46, 1)
  for (const v of [12, 16]) b.d(wood.deep, 5, v, 44, 1)
  // Iron straps, one of them mended with a longer nail.
  for (const u of [8, 25, 42]) {
    b.d(ink, u, 7, 5, 15)
    b.d(iron.face, u + 1, 8, 3, 13)
    b.d(iron.light, u + 1, 8, 1, 13)
    b.d(peach, u + 2, 10)
    b.d(peach, u + 2, 18)
  }
  b.d(peach, 32, 13, 4, 1)
  b.d(rose, 33, 14, 1, 3)
  b.d(ink, 8, 21, 38, 4)
  b.d(iron.dark, 9, 21, 36, 2)
  b.d(iron.light, 9, 21, 36, 1)
})

function bonk(it, w, h) {
  it.bonk = 0.9
  it.v *= 0.4
  it.jolt = 0.3
  w.call('thud', h.x, h.y - 40, it, 180)
  w.puff({
    x: h.x,
    y: h.y - 40,
    count: 7,
    vy: -40,
    spread: 60,
    life: 0.7,
    size: 2,
    colors: [peach, cream, rose],
  })
}

// What hangs over a line: bells to reach for, and beams to duck under. `bells` and
// `beams` count squares to the right of the start.
export const overhead = {
  start(it) {
    const at = (squares) => {
      const x = it.ends[0].x + squares * 16
      let best = 0
      for (let i = 0; i < it.line.xs.length; i++)
        if (Math.abs(it.line.xs[i] - x) < Math.abs(it.line.xs[best] - x)) best = i
      return { s: best * 4, x: R(it.line.xs[best]), y: R(it.line.ys[best]), rung: -9, passed: 0 }
    }
    it.hung = (it.bells ?? []).map(at)
    it.low = (it.beams ?? []).map(at)
  },
  aboard(it, w, h, input) {
    const flat = Math.abs(it.ty) < 0.75
    const { trip } = it
    h.low = flat && !!input.down
    trip.stance = h.low ? 'sit' : flat && input.up ? 'glide' : it.art.stance
    for (const one of it.hung) {
      if (!input.up || Math.abs(one.s - it.s) > 12 || w.time - one.rung < 0.8) continue
      one.rung = w.time
      one.way = it.way
      w.call('bell', one.x, one.y - 50, it, 320)
      w.puff({ x: one.x, y: one.y - 48, count: 4, spread: 40, life: 0.4, glow: true })
    }
    for (const one of it.low) {
      const side = Math.sign(it.s - one.s)
      if (side !== one.side && one.side !== undefined && !h.low && it.v > 40) bonk(it, w, h)
      one.side = side
    }
  },
  track(b, it, from, to, w) {
    for (const one of it.low) {
      if (one.s < from - 40 || one.s > to + 40) continue
      const y = one.y - 47
      const roof = surfaceFrom(w, one.x, y, 220, -1)
      for (const side of [-1, 1]) {
        if (roof !== null) art.chain(b, one.x + side * 13, roof - 2, y)
        else art.beam(b, one.x + side * 13, y, one.y + 3, 5)
      }
      art.boards(b, one.x - 20, y, 41, 9)
      // Everybody before her knew this one too.
      b.d(cream, one.x - 5, y + 3, 3, 3)
      b.d(cream, one.x + 3, y + 3, 3, 3)
      b.d(ink, one.x - 4, y + 4, 1, 1)
      b.d(ink, one.x + 4, y + 4, 1, 1)
    }
    for (const one of it.hung) {
      if (one.s < from - 40 || one.s > to + 40) continue
      const y = one.y - 60
      const { cable } = it.art
      const roof = cable ? one.y - cable : surfaceFrom(w, one.x, y, 220, -1)
      if (roof !== null) art.cord(b, one.x, roof - 2, one.x, y)
      else {
        art.beam(b, one.x + 12, y - 6, one.y + 3, 4)
        art.boards(b, one.x - 2, y - 7, 14, 3)
        b.d(ink, one.x - 1, y - 3, 3, 4)
      }
    }
  },
  live(it, b, w) {
    for (const one of it.hung) {
      const since = w.time - one.rung
      const swing = w.reduced || since > 1.6 ? 0 : Math.sin(since * 12) * 5 * (1 - since / 1.6) * one.way
      art.bell(b, one.x, one.y - 50, swing, 9)
    }
  },
}

function lampOf(it) {
  const side = facing(it)
  return { x: it.x + side * 25, y: it.y - 22 + side * 25 * slopeOf(it), radius: 74 }
}
const angle = (it) => it.travel * 0.045
function pumpOf(it, y) {
  const side = facing(it)
  return {
    beat: Math.sin(angle(it)) * 6,
    u: R(it.x + side * 10),
    v: R(y + side * 10 * slopeOf(it)),
  }
}
const slopeOf = (it) => (Math.abs(it.tx) < 0.2 ? 0 : it.ty / it.tx)

/**
 * A mine cart on rails with a pump handle. It runs by itself; holding the way pumps it faster and
 * slopes do the rest. Down ducks, Up reaches overhead, E rings its bell, Jump lets go.
 * Options: `to`, `from`, `far`, `when`, `halfway`, `sets`, `bells` and `beams` (squares to the right
 * of the start where a bell hangs to reach for, or a beam to duck under).
 */
export const cart = ride({
  w: 48,
  h: 26,
  word: prompts.climbIn,
  call: prompts.ring,
  stance: 'crank',
  seat: { x: -7, y: 9 },
  // Both on the end of the handle that is hers.
  hands(it) {
    const { beat, u, v } = pumpOf(it, it.y)
    const side = facing(it)
    return [-13, -11].map((far) => [u + side * far, v - 28 + beat])
  },
  deck: { half: 21, up: 9 },
  pull: 0.8,
  bore: { w: 58, h: 68 },
  run: 'rails',
  stride: 48,
  toot: 'bell',
  start: overhead.start,
  aboard(it, w, h, input) {
    overhead.aboard(it, w, h, input)
    // At each end of its stroke the handle comes back against her palms.
    const turn = Math.floor(angle(it) / Math.PI + 0.5)
    const { trip } = it
    if (trip.stance === 'crank' && trip.pump !== undefined && trip.pump !== turn)
      w.noise('grip', h.x, h.y - 20, { material: 'wood', volume: 0.33 })
    trip.pump = turn
  },
  light: lampOf,
  step(it, w, dt) {
    it.bonk = Math.max(0, (it.bonk ?? 0) - dt)
    // Sparks where the iron complains: running hard downhill, or braking.
    const hard = it.v > it.fast * 0.85 && it.ty * it.way > 0.2
    if (hard && w.ticks % 7 === 0)
      w.puff({
        x: it.x - facing(it) * 14,
        y: it.y - 1,
        vx: -it.tx * it.way * it.v * 0.4,
        vy: -50,
        spread: 34,
        count: 2,
        life: 0.35,
        gravity: 260,
        colors: [peach, cream, brass.face],
        glow: true,
      })
  },
  track(b, it, from, to, w) {
    rails(b, it, from, to, w)
    overhead.track(b, it, from, to, w)
  },
  live: overhead.live,
  post(b, end, it, w) {
    const out = (end.which ? 1 : -1) * (Math.sign(it.ends[1].x - it.ends[0].x) || 1)
    art.bellPost(b, end, w, out, 36)
    const u = end.x + out * 29
    b.d(ink, u - 4, end.y - 15, 8, 18)
    b.d(wood.face, u - 3, end.y - 14, 6, 16)
    b.d(peach, u - 3, end.y - 14, 6, 1)
    b.d(cream, u - 3, end.y - 10, 6, 3)
    b.d('#a45658', u - 3, end.y - 7, 6, 3)
  },
  paint(it, b, w) {
    const slope = slopeOf(it)
    const side = facing(it)
    const y = it.y - (it.jolt > 0 && !w.reduced ? 1 : 0)
    tub(b.ctx, it.x, y - 1, { slope })
    // The pump handle goes up and down as often as the wheels go round.
    const { beat, u, v } = pumpOf(it, y)
    art.beam(b, u, v - 27, v - 9, 4)
    art.cord(b, u - 13, v - 28 + beat * side, u + 13, v - 28 - beat * side, 0, peach, ink)
    for (const end of [-1, 1]) {
      const k = R(v - 28 - end * beat * side)
      b.d(ink, u + end * 13 - 3, k - 2, 7, 5)
      b.d(rose, u + end * 13 - 2, k - 1, 5, 3)
      b.d(peach, u + end * 13 - 2, k - 1, 5, 1)
    }
    const { x, y: h } = lampOf(it)
    art.lamp(b, R(x), R(h) - 8)
    emit(b.ctx, x, h, 72)
  },
  near(it, b, w) {
    const slope = slopeOf(it)
    const y = it.y - (it.jolt > 0 && !w.reduced ? 1 : 0)
    panel(b.ctx, it.x, y - 1, { slope })
    for (const u of [-14, 14]) {
      art.wheel(b, it.x + u, it.y + u * slope - 6, 6, it.travel / 6, iron, 5)
    }
    if (it.bonk > 0) {
      // Three small stars, going round a head that should have ducked.
      const h = w.hero
      for (let i = 0; i < 3; i++) {
        const a = (w.reduced ? 0 : w.time * 6) + i * 2.1
        const [u, v] = [R(h.x + Math.cos(a) * 13), R(h.y - 42 + Math.sin(a) * 4)]
        b.d(peach, u - 1, v, 3, 1)
        b.d(cream, u, v - 1, 1, 3)
      }
    }
    b.d(plum, R(it.x) - 2, R(it.y) - 9, 4, 1)
  },
})
