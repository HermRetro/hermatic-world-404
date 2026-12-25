import { ink } from '../../../art/brush.js'
import { act } from '../../stance.js'
import { carries } from '../../kit/parts/loads/ground.js'
import { hand, holderOf } from '../../kit/parts/loads/holders.js'
import { plot } from '../../kit/parts/loads/pictures.js'
import { done } from '../../kit/parts/finds/done.js'
import { xOf, yOf } from '../squares.js'

// The Pair: two wood pigeons with a checked tablecloth. Whatever lies still on the needles for a while is lost, in
// their opinion. They take it by the corners and carry it straight up to the first perch above; where there is none
// they put a leaf on it. They do not ask who it is.
const R = Math.round
const floorOf = 70
const patience = { her: 1.6, load: 4 }
const swift = 220
const wrapping = 0.7
const ease = (u) => u * u * (3 - 2 * u)

const stillThere = (it, w, goal) =>
  goal === w.hero
    ? w.quiet > 0.3 && goal.ground && !goal.ride && !w.carried
    : goal !== w.carried && !goal.gone && !holderOf(goal) && Math.hypot(goal.vx, goal.vy) < 5

/** On the open needles, not in a trunk and not where they keep their own things. */
function lost(one) {
  const col = (one.x - xOf(0)) / 16
  const row = (one.y - yOf(0)) / 16
  return row > floorOf - 0.3 && row < 76.5 && ((col > 18 && col < 44) || (col > 60 && col < 94))
}

function look(it, w) {
  const h = w.hero
  if (h?.sit > patience.her && lost(h) && stillThere(it, w, h) && it.told !== h) return h
  for (const one of w.awake) {
    if (!one.what || one.land !== it.land || it.leaves.includes(one.name)) continue
    const quiet = lost(one) && stillThere(it, w, one) && !carries(one.under) && !one.stuck
    const home = Math.abs(one.x - one.homeX) < 24 && Math.abs(one.y - one.homeY) < 24
    if (!quiet || home || one.native) {
      it.since.delete(one)
      continue
    }
    const [since, x] = it.since.get(one) ?? []
    if (since === undefined || Math.abs(x - one.x) > 2) it.since.set(one, [w.time, one.x])
    else if (w.time - since > patience.load && it.told !== one) return one
  }
  return null
}

const perchFor = (it, w, one) => {
  const col = (one.x - xOf(0)) / 16
  const spot = it.perches.find((p) => col >= p.cols[0] && col < p.cols[1] + 1 && w.meets({ ...p, land: it.land }))
  if (!spot) return null
  const on = it.land.things.find((other) => other.name === spot.on)
  if (!on) return null
  const x = R(xOf(spot.x) + 8)
  return { on, x, y: on.kind.floor ? () => R(on.kind.floor(on, x)) : () => on.y - (on.kind.box ? 2 : 0) }
} // prettier-ignore

function turnTo(it, mode) {
  it.mode = mode
  it.spent = 0
}

// They come from wherever they were, or from just outside the picture.
function set(it, w, goal) {
  it.goal = goal
  it.fromX = R(goal.x) + (it.homeX > goal.x ? 330 : -330)
  it.fromY = R(goal.y) - 210
  turnTo(it, 'come')
}

function lift(it, w) {
  const { goal } = it
  it.spot = perchFor(it, w, goal)
  if (!it.spot) {
    it.leaf = {
      x: R(goal.x),
      y: R(goal.y) - (goal === w.hero ? 20 : goal.h),
      on: goal,
      until: w.time + 9,
    }
    it.told = goal
    w.call('rustle', goal.x, goal.y, it, 120)
    return turnTo(it, 'leave')
  }
  it.startX = goal.x
  it.startY = goal.y
  it.v = 0
  w.noise('wings', goal.x, goal.y - 30)
  if (goal === w.hero) {
    goal.ride = {
      land: it.land.id,
      stance: 'sit',
      step: (h, input) => aboard(it, w, h, input),
      prompt: () => null,
    }
    goal.vx = goal.vy = 0
    goal.ground = null
  } else it.since.delete(goal)
  turnTo(it, 'fly')
}

// Nothing is steered: she can only make it wobble, or let herself fall.
function aboard(it, w, h, input) {
  h.lastFloor = h.y - 1
  h.sit = 1
  h.low = true
  const way = Number(!!input.right) - Number(!!input.left)
  if (way) h.dir = way
  it.tilt += (way * 5 - it.tilt) * 0.06
  if (input.jump) {
    letGo(it, w, h)
    h.aloft = false
    h.vy = 40
    turnTo(it, 'leave')
    act(h, 'startle')
  }
}
function letGo(it, w, h) {
  h.ride = null
  h.low = false
  h.sit = 0
  h.vx = h.vy = 0
}

