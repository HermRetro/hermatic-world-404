import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { load } from '../../kit/parts/loads/load.js'
import { prompts } from '../../words.js'
import { plank } from '../furniture/set.js'
import { go, lineOf, stop } from '../line.js'

// A bin of turnips stands in the Works, and beside it a chute goes down through the floor. Whoever sends one down,
// or drops one between two carriages, is thanked: the country stops for a while, and nobody has pulled a cord.
const R = Math.round
const size = 16
const lasts = 20
const skin = ['#242644', '#3a3656', '#555073', '#77708c', '#a9a2c0']

function root({ d, disk }, x, y) {
  disk(ink, x, y - 5, 6, 5)
  disk('#e8dce0', x, y - 4, 5, 4)
  disk('#a45678', x, y - 7, 5, 2)
  d('#c9a0b0', x - 3, y - 8, 3, 1)
  d('#e8dce0', x, y - 1, 1, 1)
  d('#5d8a5e', x - 2, y - 13, 1, 5)
  d('#7fb06a', x + 1, y - 14, 1, 6)
}

export const turnip = (more = {}) =>
  load({
    name: 'turnip',
    w: 12,
    h: 12,
    weight: 0.5,
    paint: (b, w, h) => root(b, w / 2, h),
    slides: 'rustle',
    ...more,
  })

const bin = still(74, 40, (b, w, h) => {
  const { d } = b
  for (const [x, y] of [
    [9, 17],
    [21, 15],
    [33, 17],
    [15, 13],
    [27, 12],
  ])
    root(b, x, h - 34 + y)
  d(ink, 0, h - 22, 44, 22)
  for (const y of [h - 21, h - 14, h - 7]) {
    d('#a85c50', 1, y, 42, 6)
    d('#d4825f', 1, y, 42, 1)
  }
  for (const x of [3, 37]) {
    d('#7c4650', x, h - 21, 4, 20)
    d(peach, x + 1, h - 18, 1, 1)
    d(peach, x + 1, h - 5, 1, 1)
  }
  // The chute: a wide mouth of tin, and a pipe that goes on through the floor.
  plank(d, ink, 48, h - 9, 22, 8, ['#a9b4c4', '#4d5a86'])
  for (let v = 0; v < 15; v++) {
    const half = R(14 - v * 0.42)
    d(ink, 57 - half - 1, h - 24 + v, 2 * half + 2, 1)
    d('#4d5a86', 57 - half, h - 24 + v, 2 * half, 1)
    d('#8993ae', 57 - half, h - 24 + v, 3, 1)
  }
  d(ink, 42, h - 26, 31, 4)
  d('#a9b4c4', 43, h - 25, 29, 1)
  d('#141024', 45, h - 24, 25, 2)
})

const isTurnip = (one) => one?.what === 'turnip'

const chute = {
  layer: -1,
  reach: 13,
  box: (it) => ({ left: it.x - 57, right: it.x - 15, top: it.y - 22, bottom: it.y - 18, ledge: true }),
  prompt: () => null,
  wants: (it, w, one) => (isTurnip(one) ? prompts.throw : null),
  first: () => 20,
  use(it, w) {
    if (!isTurnip(w.carried)) return 'locked'
    const one = w.carried
    w.carried = null
    w.hero.carry = false
    // There is always another one in the bin.
    w.begin(one)
    w.noise('rustle', it.x, it.y)
    w.noise('clank', it.x, it.y - 8)
    it.land.state.sent = { x: it.x, y: it.y - 24, at: w.time }
    return 'throw'
  },
  step(it, w) {
    const { land } = it
    if (w.on(land, 'clue-4')) return
    const h = w.hero
    if (Math.abs(h.x - it.x + 40) < 60 && Math.abs(h.y - it.y) < 40 && !h.hold)
      w.set(land, 'clue-4', true, true)
  },
  paint: (it, b) => bin(b.ctx, R(it.x) - 20, R(it.y)),
}

/** Its square is the chute; the bin stands on the left of it, and turnips lie on top. */
export const chuteAndBin = (more = {}) => ({
  kind: chute,
  id: 'chute',
  era: 'now',
  w: 28,
  h: 26,
  free: true,
  ...more,
})

// ---- Whoever eats them

