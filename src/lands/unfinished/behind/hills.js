import { smooth } from '../../kit/behind/marks.js'
import { groundAt, sound } from '../../kit/behind/stage.js'
import { ink } from '../../../art/brush.js'

// Once in every visit something like a cliff slides along the far hills, and one of them is gone. After a while a stub
// draws another in its place. Over many visits these become the hills behind a lake with a small house, which she knows.
const R = Math.round
const S = Math.sin
const wide = 190
const bump = (u, at, half, high) => {
  const v = (u - at) / half
  return Math.abs(v) > 1 ? 0 : high * (0.5 + 0.5 * Math.cos(v * Math.PI))
}
// How high each of them is at u, 0 to 1 from left to right.
const shapes = [
  (u) => 74 * S(u * Math.PI) ** 1.3,
  (u) => 96 * Math.max(0, 1 - Math.abs(u - 0.42) * 2.1) + bump(u, 0.8, 0.2, 38),
  (u) => bump(u, 0.24, 0.24, 52) + bump(u, 0.52, 0.2, 78) + bump(u, 0.8, 0.2, 46),
  (u) => Math.min(62, 260 * u, 260 * (1 - u)) + 4 * S(u * 31),
  (u) => bump(u, 0.35, 0.35, 58) + bump(u, 0.72, 0.28, 44),
]
const last = shapes.length - 1
const [waits, slides, gone, drawn] = [40, 9, 16, 13]

const which = (w, land, more = 0) => Math.min(last, Math.max(0, w.visits(land.id) - 1 + more))

/** An outlined hill on the ground of its layer, which is another one by the time she leaves. */
export const hill = (rest) => ({
  ...rest,
  act: {
    name: 'hill',
    start(it, w) {
      it.n = which(w, it.land)
      it.phase = 'stands'
      it.seen = it.at = 0
      it.heard = -1
    },
    hold(it, w, dt) {
      it.seen += it.near ? dt : 0
      it.phase = 'stands'
      // The new one is simply there, some time later.
      if (it.seen > waits) it.n = which(w, it.land, 1)
    },
    step(it, w, dt) {
      it.at += dt
      const next = (phase) => {
        it.phase = phase
        it.at = 0
      }
      if (it.phase === 'stands') {
        it.seen += it.near ? dt : 0
        if (it.seen > waits && !it.done) next('goes')
      } else if (it.phase === 'goes') {
        if (Math.floor(it.at) !== it.heard && it.at < slides) sound(it, w, 'scrape', { volume: 0.5 })
        it.heard = Math.floor(it.at)
        if (it.at > slides + 3) next('gone')
      } else if (it.phase === 'gone') {
        if (it.at > gone) {
          it.n = which(w, it.land, 1)
          next('drawn')
        }
      } else if (it.phase === 'drawn') {
        const beat = Math.floor(it.at * 1.4)
        if (beat !== it.heard && it.at < drawn) sound(it, w, 'pencil', { volume: 0.4 })
        it.heard = beat
        if (it.at > drawn) {
          it.done = true
          next('stands')
        }
      }
    },
    paint(it, b) {
      const [from, to] =
        it.phase === 'goes'
          ? [Math.min(1, it.at / slides), 1]
          : it.phase === 'gone'
            ? [1, 1]
            : it.phase === 'drawn'
              ? [0, Math.min(1, it.at / drawn)]
              : [0, 1]
      if (to > from) mountain(it, b, from, to)
      if (it.phase === 'goes') block(it, b)
    },
  },
})

const base = (it, x) => R(groundAt(it, x)) - 1

function mountain(it, b, from, to) {
  const shape = shapes[it.n]
  const left = R(it.homeX) - wide / 2
  let before = null
  for (let x = R(from * wide); x < R(to * wide); x++) {
    const high = R(shape(x / wide))
    if (high < 1) continue
    const foot = base(it, left + x)
    const y = foot - high
    b.d('#1c3764', left + x, y, 1, high)
    if ((x + y) % 6 === 0) b.d('#234274', left + x, y + 6, 1, Math.max(0, high - 6))
    const step = before === null ? 1 : Math.max(1, Math.abs(before - y))
    b.d('#8db8e0', left + x, before === null ? y : Math.min(y, before), 1, step)
    before = y
  }
  if (it.phase === 'drawn' && before !== null) {
    const x = left + R(to * wide)
    b.line(ink, x, before, x + 7, before - 14, 4)
    b.line('#ed965b', x + 1, before - 2, x + 7, before - 14, 2)
  }
  if (it.n === last && from === 0 && to === 1) cabin(it, b, left)
}

/** Pines, a small house and its smoke, much too far away. */
function cabin(it, { d }, left) {
  for (const [u, high] of [
    [22, 15],
    [31, 20],
    [128, 17],
    [139, 22],
    [150, 14],
  ]) {
    const y = base(it, left + u) - R(shapes[last](u / wide)) + 3
    for (let v = 0; v < high; v++) {
      const half = R(((v % 6) + v * 0.4) * 0.45) + 1
      d('#122347', left + u - half, y - high + v, 2 * half, 1)
    }
  }
  const x = left + 92
  const y = base(it, x) - R(shapes[last](92 / wide)) + 3
  d('#122347', x - 6, y - 7, 13, 8)
  for (let v = 0; v < 6; v++) d('#122347', x - 8 + v, y - 7 - v, 17 - 2 * v, 1)
  d('#ffcc87', x - 2, y - 5, 3, 3)
}

/** The rubber, with one worn corner, higher than the hill it takes away. */
function block(it, b) {
  const u = it.at / slides
  const x = R(it.homeX - wide / 2 + u * wide) - 58
  const y = base(it, x + 30) - R(3 * Math.abs(S(it.at * 5)))
  const sinks = smooth((it.at - slides) / 3)
  const alpha = b.ctx.globalAlpha
  b.ctx.globalAlpha = alpha * Math.min(1, it.at / 1.2) * (1 - sinks)
  for (let v = 0; v < 126; v++) {
    const worn = v < 16 ? 0 : v > 108 ? R((v - 108) * 1.2) : 0
    const round = v < 14 ? R((14 - v) ** 1.5 * 0.5) : 0
    b.d(ink, x + round, y - 126 + v, 74 - round - worn, 1)
    b.d(v < 60 ? '#35588c' : '#2a4478', x + round + 1, y - 126 + v, 72 - round - worn, 1)
    b.d('#6fa4d8', x + round + 1, y - 126 + v)
  }
  b.d('#1b3566', x + 1, y - 66, 72, 5)
  // Crumbs run before it.
  for (let n = 0; n < 7; n++)
    b.d('#8db8e0', x + 76 + ((n * 13 + it.at * 30) % 34), y - 1 - ((n * 5 + R(it.at * 9)) % 9), 2, 2)
  b.ctx.globalAlpha = alpha
}
