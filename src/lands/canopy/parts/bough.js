import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { still } from '../../kit/paint/decor.js'
import { clump } from '../look/leaves.js'

// A bough is held at its trunk and free at its tip. Whatever lies on it weighs as much as it is far out, the
// tip sinks by that, and when a great deal of it is gone at once the bough snaps back and throws the rest.
const R = Math.round
const { gravity } = defaultMovement
// Squares a second at which it gives way, and px a second at which it comes back.
const slow = 12
const quick = 540
// For so long it remembers what lay on it a moment ago.
const memory = 0.15
const enough = 1

const along = (it, x) => ((x - it.x) * it.dir) / it.w + 0.5
const lever = (u) => Math.max(0, Math.min(1, u * 1.5))
const sag = (it, u) => it.sunk * size * u * u

/** Everybody who stands or lies on it, as `[body, weight, place]`. */
function guests(it, w) {
  const list = []
  const h = w.hero
  if (h?.ground === it) list.push([h, h.weight(), along(it, h.x)])
  for (const other of w.awake)
    if (other.under === it) list.push([other, (other.weight ?? 1) + w.load(other), along(it, other.x)])
  return list
}

function fling(it, w, rise) {
  const up = Math.min(quick, Math.sqrt(2 * gravity * 2 * rise * size))
  for (const [body, , u] of guests(it, w)) {
    if (u < 0.5) continue
    body.vy = -up
    if (body === w.hero)
      Object.assign(body, { ground: null, coyote: 0, buffer: 0, flung: true, aloft: true })
    else {
      body.under = null
      body.vx = it.dir * 60
    }
  }
  w.call('creak', it.x, it.y, it, 200)
}

const kind = {
  layer: 1,
  floorAt: { kind: 'wood' },
  floor(it, x) {
    const u = along(it, x)
    return u < 0 || u > 1 ? null : it.homeY + sag(it, u)
  },
  // How low it is with her where she stands, whatever else lies on it already.
  borne(it, x) {
    const u = along(it, x)
    if (u < 0 || u > 1) return null
    return it.homeY + Math.max(it.sunk, Math.min(it.most, it.give * lever(u))) * size * u * u
  },
  start(it) {
    // `extra` is what weighs on its tip without being a load: birds, a goat, bees.
    Object.assign(it, { sunk: 0, extra: 0, past: [], from: null })
  },
  step(it, w, dt) {
    const m = guests(it, w).reduce((sum, [, weight, u]) => sum + weight * lever(u), it.extra)
    it.past = it.past.filter(([, at]) => w.time - at < memory)
    const goal = Math.min(it.most, it.give * m)
    if (
      it.from === null &&
      Math.max(m, ...it.past.map(([was]) => was)) - m >= enough &&
      it.sunk > goal
    ) {
      it.from = it.sunk
      it.past = []
    }
    it.past.push([m, w.time])
    if (it.from !== null) {
      it.sunk = Math.max(goal, it.sunk - (quick / size) * dt)
      if (it.sunk === goal) {
        fling(it, w, it.from - goal)
        it.from = null
        it.past = []
      }
    } else it.sunk += Math.max(-slow * dt, Math.min(slow * dt, goal - it.sunk))
    const low = it.sunk >= 3.5
    if (low !== !!it.low) w.set(it.land, it.name + '-low', (it.low = low))
  },
  paint(it, b) {
    const from = it.x - (it.dir * it.w) / 2
    const hung = (u) => it.homeY + sag(it, u)
    const tip = R(from + it.dir * it.w)
    const end = R(hung(1))
    for (let n = 0; n < it.w; n++) {
      const u = n / it.w
      const x = it.dir > 0 ? from + n : from - 1 - n
      const y = R(hung(u))
      const thick = R((13 - 8 * u) * it.stout + 1.2 * Math.sin(n * 0.23))
      b.d(ink, x, y - 1, 1, thick + 3)
      b.d('#41234b', x, y, 1, thick + 1)
      b.d('#6d3945', x, y, 1, Math.max(2, thick - 2))
      b.d('#9f514b', x, y, 1, Math.max(2, thick * 0.45))
      b.d('#ffcc87', x, y, 1, 1)
      // The bark opens where it bends.
      if (n % 9 === 4 && it.sunk * u > 1.2) b.d(ink, x, y, 1, 2 + it.sunk * u * 0.6)
      else if (n % 23 === 7) b.d('#6d3945', x, y + 1, 2, 3)
    }
    collar(b, from, it.homeY, it.dir, it.stout)
    // One pair of leaves stands up for every square it has sunk.
    for (let n = 0; n < 6; n++) {
      const u = 0.12 + n * 0.055
      leaf(b, R(from + it.dir * it.w * u), R(hung(u)), it.sunk >= n + 0.5)
    }
    if (it.nest) nested(b, from, it, hung, tip)
    if (it.crown) balls[it.crown === 'small' ? 1 : 0](b.ctx, tip - it.dir * 10, end + 40)
  },
}

