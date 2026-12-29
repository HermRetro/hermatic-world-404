import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { still } from '../../kit/paint/decor.js'
import { windAt } from '../../kit/parts/currents/winds.js'
import { clump } from '../look/leaves.js'

// A bough is held at its trunk and free at its tip. Whatever lies on it weighs as much as it is far out, the
// tip sinks by that, and when a great deal of it is gone at once the bough snaps back and throws the rest.
const R = Math.round
const { gravity } = defaultMovement
// Squares a second at which it gives way, and px a second at which it comes back.
const slow = 12
const quick = 540
// So many squares over where it rests by itself it throws at the most.
const highest = 7
// For so long it remembers what lay on it a moment ago.
const memory = 0.15
const enough = 0.8
// So long after her own leap it still takes her along, if the others only leave then.
const late = 0.4

const along = (it, x) => ((x - it.x) * it.dir) / it.w + 0.5
const lever = (u) => Math.max(0, Math.min(1, u * 1.5))
const sag = (it, u) => it.sunk * size * u * u

// What she has just put down has not come to lie yet. It does not bend the bough, and it is not gone either.
function falls(it, w, other) {
  if (!other.what || other.under || other === w.carried || !(Math.abs(other.vy) < 160)) return false
  const u = along(it, other.x)
  const gap = u < 0 || u > 1 ? 99 : it.homeY + sag(it, u) - other.y
  return gap > -6 && gap < 14 && other.vy >= 0
}

// Nor is she, while it gives way under her faster than she falls, or under a stone she stands on.
function sinks(it, h) {
  if (!h || h.ground || h.ride || h.hold || h.vy < 0) return false
  const u = along(it, h.x)
  const gap = u < 0 || u > 1 ? 99 : it.homeY + sag(it, u) - h.y
  return gap > -6 && gap < 26
}

/** Everybody who stands or lies on it, as `[body, weight, place]`. A load that sleeps weighs as much as ever. */
function guests(it, w) {
  const list = []
  it.lying ??= new Set(it.land.things.filter((other) => other.under === it))
  for (const other of w.awake) if (other.under === it) it.lying.add(other)
  for (const other of it.lying) if (other.under !== it || other.gone) it.lying.delete(other)
  const h = w.hero
  if (h?.ground === it) list.push([h, h.weight(), along(it, h.x)])
  for (const other of it.lying)
    list.push([other, (other.weight ?? 1) + w.load(other), along(it, other.x)])
  return list
}

/** Whether she leapt off its outer half a moment ago and is still close enough to be caught by it. */
function leapt(it, w) {
  const h = w.hero
  if (!h || h.ground || h.ride || h.hold || w.time - it.stood > late) return false
  const u = along(it, h.x)
  return u >= 0.5 && u <= 1.2 && h.y > it.homeY + sag(it, Math.min(1, u)) - 40
}

/** Sends somebody up with it, and twice as far again as it rises itself. */
function send(it, w, body, goal) {
  const over = Math.max(1, Math.min(highest, 2 * (it.sunk - goal) - goal / 3))
  const to = it.homeY - over * size
  body.vy = -Math.sqrt(2 * gravity * Math.max(0, body.y - to))
  if (body === w.hero) {
    // Whoever waits up there for her knows by whom she was sent.
    it.threw = w.time
    Object.assign(body, { ground: null, coyote: 0, buffer: 0, dropping: 0, flung: true, aloft: true })
    return
  }
  body.under = null
  body.vx = it.dir * 60
  body.thrown?.(body, w, it)
}

function snap(it, w, all, goal) {
  for (const [body, , u] of all) if (u >= 0.5) send(it, w, body, goal)
  const rise = it.sunk - goal
  w.call('creak', it.x, it.y, it, 200, { sound: 'bough', pitch: 1.25 })
  w.shake = Math.max(w.shake, 0.04 * rise)
  // Leaves come off its crown.
  const tip = it.x + (it.dir * it.w) / 2
  w.puff({ x: tip - it.dir * 12, y: it.homeY + it.sunk * size, vy: -40, spread: 60, wide: 40, count: 4 + R(rise * 2), life: 1.1, gravity: 130, size: 2, colors: ['#6fa05c', '#b9c46a', '#3a7a55'] }) // prettier-ignore
}

