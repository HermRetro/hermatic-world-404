import * as art from './art.js'
import { ink, peach, cream } from '../../../../art/brush.js'
import { wood, iron } from './art.js'
import { crab, staves } from './bucket.js'

const R = Math.round

const across = 24
const cargo = {
  boot(b, x, y) {
    b.d(ink, x - 5, y - 9, 8, 10)
    b.d(ink, x - 5, y - 5, 13, 6)
    b.d(wood.dark, x - 4, y - 8, 6, 8)
    b.d(wood.dark, x - 4, y - 4, 11, 4)
    b.d(wood.light, x - 4, y - 8, 6, 1)
  },
  fish(b, x, y, t) {
    const v = y - 4 - (Math.floor(t * 1.4) % 3 === 0 ? 2 : 0)
    b.d(ink, x - 7, v - 5, 13, 8)
    b.d('#61daff', x - 6, v - 4, 11, 6)
    b.d('#a5f3ee', x - 6, v - 4, 11, 2)
    b.d(ink, x + 5, v - 6, 4, 9)
    b.d('#2f7f97', x + 6, v - 5, 2, 7)
    b.d(cream, x - 5, v - 3, 3, 3)
    b.d(ink, x - 5, v - 2, 1, 1)
  },
  crab: (b, x, y, t) => crab(b, x, y + 1, 1, Math.sin(t) > 0 ? 1 : -1),
  plant(b, x, y) {
    for (const [u, h] of [
      [-6, 7],
      [-2, 12],
      [2, 9],
      [6, 6],
    ]) {
      b.d(ink, x + u - 1, y - h - 1, 3, h + 1)
      b.d('#46625c', x + u, y - h, 1, h)
      b.d('#91ac76', x + u - 1, y - h, 2, 2)
    }
  },
}
const order = ['', 'fish', '', 'boot', '', '', 'crab', '', 'plant', '']

const pail = art.sprite(34, 16, (b) => {
  staves(b, 3, 3, 28, 11)
  b.d(ink, 1, 1, 32, 4)
  b.d(wood.light, 2, 2, 30, 2)
  b.d(peach, 2, 2, 30, 1)
  b.d(ink, 2, 9, 30, 3)
  b.d(iron.face, 2, 10, 30, 1)
})

const boxAt = ({ x, y }) => ({
  left: R(x) - 15,
  right: R(x) + 15,
  top: R(y) - 13,
  bottom: R(y) - 9,
  ledge: true,
})

const pailKind = {
  // It only takes along what falls into it: no place to leave something.
  passes: true,
  layer: 1,
  box: boxAt,
  paint(it, b, w, t) {
    const x = R(it.x)
    const y = R(it.y)
    // Each one hangs in its own iron from the chain.
    const side = Math.sign(it.chain.x - it.x) || 1
    if (Math.abs(it.chain.x - it.x) > 6) {
      b.d(ink, Math.min(x, x + side * 12), y - 8, 14, 4)
      b.d(iron.face, Math.min(x, x + side * 12), y - 7, 14, 1)
    }
    cargo[it.holds]?.(b, x + 6, y - 13, w.reduced ? 0 : t)
    pail(b.ctx, x, y)
    if (it.wet > 0 && !w.reduced) b.d('#a5f3ee', x - 14 + (R(t * 20) % 28), y + 1, 1, 3)
  },
}

// Where a pail is after `s` pixels: up one side, over the wheel, down the other, and under.
function onLoop(it, s, spot) {
  const half = Math.PI * across
  const { long, x, y } = it
  s = ((s % it.round) + it.round) % it.round
  const turn = it.turn ?? 1
  if (s < long) {
    spot.x = x + turn * across
    spot.y = y - s
  } else if (s < long + half) {
    const a = (s - long) / across
    spot.x = x + turn * across * Math.cos(a)
    spot.y = y - long - across * Math.sin(a)
  } else if (s < 2 * long + half) {
    spot.x = x - turn * across
    spot.y = y - long + (s - long - half)
  } else {
    const a = (s - 2 * long - half) / across
    spot.x = x - turn * across * Math.cos(a)
    spot.y = y + across * Math.sin(a)
  }
  return spot
}
const spot = { x: 0, y: 0 }