function collar(b, x, y, dir, stout) {
  for (let n = 0; n < 8; n++) {
    const high = R((22 - n * 2) * stout)
    const u = dir > 0 ? x + n - 2 : x - n + 1
    b.d(ink, u, y - 3 + (n >> 1), 1, high + 3)
    b.d('#6d3945', u, y - 2 + (n >> 1), 1, high)
    b.d('#c57351', u, y - 2 + (n >> 1), 1, 2)
  }
}

function leaf(b, x, y, up) {
  if (up) {
    b.d(ink, x - 1, y - 11, 4, 11)
    b.d('#6fa05c', x, y - 10, 2, 9)
    b.d('#ffe59a', x, y - 10, 1, 4)
  } else {
    b.d(ink, x - 4, y - 3, 9, 3)
    b.d('#3a7a55', x - 3, y - 2, 7, 1)
  }
}

// A nest at the trunk with a red thread in it, and cones at the tip: here a flock is at home.
function nested(b, from, it, hung, tip) {
  const u = 0.07
  const [x, y] = [R(from + it.dir * it.w * u), R(hung(u))]
  b.disk(ink, x, y - 4, 11, 6)
  b.disk('#6d3945', x, y - 4, 10, 5)
  for (let n = 0; n < 9; n++) b.line(n % 2 ? '#c57351' : '#41234b', x - 9 + n * 2, y - 6 + (n % 3), x - 5 + n * 2, y - 2 - (n % 2)) // prettier-ignore
  b.d(ink, x - 7, y - 9, 14, 3)
  b.d('#e0483f', x - 9, y - 5, 19, 1)
  b.d('#e0483f', x + 6, y - 5, 1, 13)
  b.d('#e0483f', x + 7, y + 7, 1, 5)
  for (const [n, long] of [7, 12, 5].entries()) {
    const v = R(hung(1 - n * 0.05)) + 5
    const c = tip - it.dir * (4 + n * 9)
    b.d('#2a1c33', c, v, 1, long)
    b.disk(ink, c, v + long + 4, 4, 5)
    b.disk('#8d4c47', c, v + long + 4, 3, 4)
    b.d('#d48a59', c - 2, v + long + 1, 3, 1)
    b.d('#d48a59', c - 2, v + long + 4, 3, 1)
  }
}

const greens = ['#0e1f2c', '#23564a', '#3a7a55', '#6fa05c', '#ffe59a']
const balls = [
  still(128, 92, (b) => clump(b, 64, 50, 46, 30, greens, 3)),
  still(88, 66, (b) => clump(b, 44, 36, 28, 20, greens, 9)),
]
/** How far the tip hangs below its rest, in pixels, for whatever is tied to it. */
export const hangs = (it) => it.sunk * size

/**
 * A bough that gives way. `root` and `tip` are squares of the land: the column next to the trunk and the last one;
 * `row` is how high it rests. The tip sinks `give` squares for every weight at it, `most` at the most. While it
 * hangs 3.5 squares or lower, `<id>-low` is set.
 *
 * - `extra` on the thing: weight at the tip that is no load, for whoever sits there. Taking it away throws.
 * - `crown` a ball of leaves at the tip (`'small'` for less), `nest` a flock lives there
 *
 * @param {{ id: string, root: number, tip: number, row: number, give?: number, most?: number, stout?: number,
 *   crown?: boolean | string, nest?: boolean, era?: string }} options
 */
export function bough({ root, tip, row, give = 2, most = 6, stout = 1, ...more }) {
  const long = Math.abs(tip - root) + 1
  return {
    kind,
    ...more,
    free: true,
    square: [Math.min(root, tip), row - 1],
    dx: ((long - 1) * size) / 2,
    dir: Math.sign(tip - root),
    w: long * size,
    h: 3 * size,
    give,
    most,
    stout,
  }
}
