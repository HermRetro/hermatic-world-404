import { clamp } from '@hermretro/hermatic-engine/core/math'
import { cream, ink, peach } from '../../../art/brush.js'
import { limb } from '../../kit/parts/creatures/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { isPot } from './pot.js'

// A pair of compasses as high as a door, on two points, slow and careful like a heron. It has gone round everything
// here that ever kept still. Whoever walks about with ink on her head it follows at a distance; when she sits down it
// comes, sets one point down beside her and goes round her with the other. That circle is an outline like all others.
const long = 82
const wide = 26
const pace = 0.42
const round = 2.6
const lifts = 0.35
// How far it keeps from her: curious, seeing her sit, coming to draw, waiting for what she makes of it.
const far = { curious: 96, sits: 58, draws: 30, waits: 74 }
const R = Math.round

const some = (it, name) => it.land.things.find((one) => one.name === name)
const middle = (it) => (it.feet[0][0] + it.feet[1][0]) / 2
const hasInk = (w) => isPot(w.carried) || w.found.has('item:ink')

/** Where she sits so that a circle has room round her, or null. */
const still = (it, h) =>
  h.sit > 0 && Math.abs(h.y - it.homeY) < 3 && h.x > it.range[0] && h.x < it.range[1] ? h.x : null

const kind = {
  always: true,
  layer: 0,
  first: () => -30,
  start(it) {
    const { homeX: x, homeY: y } = it
    it.feet = [
      [x - wide / 2, y],
      [x + wide / 2, y],
    ]
    it.swing = null
    it.turn = 0
    it.lean = 0
    it.centre = it.usual
    it.x = x
    it.blank = true
  },
  step(it, w, dt) {
    const circle = some(it, it.circle)
    const moon = some(it, it.moon)
    if (it.blank) {
      // Only what had ink, or a pot on it, is remembered.
      const { fills, pots } = it.land.kept
      const filled = fills.some((one) => one.startsWith(it.circle + '<'))
      circle.gone = !filled && !pots.includes('@' + it.circle)
      it.was = filled && w.kept(it)
      it.blank = false
    }
    keepMoon(it, circle, moon)
    if (circle.real && !it.was) done(w, it, { x: it.centre[0], y: it.centre[1] - 24 })
    it.was = circle.real

    const h = w.hero
    const near = Math.abs(h.x - it.x) < 420 && Math.abs(h.y - it.homeY) < 130
    const print = w.gear.tools.pocket.print
    const copy =
      print && Math.abs(print.y - it.homeY) < 3 && print.x > it.range[0] && print.x < it.range[1]
        ? print.x
        : null
    const spot = near && !circle.real && !circle.turn && hasInk(w) ? (still(it, h) ?? copy) : null
    const fresh = spot !== null && (circle.gone || Math.abs(spot - it.centre[0]) > 24)
    if (it.turn) return draw(it, w, dt, fresh && Math.abs(spot - it.at) < 4, circle)
    const centre = fresh ? spot : h.x
    const side = Math.sign(middle(it) - centre) || -1
    const how = goal(it, w, near, fresh, circle)
    it.lean += ((how ? Math.sign(centre - it.x) * 3 : 0) - it.lean) * Math.min(1, dt * 5)
    const to = how ? clamp(centre + side * far[how], it.homeX, it.range[1] + 40) : it.homeX
    if (stalk(it, w, to, dt) && how === 'draws' && (h.sit > 0.7 || spot === copy))
      begin(it, w, spot, circle)
  },
  paint(it, b, w) {
    const [p, q] = it.feet
    const half = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2
    const top = [(p[0] + q[0]) / 2 + it.lean, (p[1] + q[1]) / 2 - Math.sqrt(long * long - half * half)]
    if (it.turn && !w.reduced) trail(it, b)
    if (it.turn && w.reduced) trail({ ...it, turn: Math.ceil(it.turn * 4) / 4 }, b)
    leg(b, top, p, false)
    leg(b, top, q, true)
    const [x, y] = [R(top[0]), R(top[1])]
    b.d(ink, x - 3, y - 13, 6, 11)
    b.d('#8b8fa8', x - 2, y - 12, 4, 9)
    b.d('#dcd9cf', x - 2, y - 12, 1, 9)
    b.disk(ink, x, y, 6)
    b.disk('#c57351', x, y, 5)
    b.disk(peach, x - 1, y - 1, 2)
  },
}

// The moon lies where the circle was drawn, and the circle goes about with it.
function keepMoon(it, circle, moon) {
  if (circle.gone || !circle.real) {
    if (moon.gone) {
      moon.placed = null
      ;[moon.homeX, moon.homeY] = it.centre
    }
    return
  }
  if (moon.gone) return
  const x = clamp(moon.x, it.range[0], it.range[1])
  if (x !== moon.x) Object.assign(moon, { x, vx: 0 })
  it.centre = [moon.x, moon.y]
}

