import { ink } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { done } from '../../../kit/parts/finds/done.js'
import { marked } from '../visitor/prints.js'
import { chain, dust, spring as settle } from '../../../kit/parts/movers/machinery.js'
import { toward } from '../../../kit/numbers.js'
import { machine, body } from '../../../kit/parts/movers/shared.js'
import { seer } from '../../../kit/text/write.js'
import { size } from '../../../kit/tiles.js'
import { deckOf, eye, inside, lit, long, named, outside } from './hull.js'
import { balloons } from './silk.js'

// The Punctual. Three ropes hold her, and a fourth thing that nobody has a flag for: her chain is caught on a ring
// that is only on the old page. There she has not arrived yet, so whoever looks at that ring for a moment looks at
// a chain that is not there, and it holds nothing any more.
const R = Math.round
const open = ':'.repeat(30)
const map = [
  open,
  open,
  open,
  '%'.repeat(30),
  ' ' + '%'.repeat(28) + ' ',
  '  %' + '.'.repeat(19) + '%'.repeat(6) + '  ',
  ...Array(2).fill('  .' + '.'.repeat(19) + '%'.repeat(6) + '  '),
  '  d...p....ns' + '.'.repeat(9) + '%'.repeat(6) + '  ',
  '   ' + '%'.repeat(9) + 'k' + '%'.repeat(14) + '   ',
  '     ' + '%'.repeat(7) + '.' + '%'.repeat(12) + '     ',
]
/** So far she comes before the chain holds her, and so far she goes once it does not. */
const [tight, up] = [size, 14 * size]
const needs = 1

// Where the three ropes are tied: along her deck and on the shore, in pixels from the corner of the deck at home.
const ropes = [
  { u: 8, shore: [-52, 33] },
  { u: 60, shore: [-40, 80] },
  { u: long - 8, shore: [long + 10, 40] },
]

const loose = (it, w) => w.on(it.land, 'untied')
const free = (it, w) => w.on(it.land, 'ship')

// Whoever is under her keel, or in the warm room below, is not shut in by her.
const under = (it, h) => Math.abs(h.x - it.x) < it.w / 2 && h.y > it.y && h.y < it.y0 + 16 * size

function goalOf(it, w) {
  if (free(it, w))
    return it.order === 'down' && !under(it, w.hero) ? 0 : it.order === 'stop' ? it.rise : up
  return it.order === 'up' && loose(it, w) ? tight : 0
}

function groan(it, w) {
  it.strain = 2.6
  it.groans = 0
}

// The world notices after a moment that nothing holds her.
function watched(it, w, dt) {
  const h = w.hero
  const [x, y] = footOf(it)
  const seen = h.old && it.rise >= tight - 1 && w.gear.tools.handheld.sees(x, y - 6)
  const before = it.seen
  // A cast of the chain's foot keeps the links she has already taken
  // out of the picture. Only time really spent looking frees another.
  const held = it.rise >= tight - 1 && marked(w,x,y+24)
  it.seen = seen ? it.seen + dt : held ? before : 0
  if (Math.floor(it.seen * 4) > Math.floor(before * 4)) w.noise('chain', x, y, { soft: true })
  if (it.seen < needs) return
  done(w, it, { x, y })
  w.call('clank', x, y, it, 420)
  if (!w.reduced) w.shake = 0.35
}

/** The end of the chain in the pit, over the floor and under nothing. */
const footOf = (it) => [it.x0 - it.w / 2 - 8, it.y0 + size - 24]

/** Where she is now; after loading before anything else, so that her crew is on board. */
const wayOf = (it, w) => [it.x0, it.y0 - (it.rise ?? (free(it, w) ? up : 0))]

