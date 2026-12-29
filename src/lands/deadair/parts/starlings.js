import { ink } from '../../../art/brush.js'
import { alive } from '../../kit/screen/alive.js'
import { living } from '../../kit/screen/effects.js'
import { branch } from '../look/fixtures.js'
import { figure } from '../look/numerals.js'
import { channelOf, slip } from '../channels.js'
import { goesHome } from './belongs.js'
import { xOf, yOf } from '../places.js'

// Birds on an aerial. As long as they sit the reception is good. When they fly up it slips to the next programme,
// for everybody and everywhere, and when they have settled it slips back.
const R = Math.round
const hasty = 105
const airborne = 8
const [rising, homing] = [0.9, 1.5]
/** What sends them up, from as far as one hears clapping across the hall. */
const alarming = new Set(['thud', 'crack', 'bell', 'pop', 'roar', 'applause'])
const ears = 416
const apart = 9
// How long a sandwich lasts, and what they make of it: nothing else matters.
const fed = 60

// Once there is colour one sees the green and violet in the black.
const plumage = ['#2f3f63', '#5b4a86']
// On the aerial they are birds of snow like all that lives here.
const sitting = [
  [
    ['#000', 3, 0, 4, 3],
    ['#000', 7, 1, 2, 1],
    ['#000', 1, 3, 6, 4],
    ['#000', 0, 6, 3, 2],
    ['#000', 4, 7, 1, 2],
  ],
  // Head down, looking for something under a wing.
  [
    ['#000', 5, 3, 4, 3],
    ['#000', 1, 2, 6, 5],
    ['#000', 0, 5, 2, 3],
    ['#000', 4, 7, 1, 2],
  ],
].map((parts, n) => {
  const shape = (more) =>
    alive(10, 9, (b) => parts.forEach(([tone, ...box]) => b.d(tone, ...box)), {
      grain: 1,
      seed: 4 + n,
      ...more,
    })
  return { snowy: shape({}), plain: shape({ tones: plumage }) }
})

// In the air there is no snow on them: the one light tone that the picture lets through as it is.
const clear = '#f7f8fb'
function flying({ d }, x, y, dir, wing) {
  const u = (from, wide) => (dir > 0 ? x + from : x - from - wide)
  for (const more of [1, 0]) {
    const tone = more ? ink : clear
    d(tone, u(-4 - more, 9 + 2 * more), y - more, 9 + 2 * more, 2 + 2 * more)
    d(tone, u(5 - more, 2 + 2 * more), y - 1 - more, 2 + 2 * more, 2 + 2 * more)
    const [top, tall] = wing ? [y - 5, 5] : [y + 1, 4]
    d(tone, u(-2 - more, 4 + 2 * more), top - more, 4 + 2 * more, tall + 2 * more)
  }
}

const ease = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v))

/** Where every bird sits: along the arms, which are given as for the aerials in look/fixtures.js. */
function seatsOf({ arms }, x, foot) {
  return arms.flatMap(([up, left, right], row) => {
    const n = Math.floor((left + right - 4) / apart)
    return Array.from({ length: n }, (_, i) => [
      x - left + 6 + i * apart + ((row + i * 5) % 3),
      foot - up,
    ])
  })
}

/** Something that rushes past under them: herself, or whatever she has thrown. */
function rushed(it, w) {
  const [c0, r0, c1, r1] = it.under
  const below = (x, y) => x > xOf(c0) && x < xOf(c1) && y > yOf(r0) && y <= yOf(r1)
  const h = w.hero
  if (!h.ride && below(h.x, h.y) && Math.hypot(h.vx, h.vy) > hasty) return true
  return w.awake.some(
    (one) =>
      one.what &&
      one !== w.carried &&
      below(one.x, one.y) &&
      Math.hypot(one.vx ?? 0, one.vy ?? 0) > hasty,
  )
}

/** A sandwich that lies under them. */
function crumbs(it, w) {
  const [c0, , c1] = it.under
  return w.awake.find(
    (one) =>
      one.what === 'sandwich' &&
      one !== w.carried &&
      one.under &&
      w.here(one, false) &&
      one.x > xOf(c0) - 24 &&
      one.x < xOf(c1) + 24 &&
      one.y > it.y &&
      one.y < it.homeY + 100,
  )
}

function fly(it, w) {
  if (it.land.state.knob === 5 || it.full > 0) return
  const fresh = it.up === null
  // A second fright keeps up whoever is about to settle, and does not lift those anew who are up already.
  it.up = fresh ? 0 : Math.min(it.up, rising)
  if (!fresh) return
  w.noise('wings', it.x, it.y)
  w.puff({
    x: it.x,
    y: it.y,
    count: 5,
    spread: 40,
    wide: 30,
    vy: -12,
    gravity: 26,
    life: 1.4,
    colors: ['#f7f8fb'],
  })
  slip(it.land, w, true)
}

// Aerials without birds dissolve with the ground when she stands. These are alive, so their birds never sit on nothing.
const alight = [living[0], living[1], living[1]]
const rod = ({ d }, x, y, w, h) => {
  d(alight[0], x - 1, y - 1, w + 2, h + 2)
  d(alight[1], x, y, w, h)
}
/** Where there is no tree of iron to sit on, a smaller one hangs from the roof. */
function aerial(b, { homeX: x, homeY: foot, hangs, arms }) {
  rod(b, x - 2, foot - hangs - 4, 4, hangs - 8)
  for (const [up, left, right] of arms) {
    rod(b, x - left, foot - up, left + right, 2)
    for (let u = -left + 4; u < right; u += 15) if (Math.abs(u) > 5) rod(b, x + u, foot - up - 6, 2, 14)
  }
}

