import { ink } from '../../../art/brush.js'
import { sided, limb } from '../../kit/parts/creatures/art.js'
import { air, colOf, rowOf, solid } from '../../kit/tiles.js'

// A dog in one line, without legs: those come later. It is on the paper and not on the ground, so it slides after her
// through rock and past floors and stops where the paper ends. Its belly is open and always as high as her feet.
// It goes to every draught, and when she sits down near a gap it lies down in it.
const white = '#dfeeff'
const behind = 32
const size = 16
/** So near to a gap she has to sit, in pixels. */
const near = 4.5 * size
/** So far away she may go before it gets up by itself. */
const leash = 30 * size

// The line from the hind end of the belly round to its front end, the same corners in every pose.
const poses = {
  stand: [
    [-13, 0],
    [-16, -3],
    [-16, -11],
    [-21, -17],
    [-16, -11],
    [8, -11],
    [10, -20],
    [13, -24],
    [15, -20],
    [23, -17],
    [23, -13],
    [15, -12],
    [12, 0],
    [9, 0],
  ],
  nose: [
    [-13, 0],
    [-16, -3],
    [-16, -13],
    [-19, -22],
    [-16, -13],
    [6, -10],
    [10, -14],
    [10, -20],
    [15, -14],
    [24, -7],
    [23, -3],
    [15, -4],
    [11, 0],
    [8, 0],
  ],
  beside: [
    [-13, 0],
    [-17, -3],
    [-15, -8],
    [-22, -6],
    [-15, -8],
    [6, -9],
    [9, -17],
    [12, -21],
    [14, -17],
    [22, -14],
    [22, -10],
    [14, -9],
    [13, 0],
    [9, 0],
  ],
  // Flat on the gap, from end to end of it.
  plug: [
    [-16, 0],
    [-18, -3],
    [-15, -8],
    [-24, -4],
    [-15, -8],
    [3, -9],
    [8, -11],
    [5, -4],
    [12, -11],
    [21, -7],
    [21, -2],
    [15, -1],
    [16, 0],
    [16, 0],
  ],
}

/** Blue paper, or ground no deeper than a slope of it. Behind open air there is none. */
function paper(it, w, x, y) {
  if (w.plane.landAt(x, y - 8) !== it.land) return false
  let r = rowOf(y - 8)
  for (let n = 0; n < 4; n++, r--) {
    const bits = w.plane.bitsAt(colOf(x), r)
    if (!(bits & solid)) return !(bits & air)
  }
  return false
}

/** Every open gap as wide as itself, `{ x, y, of }`. */
function* draughts(land) {
  for (const of of land.things) {
    if (!of.kind.outline || of.real || of.gone) continue
    for (const { at, wide, shut } of of.gaps)
      if (wide === 2 && shut === undefined) yield { x: of.home.x + at[0], y: of.home.y + at[1], of }
  }
}
function draughtNear(it, h, reach) {
  let best = null
  for (const gap of draughts(it.land)) {
    const far = Math.abs(gap.x - h.x)
    if (far > reach || Math.abs(gap.y - h.y) > 40) continue
    if (!best || far < Math.abs(best.x - h.x)) best = gap
  }
  return best
}

function ahead(it, h) {
  const gap = draughtNear(it, { x: h.x + 65 * h.dir, y: h.y }, 73)
  return gap && (gap.x - h.x) * h.dir >= -6 ? gap : null
}

function turnTo(it, mood) {
  if (it.mood === mood) return
  it.was = shape(it)
  it.mood = mood
  it.mix = 0
}
const shape = (it) => {
  const goal = poses[{ follow: 'stand' }[it.mood] ?? it.mood]
  return goal.map(([x, y], n) => [
    it.was[n][0] + (x - it.was[n][0]) * it.mix,
    it.was[n][1] + (y - it.was[n][1]) * it.mix,
  ])
}

// Pulled to its goal as if by a rubber band, so that it slides a little too far with goodwill.
function slide(it, w, x, y, dt) {
  const [stiff, drag] = w.reduced ? [60, 16] : [52, 10]
  for (const [at, v, goal] of [
    ['x', 'vx', x],
    ['y', 'vy', y],
  ]) {
    const far = goal - it[at]
    it[v] += (Math.max(-90, Math.min(90, far)) * stiff - it[v] * drag) * dt
    it[at] += it[v] * dt
    if (Math.abs(goal - it[at]) < 0.4 && Math.abs(it[v]) < 5) {
      it[at] = goal
      it[v] = 0
    }
  }
}

function rise(it, w) {
  it.gap = null
  it.plugs = 0
  turnTo(it, 'follow')
  w.noise('dog', it.x, it.y)
}