const hull = machine({
  start(it, w) {
    it.rise = free(it, w) ? up : 0
    it.speed = it.strain = it.seen = it.show = 0
    it.dip = it.dipV = 0
    it.fall = free(it, w) ? 1 : 0
    it.slack = loose(it, w) ? 1 : 0
    it.order = null
  },
  step(it, w, dt) {
    const goal = goalOf(it, w)
    const rest = goal - it.rise
    // She takes a while until she moves, and longer until she stops.
    const most = Math.min(26, Math.sqrt(2 * 10 * Math.abs(rest)) + 2)
    it.speed = toward(it.speed, Math.sign(rest) * most, dt * 9)
    const before = it.rise
    const next = Math.abs(rest) < 0.4 ? goal : it.rise + it.speed * dt
    if (next !== before) {
      it.rise = next
      if (!it.go(...wayOf(it, w))) {
        it.rise = before
        it.speed = 0
      }
      if (R(before / 24) !== R(it.rise / 24)) w.noise('creak', it.x, it.y - 60, { soft: true })
      // The dust of a long wait runs off her.
      if (it.rise > tight && R(before / 6) !== R(it.rise / 6))
        dust(w, it.x + ((it.rise * 53) % 360) - 180, it.y + 2, 20, 4)
      if (it.rise === goal) {
        it.speed = 0
        if (goal === tight) {
          it.dipV = 26
          groan(it, w)
          w.call('clank', it.x - it.w / 2, it.y - 40, it, 320)
        } else if (goal === up || !goal) w.call('creak', it.x, it.y - 60, it, 420)
      }
    }
    settle(it, 'dip', 0, dt, 120, 5)
    it.slack = toward(it.slack, loose(it, w) ? 1 : 0, dt * 1.4)
    if (it.fall < 1 && free(it, w)) it.fall = Math.min(1, it.fall + dt * 1.6)
    if (it.strain > 0) {
      const n = Math.floor((2.6 - it.strain) / 0.7)
      if (n >= it.groans && it.groans < (loose(it, w) ? 1 : 3)) {
        it.groans++
        const x = it.x - it.w / 2 + ropes[n].u
        w.call('creak', x, it.y - 100, it, 260, { sound: 'rope', pitch: [0.82, 0.68, 1.12][n] })
        w.noise('wires', x, it.y - 100, { note: [0, -2, 3][n], volume: 0.6 })
      }
      it.strain -= dt
    }
    if (!free(it, w)) watched(it, w, dt)
    const h = w.hero
    const [left, top] = deckOf(it)
    const within = h.x > left + 44 && h.x < left + 356 && h.y > top + 34 && h.y - 20 < top + 130
    it.show = toward(it.show, within && !h.old ? 1 : 0, dt * 5)
  },
  paint(it, b, w, t) {
    const [left, top] = deckOf(it)
    const y = top + R(it.dip)
    // The boards of the platform run across in front of her silk.
    const boards = it.land.top + 33 * size
    balloons(b, left, y, t, [boards, boards + size])
    tied(it, b, left, y, t)
    inside(b.ctx, left + long / 2, y + 132)
  },
})

const shipKind = {
  ...hull,
  obey(it, w, { act, turned }) {
    if (act === 'up') {
      it.order = turned ? 'down' : 'up'
      if (!turned && !loose(it, w) && !free(it, w)) groan(it, w)
      return true
    }
    if (act === 'hold') {
      if (turned && !loose(it, w)) {
        w.set(it.land, 'untied', true, true)
        w.call('thud', it.x - it.w / 2, it.y - 80, it, 320)
      } else if (!turned) it.order = 'stop'
      return true
    }
    return null
  },
  unsaid(it) {
    it.order = null
  },
  left(it, w) {
    Object.assign(it, { order: null, rise: free(it, w) ? up : 0, speed: 0, strain: 0 })
    it.go(...wayOf(it, w))
  },
  // What the crew has to say about it, by the names in `prints.crew`.
  told(it, { act, turned }) {
    if (act === 'come') return 'laugh'
    if (act === 'where') return turned ? 'porthole' : 'chairs'
    return act === 'up' && !turned && it.strain > 0 ? 'ropes' : null
  },
}

function tied(it, b, left, y, t) {
  const [homeLeft, homeTop] = [R(it.x0 - it.w / 2), R(it.y0) - 128]
  for (const [n, { u, shore }] of ropes.entries()) {
    const [X, Y] = [homeLeft + shore[0], homeTop + shore[1]]
    // An iron post on the shore, and round it what is left of the rope.
    b.d(ink, X - 5, Y - 13, 10, 13)
    b.d('#6b7ba6', X - 3, Y - 11, 6, 11)
    b.d('#a9b6cf', X - 3, Y - 11, 2, 11)
    b.d(ink, X - 7, Y - 15, 14, 5)
    b.d('#6b7ba6', X - 6, Y - 14, 12, 2)
    if (it.slack === 1) {
      for (const v of [2, 5]) b.d('#d48a59', X - 8 + v, Y - v, 16, 2)
      continue
    }
    const hum = it.strain > 0 && it.groans === n + 1 ? R(Math.sin(t * 34) * 1.4) : 0
    const [x0, y0] = [left + u, y + 6]
    const steps = Math.max(12, R(Math.hypot(X - x0, Y - y0) / 3))
    for (let i = 0; i <= steps; i++) {
      const k = i / steps
      if (k < it.slack) continue
      const sag = 4 * (it.strain > 0 ? 1 : 9) * k * (1 - k) + it.slack * 40 * k * (1 - k)
      const [px, py] = [x0 + (X - x0) * k, y0 + (Y - 10 - y0) * k + sag + hum]
      b.d('#452b3e', px - 1, py - 1, 4, 5)
      b.d(i % 3 ? '#8a5a4c' : '#ffcc87', px, py, 2, 3)
    }
  }
}