const kind = {
  always: true,
  layer: 3,
  start(it) {
    it.up = null
    it.full = it.lull = 0
    it.seats = seatsOf(it, it.homeX, it.homeY)
    it.x = it.homeX
    it.y = it.homeY - Math.max(...it.arms.map(([up]) => up))
  },
  // Sound travels up the metal stem. She can reach the lower crossbar
  // even if the birds themselves are out of range.
  toolPoint: (it, w) => ({ x: it.homeX, y: Math.max(it.y, Math.min(it.homeY - 16, w.hero.y - 19)) }),
  acceptsTool: (it, w, tool) =>
    it.land.state.knob !== 5 && !it.full && (tool === 'flag' || it.up === null),
  touchedBy: {
    flag(it, w) {
      it.lull = 0
      fly(it, w)
    },
    fork(it, w) {
      it.lull = 9
      w.noise('starling', it.x, it.y, { soft: true })
    },
  },
  hear(it, w, { name, by }) {
    // Whoever pulls for applause rings a very small bell. It is the hands that are too much for them.
    if (alarming.has(name) && by?.sets !== 'clap') fly(it, w)
  },
  step(it, w, dt) {
    const calm = it.up === null
    it.full = Math.max(0, it.full - dt)
    it.lull = Math.max(0, it.lull - dt)
    const crumb = calm && !it.full && w.ticks % 20 === 0 && crumbs(it, w)
    if (crumb) {
      // It is eaten to the last crumb, and there is another one where it came from.
      it.full = fed
      w.noise('starling', crumb.x, crumb.y)
      w.puff({ x: crumb.x, y: crumb.y - 4, count: 8, spread: 30, gravity: 60, colors: ['#f7f8fb'] })
      goesHome(crumb, w)
    }
    if (!it.lull && w.ticks % 2 === 0 && (calm || it.up > rising) && rushed(it, w)) fly(it, w)
    if (it.up === null) {
      if (w.ticks % 600 === 0 && Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 260)
        w.noise('starling', it.x, it.y, { soft: true })
      return
    }
    it.up += dt
    if (it.up < airborne) return
    it.up = null
    const { land } = it
    if (!land.things.some((one) => one.kind === kind && one.up !== null)) slip(land, w, false)
  },
  paint(it, b, w) {
    const plain = w.on(it.land, 'colour')
    if (it.hangs) aerial(b, it)
    else if (!plain) branch(b, it.homeX, it.homeY, it, alight)
    // A dial is built into the stem, just below the birds. Which stair
    // is carrying her changes with it, without painting over the ascent.
    if (!it.hangs) {
      const x = it.homeX,
        y = it.homeY - 82
      b.d(ink, x - 8, y - 9, 17, 18)
      b.d('#4a506e', x - 7, y - 8, 15, 16)
      b.d(ink, x - 6, y - 7, 13, 14)
      figure(b, channelOf(it.land.state), x - 3, y - 5, 2, it.up !== null ? '#fff3bb' : '#8d9cc4')
    }
    if (it.up !== null) return
    const seen = plain ? 'plain' : 'snowy'
    for (const [n, [x, y]] of it.seats.entries()) {
      const picks = !!it.lull || (!w.reduced && (w.time * 0.7 + n * 1.37) % (it.full ? 1.6 : 5) < 0.7)
      sitting[Number(picks)][seen](b.ctx, x, y, (n * 7) % 3 ? 1 : -1)
    }
  },
  near(it, b, w) {
    if (it.up === null) return
    const [wide, tall, high] = it.whirl
    const out = Math.min(ease(it.up / rising), ease((airborne - it.up) / homing))
    for (const [n, [x, y]] of it.seats.entries()) {
      // Each on a round of its own, so that together they are a cloud that turns itself inside out.
      const angle = (w.reduced ? 0 : it.up * (1.1 + (n % 4) * 0.13)) + n * 2.4
      const far = 0.55 + 0.45 * Math.sin(n * 5.1)
      const u = it.x + Math.cos(angle) * wide * far
      const v = it.y - high + Math.sin(angle * 1.7 + n) * tall
      const wing = !w.reduced && (it.up * 2.6 + n * 0.37) % 1 < 0.5
      flying(b, R(x + (u - x) * out), R(y - 6 + (v - y + 6) * out), Math.sin(angle) > 0 ? -1 : 1, wing)
    }
  },
}

/**
 * A flock on an aerial, whose foot is where this stands. `arms` are the rods they sit on, `[height, left, right]`
 * in pixels. `under` is the place under them, `[column, row, column, row]` of the land, that nobody may rush
 * through: whoever crawls there does not disturb them. `tall` is the post of that
 * aerial. `whirl` is the cloud they make in the air: half its
 * width, half its height, and how far it is over their seats. With `hangs` it brings its own aerial, which hangs from
 * the roof so many pixels over the foot.
 */
export const flock = ({ whirl = [92, 26, 26], ...more }) => ({
  kind,
  w: 16,
  h: 16,
  keen: ears - 260,
  whirl,
  free: true,
  ...more,
})