const wheels = {
  always: true,
  /** For the tools: where each pail comes by until it is where the next one was, in so many steps. */
  round: (it, many) =>
    it.pails.map((one, i) =>
      Array.from({ length: many }, (_, k) => [
        { ...boxAt(onLoop(it, ((i + k / many) * it.round) / it.pails.length, spot)), thing: one },
      ]),
    ),
  layer: -3,
  start(it, w) {
    for (const one of it.pails ?? []) w.remove(one)
    const height = Math.abs(it.to[1]) * 16
    // It always hangs from its upper wheel, wherever it was put.
    if (it.to[1] > 0) it.y += height
    it.y -= across + 8
    it.long = height - across - 8
    it.round = 2 * (it.long + Math.PI * across)
    it.s = 0
    const n = Math.max(3, R(it.round / ((it.gap ?? 5) * 16)))
    it.pails = Array.from({ length: n }, (_, i) => {
      const at = onLoop(it, (i * it.round) / n, spot)
      const holds = (it.holds ?? order)[i % (it.holds ?? order).length]
      return w.add(it.land, { kind: pailKind, x: at.x, y: at.y, w: 30, h: 16, chain: it, holds, wet: 0 })
    })
    it.h = height + 60
    it.w = 90
    it.box = { left: it.x - 50, top: it.y - it.long - 60 }
  },
  step(it, w, dt) {
    const running = w.meets(it)
    it.v = Math.max(0, Math.min(it.speed ?? 62, (it.v ?? 0) + (running ? 90 : -120) * dt))
    if (!it.v) return
    const before = it.s
    it.s = (it.s + it.v * dt) % it.round
    const { pails } = it
    for (let i = 0; i < pails.length; i++) {
      const one = pails[i]
      const at = onLoop(it, it.s + (i * it.round) / pails.length, spot)
      one.wet = at.y < it.y - 8 && (at.x - it.x) * (it.turn ?? 1) > 0 ? 1 : 0
      // Someone is in the way: the whole chain waits for her.
      if (!w.glide(one, at.x, at.y)) {
        it.s = before
        it.v = 0
        break
      }
    }
    const beat = Math.floor(it.s / 40)
    if (beat !== it.beat) w.noise('knock', it.x, it.y - it.long / 2, { speed: it.v / 62 })
    it.beat = beat
  },
  paint(it, b, w) {
    const x = R(it.x)
    const top = R(it.y - it.long)
    const foot = R(it.y)
    const floor = foot + across + 8
    const turn = it.turn ?? 1
    art.beam(b, x, top - 6, floor + 3, 10)
    for (const side of [-1, 1]) {
      b.line(ink, x + side * 4, floor - 34, x + side * 19, floor + 2, 4)
      b.line(wood.face, x + side * 4, floor - 34, x + side * 19, floor + 2, 2)
    }
    for (let y = top + 56; y < foot - 30; y += 84) art.boards(b, x - 14, y, 28, 4)
    art.chain(b, x + across * turn - turn * 12, top, foot, -it.s)
    art.chain(b, x - across * turn + turn * 12, top, foot, it.s)
    const angle = (-turn * it.s) / 13
    art.wheel(b, x, top, 13, angle, iron, 6)
    art.wheel(b, x, foot, 13, angle, iron, 6)
    b.d(ink, x - 7, top - 19, 15, 5)
    b.d(peach, x - 6, top - 18, 13, 1)
    if (w.meets(it)) b.d(cream, x - 1, top - 22, 3, 3)
  },
}

/**
 * An endless chain of pails that never stops: up on one side, down on the other. No button. She steps on,
 * jumps from pail to pail, and off again. Its foot stands where you put it.
 * Options: `to` (`[0, -14]`, how high it reaches), `turn` (-1 lets it rise on the left), `gap` (squares
 * between pails), `speed` (62), `holds` (what lies in them: 'fish', 'boot', 'crab', 'plant', ''), `when`.
 * Leave three open squares on each side of its middle.
 */
export const paddles = (options) => ({ kind: wheels, ...options })