// Her chain. It lies in the pit in a heap as long as she does, stands like a rod when she pulls, and hangs from her
// when it has let go.
function held(it, b, left, y) {
  const [x, foot] = [left + 26, y + 28]
  if (it.fall === 1) return hanging(b, x, foot, 58)
  const [X, Y] = footOf(it)
  if (it.fall > 0) return hanging(b, x, foot, 58 + (Y - foot - 58) * (1 - it.fall))
  const taut = Math.max(0, Math.min(1, it.rise / tight))
  const steps = R(Math.hypot(X - x, Y - foot) / 5)
  for (let i = 0; i <= steps; i++) {
    const k = i / steps
    const sag = (1 - taut) * 20 * 4 * k * (1 - k)
    link(b, x + (X - x) * k - sag * 0.5, foot + (Y - foot) * k + sag * 0.3, i)
  }
  // Its last link stands open round something.
  b.disk(ink, X, Y + 2, 7)
  b.disk('#a9b6cf', X, Y + 2, 6)
  b.disk('#11172f', X, Y + 2, 3)
  if (taut) for (let i=0;i<4;i++)
    b.d(it.seen*4 >= i+1 ? '#a5f3ee' : '#6b7ba6',X-7+4*i,Y+10,3,2)
}
function link(b, x, y, n) {
  b.d(ink, x - 3, y - 3, 7, 7)
  if (n % 2) b.d('#a9b6cf', x - 1, y - 3, 2, 6)
  else {
    b.d('#6b7ba6', x - 2, y - 2, 5, 5)
    b.d('#a9b6cf', x - 2, y - 2, 5, 1)
    b.d(ink, x, y - 1, 1, 3)
  }
}
function hanging(b, x, from, far) {
  chain(b, x, from, from + far)
  b.disk(ink, x, from + far + 4, 6)
  b.disk('#a9b6cf', x, from + far + 4, 5)
  b.disk(ink, x, from + far + 4, 2)
}

// Her side, in front of everything in the hold until somebody is in there.
const sideKind = {
  layer: 8,
  step: (it) => (it.ship ??= it.land.things.find((one) => one.id === it.land.id + '/ship')),
  paint(it, b, w) {
    const { ship: whole } = it
    if (!whole) return
    const [left, top] = deckOf(whole)
    const y = top + R(whole.dip)
    const { ctx } = b
    emit(ctx, left + lit, y + eye, 34 + 30 * whole.show, '#ffcc87', 0.6)
    if (whole.show < 1) {
      ctx.save()
      ctx.globalAlpha *= 1 - whole.show
      outside(ctx, left + long / 2, y + 132)
      named(b, left, y, seer(w, left + 370, y + 24))
      ctx.restore()
    }
    held(whole, b, left, y)
  },
}
const side = { kind: sideKind, w: long, h: 128, free: true }

// In the floor of the hold is a bung as long as she lies on the ground. Once she is up it is gone, and a rope hangs
// from there down to the warm room.
const bungKind = {
  layer: 1,
  box: (it, w) =>
    w.on(it.land, 'ship') ? null : { left: it.x - 8, right: it.x + 8, top: it.y - 16, bottom: it.y },
  rope: (it, w) => (w.on(it.land, 'ship') ? [it.x, it.y - 46, it.land.top + 65 * size] : null),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    if (!w.on(it.land, 'ship')) return
    const end = it.land.top + 65 * size
    b.d(ink, x - 8, y - 16, 16, 32)
    b.d('#6d3945', x - 8, y - 16, 2, 32)
    b.d('#9f514b', x + 6, y - 16, 2, 32)
    for (let v = y - 60; v < end; v += 2) {
      b.d('#452b3e', x - 2, v, 5, 2)
      b.d((v - y) % 10 < 5 ? '#d48a59' : '#8a5a4c', x - 1, v, 3, 2)
    }
  },
}
const bung = { kind: bungKind, w: 16, h: 16, free: true }

/** `things` stand in her hold: `d` is the foot of the opening in her side. Its square is under the middle of her keel. */
export const ship = ({ things, ...more }) =>
  body(shipKind, {
    map,
    bare: true,
    era: 'now',
    chains: null,
    draw: undefined,
    path: wayOf,
    things: { k: bung, s: side, ...things },
    ...more,
  })