function goal(it, w, near, fresh, circle) {
  if (!near || circle.real || !hasInk(w)) return near && !circle.real && w.hero.sit > 0 ? 'sits' : null
  if (fresh) return 'draws'
  return circle.gone ? 'curious' : 'waits'
}

/** One foot after the other to a place. True once it stands there. */
function stalk(it, w, to, dt) {
  const y = it.homeY
  if (!it.swing) {
    const way = Math.sign(to - middle(it))
    if (Math.abs(to - middle(it)) < 15) {
      it.x = middle(it)
      return true
    }
    // The hind foot goes ahead of the other.
    const n = (it.feet[0][0] - it.feet[1][0]) * way < 0 ? 0 : 1
    it.swing = { n, from: it.feet[n], to: it.feet[1 - n][0] + way * wide, age: 0 }
  }
  const { swing } = it
  swing.age += dt / pace
  const u = Math.min(1, swing.age)
  const v = u * u * (3 - 2 * u)
  it.feet[swing.n] = [
    swing.from[0] + (swing.to - swing.from[0]) * v,
    swing.from[1] + (y - swing.from[1]) * v - (w.reduced ? 0 : 14 * Math.sin(u * Math.PI)),
  ]
  it.x = middle(it)
  if (u < 1) return false
  it.feet[swing.n] = [swing.to, y]
  it.swing = null
  w.noise('tick', swing.to, y)
  return false
}

function begin(it, w, spot, circle) {
  circle.gone = true
  it.at = spot
  it.turn = 0.001
  it.beat = 0
  it.stood = it.feet.map((foot) => [...foot])
  // The far foot carries the pencil, so that its first stroke is the one on this side.
  it.from = Math.sign(it.x - spot) > 0 ? 0 : Math.PI
  w.noise('tick', spot, it.homeY - 24)
}

function draw(it, w, dt, keeps, circle) {
  const [x, y] = [R(it.at), it.homeY - 24]
  if (!keeps) {
    // It takes its points back and waits.
    it.turn = 0
    it.feet = it.stood
    it.swing = null
    w.noise('tick', it.x, it.homeY)
    return
  }
  it.turn = Math.min(1, it.turn + dt / round)
  const k = Math.min(1, (it.turn * round) / lifts)
  const a = it.from - 2 * Math.PI * it.turn
  const goals = [
    [x, y],
    [x + 24 * Math.cos(a), y + 24 * Math.sin(a)],
  ]
  it.feet = it.stood.map(([u, v], n) => [u + (goals[n][0] - u) * k, v + (goals[n][1] - v) * k])
  const beat = Math.floor(it.turn * 8)
  if (beat !== it.beat) w.noise('pencil', x, y)
  it.beat = beat
  if (it.turn < 1) return
  it.turn = 0
  it.feet = it.stood
  it.centre = [x, it.homeY]
  circle.gone = false
  w.begin(circle)
  ring(w, it.land, x, y)
  w.noise('line-twang', x, y)
}

function trail(it, b) {
  const n = Math.floor(it.turn * 56)
  let last = null
  for (let i = 0; i <= n; i++) {
    const a = it.from - (2 * Math.PI * i) / 56
    const next = [R(it.at + 24 * Math.cos(a)), R(it.homeY - 24 + 24 * Math.sin(a))]
    if (last) b.line('#dfeeff', ...last, ...next, 1)
    last = next
  }
}

function leg({ d }, /** @type {number[]} */ [x, y], /** @type {number[]} */ [u, v], pencil) {
  const at = (n) => [x + (u - x) * n, y + (v - y) * n]
  const [knee, tip] = [at(pencil ? 0.72 : 0.84), at(1)]
  limb(d, ink, x, y, ...knee, 5)
  limb(d, '#8b8fa8', x, y, ...knee, 3)
  limb(d, '#dcd9cf', x - 1, y, knee[0] - 1, knee[1], 1)
  if (!pencil) return limb(d, cream, ...knee, ...tip, 1)
  limb(d, ink, ...knee, ...at(0.94), 5)
  limb(d, '#ed965b', ...knee, ...at(0.93), 3)
  limb(d, ink, ...at(0.94), ...tip, 1)
}

/**
 * `circle` the outline it draws and `moon` the ball that comes of it, `range` pixels between which there is room for
 * one, `usual` where it is found again after loading.
 */
export const compasses = (options) => ({ kind, w: 26, h: 90, ...options })
