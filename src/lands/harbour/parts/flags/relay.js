import { ink } from '../../../../art/brush.js'
import { spring } from '../../../kit/parts/movers/machinery.js'
import { toward } from '../../../kit/numbers.js'
import { little } from '../../look/flags.js'

// On every mast somebody says again what the two keepers have just said to each other. And because puffins cannot
// read anything without doing it, they do it, with the toys in the crate below.
const R = Math.round
const [body, face, edge] = ['#6d3945', '#9f514b', '#ffcc87']

/** What stands on the stick. Its foot is at `x`, `y`. */
const toys = {
  kettle(b, x, y) {
    b.d(ink, x - 8, y - 11, 17, 11)
    b.d('#cfc6b4', x - 7, y - 9, 15, 8)
    b.d('#fff3bb', x - 7, y - 9, 15, 1)
    for (let v = 0; v < 5; v++) b.d(v ? '#4a2f56' : ink, x - 8 + 2 * v, y - 10 - v, 17 - 4 * v, 1)
    b.d(ink, x + 4, y - 17, 3, 4)
    b.d('#ffcc87', x - 4, y - 7, 3, 3)
    b.d('#2f7f97', x + 2, y - 7, 3, 6)
  },
  balloon(b, x, y) {
    b.disk(ink, x, y - 10, 8, 8)
    b.disk('#e17c50', x, y - 10, 7, 7)
    b.disk('#f39b57', x - 1, y - 12, 4, 4)
    b.d('#ffcc87', x - 4, y - 14, 2, 2)
    b.d(ink, x - 1, y - 3, 3, 3)
  },
  kite(b, x, y) {
    for (let v = 0; v < 17; v++) {
      const wide = v < 7 ? v : R((16 - v) * 0.7)
      b.d(ink, x - wide - 1, y - 17 + v, 2 * wide + 3, 1)
      b.d(v < 7 ? '#6fa9bd' : '#2b5b86', x - wide, y - 17 + v, 2 * wide + 1, 1)
    }
    b.d('#ead9b4', x, y - 16, 1, 15)
  },
  ship(b, x, y) {
    for (let v = 0; v < 6; v++) {
      b.d(ink, x - 10 + v, y - 7 + v, 21 - 2 * v, 2)
      b.d(v < 2 ? '#ead9b4' : '#2b5b86', x - 9 + v, y - 7 + v, 19 - 2 * v, 1)
    }
    for (const u of [-5, 1, 6]) {
      b.disk(ink, x + u, y - 13, 3)
      b.disk('#e17c50', x + u, y - 13, 2)
    }
  },
  she(b, x, y) {
    b.disk(ink, x, y - 13, 5)
    b.disk('#ead9b4', x, y - 13, 4)
    b.d('#4a2f56', x - 4, y - 18, 9, 3)
    for (const u of [-6, 4]) {
      b.d(ink, x + u - 1, y - 15, 5, 6)
      b.d('#2f7f97', x + u, y - 14, 3, 4)
    }
    b.d(ink, x - 4, y - 8, 9, 8)
    b.d('#2b5b86', x - 3, y - 8, 7, 7)
  },
}
export const showToy = (b, name, x, y) => toys[name](b, x, y)