/** Where the tip of the trunk is, `age` seconds after a turnip has gone down: out of the hole at `x`, `y`. */
function tipAt(age, { x, y, own }, h, still) {
  const smooth = (k) => k * k * (3 - 2 * k)
  const part = (from, to) => smooth(Math.max(0, Math.min(1, (age - from) / (to - from))))
  const up = still ? Number(age > 2.4 && age < 15) : part(2.4, 5) * (1 - part(14, 17))
  // It feels about first, finds her, and touches the headphones as lightly as anything.
  const near = Math.abs(h.x - x) < 70 && Math.abs(h.y - 20 - y) < 90
  const to =
    near && !own ? (still ? Number(age > 7 && age < 12) : part(6.5, 8.5) * (1 - part(11.5, 13))) : 0
  const sway = still ? 0 : 5 * Math.sin(age * 1.7) * (1 - to)
  const side = Math.sign(x - h.x) || 1
  const goal = [h.x + side * 9, h.y - 27]
  const rest = [x + sway, y - 34]
  return { up, to, x: rest[0] + (goal[0] - rest[0]) * to, y: rest[1] + (goal[1] - rest[1]) * to }
}

const trunk = {
  always: true,
  layer: 6,
  start(it) {
    it.from = null
    it.age = 0
  },
  step(it, w, dt) {
    const { land } = it
    falling(it, w)
    if (!it.from && land.state.sent) {
      it.from = land.state.sent
      it.age = 0
      it.touched = false
    }
    if (!it.from) return
    const before = it.age
    it.age += dt
    const past = (n) => before < n && it.age >= n
    if (past(0.8)) w.noise('chew', it.from.x, land.top + 40 * size, { range: 500 })
    // No bell, no cord, and so no owl.
    if (past(1.2) && lineOf(land).speed && lineOf(land).rest === null) {
      stop(land)
      it.held = true
    }
    if (past(2.6)) w.noise('sigh', it.from.x, it.from.y, { range: 500 })
    const tip = tipAt(it.age, it.from, w.hero, w.reduced)
    if (!it.touched && tip.to > 0.95) {
      it.touched = true
      w.noise('purr', tip.x, tip.y, { soft: true })
      w.puff({ x: tip.x, y: tip.y, vy: -14, count: 4, colors: [cream, '#f0a0a8'] })
    }
    if (past(9) && !w.on(land, 'thanks')) done(w, it, { sets: 'thanks', x: it.from.x, y: it.from.y })
    if (it.age < lasts) return
    if (it.held && !land.state.stop) go(land)
    it.held = false
    it.from = land.state.sent = null
  },
  paint(it, b, w) {
    if (!it.from) return
    const tip = tipAt(it.age, it.from, w.hero, w.reduced)
    if (tip.up <= 0) return
    const { d, disk, ctx } = b
    const { x, y, deep = 0 } = it.from
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 200, y - 400, 400, 401 + deep)
    ctx.clip()
    // From the hole to the tip in one long bend, thinner and thinner.
    const [u, v] = [tip.x, tip.y + (1 - tip.up) * (y + deep + 40 - tip.y)]
    const foot = y + deep + 10
    const many = 26
    const at = (k) => [
      x + (u - x) * k * k + 9 * Math.sin(k * Math.PI) * (u < x ? 1 : -1),
      foot + (v - foot) * (1 - (1 - k) ** 1.6),
    ]
    for (const [tone, less] of /** @type {[string, number][]} */ ([
      [ink, 0],
      [skin[2], 1],
    ]))
      for (let n = 0; n <= many; n++) {
        const [X, Y] = at(n / many)
        disk(tone, R(X), R(Y), R(9 - 4 * (n / many)) - less)
      }
    for (let n = 1; n < many; n += 2) {
      const [X, Y] = at(n / many)
      const half = R(7 - 4 * (n / many))
      d(skin[3], R(X) - half, R(Y), half, 1)
      d(skin[1], R(X), R(Y) + 1, half, 1)
    }
    const [X, Y] = at(1)
    d('#c9a0b0', R(X) - 2, R(Y) - 3, 5, 2)
    d(skin[0], R(X) - 1, R(Y) - 2, 1, 1)
    d(skin[0], R(X) + 2, R(Y) - 2, 1, 1)
    ctx.restore()
  },
}

// One that has been dropped between two carriages is caught before it is anywhere.
function falling(it, w) {
  const { land } = it
  it.all ??= land.things.filter(isTurnip)
  for (const one of it.all) {
    if (one.gone || one === w.carried) continue
    if (one.y < land.top + 37 * size + 4) continue
    const x = R(one.x)
    w.begin(one)
    if (!land.state.sent) land.state.sent = { x, y: land.top + 34 * size, deep: 120, at: w.time }
  }
}

export const agnesTrunk = (more = {}) => ({
  kind: trunk,
  id: 'agnes-trunk',
  sets: 'thanks',
  era: 'now',
  w: 16,
  h: 16,
  free: true,
  ...more,
})