const kind = {
  name: 'dog',
  // A whistle sends the paper dog into the draught in front of her.
  // It has to slide all the way there before the ink will hold.
  touchedBy: {
    flag(it, w) {
      if (it.gap) return kind.use(it, w)
      it.gap = ahead(it, w.hero)
      if (it.gap) w.noise('dog', it.x, it.y)
    },
  },
  acceptsTool: (it, w) => it.met && !it.busy && !!(it.gap || ahead(it, w.hero)),
  toolPoint(it, w) {
    const at = it.gap ?? ahead(it, w.hero)
    return at && { x: at.x, y: at.y - 6 }
  },
  always: true,
  layer: 0,
  start(it, w) {
    it.x = it.homeX
    it.y = it.homeY
    it.vx = it.vy = 0
    it.dir = it.side = -1
    it.turning = it.still = 0
    it.mood = 'follow'
    it.was = poses.stand
    it.mix = 1
    it.gap = null
    it.plugs = 0
    it.goal = [it.homeX, it.homeY]
    it.met = w.kept(it)
    it.wet = false
    it.busy = false
  },
  prompt: (it) => (it.mood === 'plug' && !it.busy ? 'Call' : null),
  wants: (it) => kind.prompt(it),
  use(it, w) {
    rise(it, w)
    it.rested = true
    return 'operate'
  },
  step(it, w, dt) {
    if (it.busy) return
    const h = w.hero
    it.mix = w.reduced ? 1 : Math.min(1, it.mix + dt * 6)
    if (!it.met) {
      if (Math.abs(h.x - it.x) > 130 || Math.abs(h.y - it.y) > 90) return
      it.met = true
      w.keep(it)
      w.noise('dog', it.x, it.y)
    }
    if (it.gap) return lying(it, w, dt)
    // Called up, it does not lie down again until she has stood up herself.
    if (!h.sit) it.rested = false
    it.still = Math.abs(h.vx) < 12 && h.ground ? it.still + dt : 0
    const gap = it.still > 0.3 || h.sit > 0 ? draughtNear(it, h, near) : null
    if (gap && h.sit > 0 && !it.rested) {
      it.gap = gap
      return
    }
    follow(it, w, gap, dt)
  },
  paint(it, b, w, t) {
    if (it.busy) return
    const d = sided(b, it.x, it.y, it.dir)
    const line = shape(it)
    const quick = Math.min(1, Math.abs(it.vx) / 200)
    // Fast, it is drawn out behind itself; glad, only its tail moves.
    const lag = w.reduced ? 0 : quick * 5
    const wag = w.reduced ? 0 : Math.sin(t * (it.gap ? 4 : 11)) * (it.gap || quick > 0.5 ? 1 : 3)
    const wave = w.reduced ? 0 : quick * 1.6
    const points = line.map(([x, y], n) => [
      x + (y * it.dir * Math.sign(it.vx) * lag) / 14 + (n === 3 ? wag : 0),
      y + (n > 0 && n < 6 ? Math.sin(t * 16 + n) * wave : 0),
    ])
    const strokes = points.slice(1).map((end, n) => [...points[n], ...end])
    if (it.mood === 'plug') strokes.push([...points[0], ...points[13]])
    for (const [a, c, u, v] of strokes) limb(d, ink, a - 1, c - 1, u - 1, v - 1, 3)
    if (it.wet) for (const n of [0, 0.35, 0.7]) limb(d, '#5b92c4', ...ear(points, n), 2)
    for (const one of strokes) limb(d, white, ...one, 1)
    const [x, y] = points[8]
    const shut = it.mood === 'plug' && it.mix === 1 && !w.reduced && t % 5 < 2.4
    d(white, x + 1, y + 4, shut ? 3 : 2, shut ? 1 : 2)
  },
}

const ear = (points, n) => {
  const [tip, left, right] = [points[7], points[6], points[8]]
  return [tip[0], tip[1] + 2, left[0] + (right[0] - left[0]) * n, left[1] + (right[1] - left[1]) * n]
}

function lying(it, w, dt) {
  const { gap } = it
  const h = w.hero
  slide(it, w, gap.x, gap.y, dt)
  const there = Math.abs(it.x - gap.x) < 2 && Math.abs(it.y - gap.y) < 2
  if (there && it.mood !== 'plug') {
    turnTo(it, 'plug')
    w.noise('rustle', it.x, it.y)
  }
  it.plugs = there ? 2 : 0
  if (gap.of.real) {
    // The ink stood against it, and one ear hung in.
    it.wet = true
    it.plugs = 0
    return rise(it, w)
  }
  if (Math.abs(h.x - it.x) < leash && Math.abs(h.y - it.y) < leash) return
  it.plugs = 0
  rise(it, w)
}

function follow(it, w, gap, dt) {
  const h = w.hero
  it.plugs = 0
  if (h.dir === it.side) {
    it.turning += dt
    if (it.turning > 0.25) it.side = -h.dir
  } else it.turning = 0
  // Its belly is where her feet are; a jump of hers does not concern it.
  const level = h.ground || h.hold || Math.abs(h.y - it.goal[1]) > 72 ? h.y : it.goal[1]
  const goal = gap
    ? [gap.x + Math.sign(it.x - gap.x || -1) * 26, gap.y]
    : [h.x + it.side * behind, level]
  if (paper(it, w, ...goal)) it.goal = goal
  // From too far away it comes in at the edge of the picture.
  const [x, y] = it.goal
  if (Math.abs(x - it.x) > 760 || Math.abs(y - it.y) > 520) {
    const from = x + it.side * 420
    if (paper(it, w, from, y)) Object.assign(it, { x: from, y, vx: 0, vy: 0 })
  }
  slide(it, w, x, y, dt)
  const at = gap ? gap.x : h.x
  if (Math.abs(it.vx) > 60) it.dir = Math.sign(it.vx)
  else if (Math.abs(at - it.x) > 6) it.dir = Math.sign(at - it.x)
  turnTo(it, gap ? 'nose' : h.sit > 0.6 ? 'beside' : 'follow')
}

/** There is one. `it.busy` from outside keeps it where it is and out of sight, for whoever takes its place. */
export const dog = (options) => ({ kind, w: 32, h: 16, ...options })
