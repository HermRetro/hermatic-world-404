import { ink } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { shiftX } from '../../body.js'
import {
  looks,
  pilot,
  chain,
  span,
  carryLoad,
  reveal,
  floorUnder,
  roofOver,
} from '../movers/machinery.js'
import { toward, mod } from '../../numbers.js'
import { renamed } from '../../renamed.js'

const R = Math.round
const S = Math.sin

const beltKind = {
  layer: -1,
  start(it, w) {
    it.pace = it.goal = goalOf(it, w)
    it.run = it.part = 0
    it.had = false
    const [top, below] = [it.homeY - size, it.homeY]
    it.legs = [-1, 1].map((side) => {
      const x = it.homeX + side * (it.w / 2 - 7)
      if (w.plane.filled(x, below, below + 3)) return null
      const foot = floorUnder(w, x, below, 9)
      const roof = foot === null ? roofOver(w, x, top - 1) : null
      return foot === null && roof === null ? null : { x, foot, roof }
    })
  },
  box: (it) => ({ left: it.x - it.w / 2, top: it.y - size, right: it.x + it.w / 2, bottom: it.y }),
  push(it, w, h, input, dt) {
    const on = w.rests(h.ground, it)
    if (h.ground === it && it.pace) shiftX(w, h, it.pace * dt)
    // Leaping off, she takes its speed along.
    if (it.had && !h.ground && h.leapt === it && h.vy < 0 && h.vx * it.pace > 0) {
      h.vx += it.pace
      h.aloft = true
    }
    it.had = on
  },
  step(it, w, dt) {
    const goal = goalOf(it, w)
    if (goal !== it.goal) {
      it.goal = goal
      w.noise(goal ? 'motor' : 'brake', it.x, it.y)
      reveal(w, it)
    }
    it.pace = toward(it.pace, goal, dt * 160)
    it.run += it.pace * dt
    it.part += it.pace * dt
    const whole = Math.trunc(it.part)
    if (!whole) return
    it.part -= whole
    carryLoad(w, it, whole)
    if (it.run && Math.floor(it.run / 60) !== Math.floor((it.run - whole) / 60))
      w.noise('wheels', it.x, it.y, { soft: true, range: 200 })
  },
  paint(it, b) {
    const c = looks[it.style]
    const [left, top] = [R(it.x - it.w / 2), R(it.y - size)]
    for (const leg of it.legs) if (leg) stand(b, leg, top, c)
    b.d(ink, left, top, it.w, 15)
    b.d(ink, left - 1, top + 2, it.w + 2, 11)
    b.d(c.dark, left + 1, top + 1, it.w - 2, 13)
    // The side rail, with an arrow for every way it can go.
    b.d(ink, left + 11, top + 4, it.w - 22, 8)
    b.d(c.base, left + 12, top + 5, it.w - 24, 6)
    b.d(c.mid, left + 12, top + 5, it.w - 24, 3)
    b.d(c.light, left + 12, top + 5, it.w - 24, 1)
    const way = Math.sign(it.goal || it.speed)
    const lit = it.pace !== 0
    for (let x = left + 20; x < left + it.w - 18; x += 16)
      for (let n = 0; n < 3; n++) {
        const u = way > 0 ? n : 2 - n
        b.d(lit ? '#86ffdc' : c.dark, x + u, top + 6 + n, 1, 1)
        b.d(lit ? '#86ffdc' : c.dark, x + u, top + 10 - n, 1, 1)
      }
    // Slats run along the top one way and along the bottom the other.
    const run = R(it.run)
    for (let u = mod(run, 8); u < it.w; u += 8) {
      b.d(c.light, left + u, top + 1, Math.min(6, it.w - u), 2)
      b.d(c.rim, left + u, top, Math.min(6, it.w - u), 1)
    }
    for (let u = mod(-run, 8); u < it.w - 2; u += 8) b.d(c.mid, left + u, top + 13, 3, 1)
    for (const x of [left + 6, left + it.w - 7]) roller(b, x, top + 7, it.run, c)
    if (it.when !== undefined || it.reverse !== undefined) pilot(b, it.x, top + 10, lit)
  },
}

function roller(b, x, y, run, c) {
  b.disk(ink, x, y, 6)
  b.disk(c.base, x, y, 5)
  b.disk(c.light, x, y - 1, 3)
  // A bolt goes round with it.
  const a = run / 5
  b.d(ink, x + 3 * Math.cos(a) - 1, y + 3 * S(a) - 1, 2, 2)
  b.d(c.rim, x - 2, y - 5, 4, 1)
  b.d(ink, x, y, 1, 1)
}

function stand(b, { x, foot, roof }, top, c) {
  if (foot === null) return chain(b, x, roof, top + 4)
  b.d(ink, x - 4, top + 12, 9, foot - top - 12)
  b.d(c.base, x - 3, top + 12, 7, foot - top - 12)
  b.d(c.light, x - 3, top + 12, 2, foot - top - 12)
  b.d(ink, x - 7, foot - 4, 15, 4)
  b.d(c.mid, x - 6, foot - 3, 13, 2)
}

function goalOf(it, w) {
  if (it.reverse !== undefined && w.meets(it, it.reverse)) return -it.speed
  return w.meets(it) ? it.speed : 0
}

/**
 * A belt that carries whatever stands on it. Leaping off in its direction she keeps its speed.
 * It fills one square in height; its letter is the middle square, or the one left of it. In a
 * hollow one square deep it lies level with the floor, higher up it stands on legs.
 *
 * - `wide` squares
 * - `speed` pixels a second, to the right; negative to the left. She runs 196
 * - `when` the signals it waits for
 * - `reverse` while this signal is on it runs the other way
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function belt({ wide = 5, speed = 70, when, reverse, style = 'iron', ...more } = {}) {
  renamed('belt', more, { back: 'reverse' })
  return {
    kind: beltKind,
    speed,
    when,
    reverse,
    style,
    h: size,
    free: true,
    ...more,
    ...span(wide, more),
  }
}