const kind = {
  layer: 1,
  // It hangs lower than where it rests. Coming from below she would wake what lies on it first, and that would find
  // nothing under it.
  always: true,
  floorAt: { kind: 'wood' },
  hear(it,w,call) {
    // She can invite them from the tip, but only still air lets them land.
    if (it.nest && call.name==='whistle' && w.hero.ground===it) it.invited=w.time+7
  },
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
    Object.assign(it, {
      sunk: 0,
      lying: null,
      extra: 0,
      past: [],
      from: null,
      stood: -9,
      shared: false,
      invited: 0,
      sway: 0,
      threw: -9,
    })
  },
  step(it, w, dt) {
    const all = guests(it, w)
    // A wet print left on the tip weighs like a passenger, but nothing
    // is flung from the branch when the ink is lifted or dries.
    const print=w.gear.tools.pocket.print
    const load = print?.floor===it ? lever(along(it,print.x)) : 0
    const sum = (list) => list.reduce((m, [, weight, u]) => m + weight * lever(u), it.extra+load)
    const m = sum(all)
    if(it.nest) it.sitting = all.find(([body])=>body.weighs)?.[0].sits ?? 0
    const almost =
      w.awake.reduce((sum, one) => sum + (falls(it, w, one) ? one.weight : 0), 0) +
      (sinks(it, w.hero) ? w.hero.weight() : 0)
    const others = sum(all.filter(([body]) => body !== w.hero))
    if (w.hero?.ground === it) it.stood = w.time
    it.past = it.past.filter(([, at]) => w.time - at < memory)
    const goal = Math.max(it.held && w.on(it.land, it.held) ? 4 : 0, Math.min(it.most, it.give * m))
    const lost = Math.max(m, ...it.past.map(([was]) => was)) - m - almost
    const left = Math.max(others, ...it.past.map(([, , was]) => was)) - others
    it.past.push([m, w.time, others])
    if (lost >= enough && it.sunk > goal) {
      // She may have been the first to leap, and the others left a moment after her.
      if (left >= enough && leapt(it, w)) send(it, w, w.hero, goal)
      snap(it, w, all, goal)
      it.quick = true
      it.past = [[m, w.time, others]]
    }
    if (it.quick) {
      it.sunk = Math.max(goal, it.sunk - (quick / size) * dt)
      it.quick = it.sunk > goal
    } else it.sunk += Math.max(-slow * dt, Math.min(slow * dt, goal - it.sunk))
    bend(it, w, m, dt)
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
    if (it.nest) {
      nested(b, from, it, hung, tip)
      // A little row of eight seeds. Each quarter-weight cracks one.
      for(let n=0;n<8;n++) {
        const u=0.18+n*0.048
        const x=R(from+it.dir*it.w*u)
        const y=R(hung(u))+5
        b.d(ink,x-1,y-1,4,4)
        b.d(n<it.sitting?'#fff3bb':'#8d4c47',x,y,2,2)
      }
    }
    if (it.crown) balls[it.crown === 'small' ? 1 : 0](b.ctx, tip - it.dir * 10 + R(it.sway), end + 40)
  },
}

// What one hears and sees of it: it creaks while it gives way, and its crown leans with the wind.
function bend(it, w, m, dt) {
  // One creak as the load takes up the slack, lower under a heavier load.
  if (m > (it.borneWeight ?? 0) + 0.14 && it.sunk > 0 && w.time >= (it.nextCreak ?? 0)) {
    const pitch = (it.dir > 0 ? 1.25 : 1) / (1 + 0.14 * m)
    w.call('creak', it.x + (it.dir * it.w) / 3, it.y + it.sunk * 7, it, 240, { sound: 'bough', pitch })
    it.nextCreak = w.time + 0.75
    it.borneWeight = m
  }
  it.borneWeight = Math.min(it.borneWeight ?? 0, m)
  if (!it.crown) return
  const tip = it.x + (it.dir * it.w) / 2
  const air = windAt(w, tip - it.dir * 60, it.homeY + it.sunk * size) / 70
  it.sway += (Math.max(-4, Math.min(4, air)) - it.sway) * Math.min(1, dt * 5)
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
 * - `held` a signal that keeps it down for good, four squares deep
 * - `extra` on the thing: weight at the tip that is no load, for whoever sits there. Taking it away throws.
 * - `crown` a ball of leaves at the tip (`'small'` for less), `nest` a flock lives there
 *
 * @param {{ id: string, root: number, tip: number, row: number, give?: number, most?: number, stout?: number, held?: string,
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