function fly(it, w, dt) {
  const { goal, spot } = it
  const her = goal === w.hero
  if (her && goal.ride?.step === undefined) return turnTo(it, 'leave')
  if (!her && goal === w.carried) return turnTo(it, 'leave')
  const end = spot.y()
  it.v = Math.min(swift, it.v + 260 * dt)
  const left = goal.y - end
  const y = goal.y - Math.min(left, it.v * dt * Math.min(1, 0.25 + left / 70))
  const u = ease(Math.min(1, (it.startY - y) / 160))
  const x = it.startX + (spot.x - it.startX) * u
  if (her) {
    goal.x = x + it.tilt
    goal.y = y
  } else hand(w, goal, x, y)
  if (!her) goal.slipX = goal.slipY = goal.vy = 0
  if (Math.floor(it.spent * 2.2) !== Math.floor((it.spent - dt) * 2.2))
    w.noise('wings', x, y, { quiet: true })
  if (y - end > 1) return
  if (her) {
    letGo(it, w, goal)
    goal.x = R(spot.x)
    goal.y = end - 1
    act(goal, 'tilt')
  } else {
    hand(w, goal, spot.x, end)
    goal.slipX = goal.slipY = 0
    goal.placed = { state: it.land.state, x: goal.x, y: goal.y }
  }
  w.call('pigeon', x, y, it, 90)
  if (spot.on.id && her) done(w, spot.on)
  turnTo(it, 'leave')
}

const steps = {
  rest(it, w) {
    if (w.ticks % 12) return
    if (it.told && !stillThere(it, w, it.told)) it.told = null
    const goal = look(it, w)
    if (goal) set(it, w, goal)
  },
  come(it, w) {
    if (!stillThere(it, w, it.goal)) return turnTo(it, 'leave')
    if (it.spent < 1.3) return
    w.noise('pigeon', it.goal.x, it.goal.y - 30)
    turnTo(it, 'wrap')
  },
  wrap(it, w) {
    if (!stillThere(it, w, it.goal)) return turnTo(it, 'leave')
    if (it.spent >= wrapping) lift(it, w)
  },
  fly,
  leave(it) {
    if (it.spent < 1.4) return
    it.goal = null
    turnTo(it, 'rest')
  },
}

const kind = {
  always: true,
  layer: 6,
  fast: true,
  start(it) {
    Object.assign(it, {
      goal: null,
      told: null,
      spot: null,
      leaf: null,
      tilt: 0,
      v: 0,
      lastX: 0,
      lastY: 0,
    })
    it.since = new Map()
    turnTo(it, 'rest')
  },
  step(it, w, dt) {
    it.spent += dt
    if (it.leaf && (w.time > it.leaf.until || !stillThere(it, w, it.leaf.on))) it.leaf = null
    steps[it.mode](it, w, dt)
    if (it.goal) {
      it.lastX = it.goal.x
      it.lastY = it.goal.y
    }
    const out = it.mode !== 'rest'
    if (out !== !!w.on(it.land, it.sets)) w.set(it.land, it.sets, out)
  },
  paint(it, b, w) {
    if (it.leaf) blanket(b, it.leaf)
    stand(it, b, it.mode === 'rest')
    if (it.mode !== 'rest' && it.goal !== w.hero) shown(it, b, w)
  },
  near(it, b, w) {
    if (it.mode !== 'rest' && it.goal === w.hero) shown(it, b, w)
  },
}

const grey = {
  K: ink,
  G: '#8a86a6',
  L: '#b9b2c9',
  W: '#fff5d9',
  P: '#c98a9a',
  D: '#4d4a68',
  O: '#efa855',
  N: '#5fb7a6',
  R: '#e0483f',
}
const sits = [
  '.....KKKK...',
  '....KGGGGK..',
  '....KGKGGKO.',
  '....KNWGGK..',
  '...KGNWPPK..',
  '..KGGLPPPPK.',
  '.KGLLLGPPPK.',
  'KDGLLLGPPK..',
  'KDDGGGGPK...',
  '.KKDDGKKK...',
  '....R..R....',
]
const up = [
  '.....KK.......',
  '....KLWK......',
  '...KLLWK......',
  '...KGLWK.KKK..',
  '..KKGGGKKGGGK.',
  '.KDGGGGGNWGKGO',
  'KDDGGGPPNWGGK.',
  '.KKKPPPPPPPK..',
  '....KKKKKKK...',
]
const down = [
  '.........KKK..',
  '..KKKKKKKGGGK.',
  '.KDGGGGGNWGKGO',
  'KDDGGGPPNWGGK.',
  '.KKGGLPPPPPK..',
  '...KGLWKKKK...',
  '...KGLWK......',
  '....KLWK......',
  '.....KK.......',
]