const relayKind = {
  layer: -2,
  start(it) {
    it.toy = null
    it.up = it.upV = it.side = it.cover = it.grip = it.glad = 0
    it.said = null
  },
  step(it, w, dt) {
    const now = it.land.state.talk?.now
    if (now !== it.said) {
      it.said = now
      it.since = w.time
    }
    const read = now?.read
    // One toy goes back into the crate before the next comes out of it.
    if (it.toy && read?.thing !== it.toy) {
      spring(it, 'up', 0, dt, 60, 13)
      if (it.up < 0.06) it.toy = null
    } else if (read && !it.toy) it.toy = read.thing
    if (!it.toy || read?.thing !== it.toy) return void (it.cover = toward(it.cover, 0, dt * 3))
    const late = w.time - it.since > 1.4
    const act = late ? read.act : null
    const way = read.turned ? -1 : 1
    spring(it, 'up', act === 'up' ? (way > 0 ? 2.1 : 0.45) : 1, dt, 40, 9)
    it.side = toward(it.side, act === 'come' ? way : 0, dt * 1.6)
    it.cover = toward(it.cover, act === 'where' && way < 0 ? 1 : 0, dt * 3)
    it.grip = toward(it.grip, act === 'hold' ? way : 0, dt * 4)
    it.glad = act === 'where' && way > 0 ? 1 : 0
  },
  paint(it, b, w, t) {
    const [x, foot] = [R(it.x) + it.arm, R(it.y)]
    const still = w.reduced
    const now = it.land.state.talk?.now
    if (now)
      for (const [n, name] of now.clips.entries())
        little(b, name, x, foot - it.top + n * 13, it.way, (still ? 0 : t) + n)
    // The crate stands beside the board, and its stick leans to the pole or away from it.
    const X = R(it.x) + it.crate
    const pole = Math.sign(-it.crate)
    if (it.toy) {
      const tall = 16 + 17 * it.up
      const sway = still || it.grip ? 0 : Math.sin(t * 2.2) * 1.5
      const u = R(X + pole * it.side * 15 + sway)
      const v = R(foot - tall)
      const inside = Math.max(0, it.up)
      b.line(ink, X, foot - 8, u, v, 3)
      b.line('#d48a59', X, foot - 8, u, v, 1)
      if (inside > 0.05) toys[it.toy](b, u, v)
      if (it.cover > 0.02) cloth(b, u, v + 2, it.cover)
      if (it.glad) looks(b, u, v - 9, still ? 0.5 : (t * 0.8) % 1)
      if (it.grip) peg(b, u, v + 2, it.grip)
    }
    b.d(ink, X - 13, foot - 13, 27, 13)
    b.d(body, X - 12, foot - 12, 25, 11)
    b.d(face, X - 12, foot - 12, 25, 4)
    b.d(edge, X - 12, foot - 12, 25, 1)
    b.d(ink, X - 12, foot - 6, 25, 1)
    for (const s of [-10, 9]) b.d('#6b7ba6', X + s, foot - 12, 2, 11)
  },
}

function cloth(b, x, y, part) {
  const top = y - 21 - R((1 - part) * 14)
  for (let v = 0; v < 22; v++) {
    const wide = Math.min(11, 4 + v)
    b.d(ink, x - wide - 1, top + v, 2 * wide + 3, 1)
    b.d(v % 7 === 5 ? '#767e9c' : '#8d93ab', x - wide, top + v, 2 * wide + 1, 1)
    b.d('#cfc6b4', x - wide, top + v, 2, 1)
  }
}
// Four short strokes that run together at what is looked at.
function looks(b, x, y, part) {
  const far = R(20 - 6 * part)
  for (const [u, v] of [
    [-1, 0],
    [1, 0],
    [0, -1],
  ])
    b.d('#fff3bb', x + u * far - (u ? 2 : 0), y + v * far - (v ? 2 : 0), u ? 5 : 1, v ? 5 : 1)
}
// Tied to the crate with a knot, or the knot hangs open.
function peg(b, x, y, grip) {
  if (grip > 0) {
    for (const side of [-1, 1]) {
      b.line(ink, x + side * 7, y - 5, x + side * 12, y + 14, 2)
      b.line('#ffcc87', x + side * 7, y - 5, x + side * 12, y + 13, 1)
    }
    b.d(ink, x - 9, y - 6, 19, 4)
    b.d('#ffcc87', x - 8, y - 5, 17, 2)
  } else
    for (const side of [-1, 1]) {
      b.line('#8a5a4c', x + side * 12, y + 14, x + side * 15, y + 4, 1)
    }
}

/** `arm` is where the short line hangs, `way` the wind, `crate` where the toys are, all counted from the pole. */
export const relay = ({ mast, ...more }) => ({
  kind: relayKind,
  era: 'now',
  id: 'relay-' + mast,
  w: 80,
  h: 40,
  arm: 30,
  top: 130,
  way: 1,
  crate: 66,
  ...more,
})