function bird(b, x, y, dir, wing) {
  const rows = wing ? up : down
  plot(b, rows, grey, R(x) - 7, R(y) - 5, dir < 0)
}

/** Where the two of them are, and how far the cloth is down. */
function shown(it, b, w) {
  const { mode, spent, goal } = it
  const beat = w.reduced ? 1 : Math.floor(spent * 9) % 2
  const [x, y] = [it.lastX, it.lastY]
  const high = goal === w.hero ? 30 : 16
  const over = [x, y - high - 26]
  if (mode === 'come' || mode === 'leave') {
    const u = mode === 'come' ? 1 - ease(Math.min(1, spent / 1.3)) : ease(Math.min(1, spent / 1.4))
    const away = [over[0] + (it.fromX - x) * u, over[1] - 210 * u]
    for (const s of [-1, 1])
      bird(
        b,
        away[0] + s * 17,
        away[1] + s * 3 + (beat ? 1 : 0),
        it.fromX > x === (mode === 'leave') ? 1 : -1,
        (beat + s) % 2 !== 0,
      )
    if (u < 0.96) folded(b, R(away[0]), R(away[1]) + 8)
    return
  }
  const u = mode === 'wrap' ? ease(Math.min(1, spent / wrapping)) : 1
  sack(b, R(x), R(y), high, u, it.tilt)
  for (const s of [-1, 1])
    bird(
      b,
      over[0] + s * (15 + 6 * (1 - u)),
      over[1] + (beat ? 1 : 0) + s * it.tilt * 0.6,
      -s,
      (beat + s) % 2 !== 0,
    )
}

const check = (u, v) => (((u >> 2) + (v >> 2)) % 2 ? '#e0483f' : '#fff3bb')
// Between them on the way it hangs like washing.
function folded(b, x, y) {
  for (let u = -14; u < 14; u += 4) {
    const v = R(5 * (1 - (u / 14) ** 2))
    b.d(ink, x + u, y + v - 1, 4, 7)
    b.d(check(u + 16, 0), x + u, y + v, 4, 3)
    b.d(check(u + 16, 4), x + u, y + v + 3, 4, 2)
  }
}

// Round her it reaches to her shoulders, her boots stick out below. Strings go up to the two.
function sack(b, x, y, high, u, tilt) {
  const wide = high > 20 ? 17 : 12
  const top = y - R(high * 0.62)
  for (const s of [-1, 1])
    b.line(
      '#fff3bb',
      x + s * wide,
      top + 1,
      x + s * (15 + 6 * (1 - u)),
      y - high - 20 + R(s * tilt * 0.6),
    )
  const deep = R((high * 0.62 + 4) * u)
  for (let v = 0; v < deep; v++) {
    const part = v / Math.max(1, high * 0.62 + 4)
    const half = R(wide * Math.sqrt(Math.max(0, 1 - part ** 3)))
    b.d(ink, x - half - 1, top + v, half * 2 + 2, 1)
    for (let i = -half; i < half;) {
      const next = Math.min(half, (Math.floor((i + 32) / 4) + 1) * 4 - 32)
      b.d(check(i + 32, v), x + i, top + v, next - i, 1)
      i = next
    }
  }
  b.d(ink, x - 6, top + deep, 12, 1)
}

function blanket(b, { x, y }) {
  b.disk(ink, x, y - 2, 11, 5)
  b.disk('#6fa05c', x, y - 2, 10, 4)
  b.d('#b9c46a', x - 8, y - 3, 16, 1)
  b.d('#ffe59a', x - 6, y - 5, 8, 1)
}

// Their hat stand among everything they have found.
function stand(it, b, home) {
  const [x, y] = [R(it.homeX), R(it.homeY)]
  b.d(ink, x - 2, y - 46, 5, 46)
  b.d('#9f514b', x - 1, y - 45, 3, 45)
  b.d('#d48a59', x - 1, y - 45, 1, 45)
  b.d(ink, x - 9, y - 3, 19, 4)
  b.d('#9f514b', x - 8, y - 2, 17, 2)
  b.d(ink, x - 19, y - 42, 39, 4)
  b.d('#d48a59', x - 18, y - 41, 37, 2)
  if (!home) return
  plot(b, sits, grey, x - 17, y - 53)
  plot(b, sits, grey, x + 5, y - 53, true)
}

/**
 * They live at their square. `perches`: `{ cols: [from, to], on: name of a perch or a bough, x: column, when }`,
 * the lowest first. `leaves` are names of loads they do not touch. `sets` is on while they are out.
 *
 * @param {{ id: string, sets: string, perches: any[], leaves?: string[] }} options
 */
export const pair = ({ leaves = [], ...more }) => ({ kind, w: 40, h: 54, free: false, leaves, ...more })
