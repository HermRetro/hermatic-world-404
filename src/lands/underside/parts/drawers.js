import { cream, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { sizeOfText } from '../../kit/parts/notes/shared.js'
import { done } from '../../kit/parts/finds/done.js'
import { write } from '../../kit/text/write.js'
import { toy } from './toy.js'

// Lost Property: a wall of small drawers, and three wheels with numbers beside it. The number on the wheels says
// which drawer comes out. Two of them have something in them.
const R = Math.round
const plum = ['#24152f', '#41234b', '#5f3258', '#8f4d63']
const wood = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const glass = ['#24506a', '#4a9392', '#8cc7b0', '#dfe8c4']

/** Everything is measured from the middle of its foot. */
const wide = 96
const tall = 106
const cabinet = { x: -28, cols: 3, rows: 5, w: 12, h: 9, from: 14 }
/**
 * Where the middle of a drawer is, by column and row.
 * @param {number[]} place
 */
const spot = ([col, row]) => [
  cabinet.x + (col - 1) * (cabinet.w + 1),
  -cabinet.from - row * (cabinet.h + 1) - 4,
]
const [good, sock] = [
  [2, 1],
  [0, 3],
]
export const wheelsAt = [4, 21, 38]
/** The drawer that holds what is worth finding, from the foot of the desk. */
export const prize = spot(good)

const body = still(wide, tall, (b, w, h) => {
  const { d } = b
  b.ctx.translate(w / 2, h)
  // A counter with a dark top on the right, the cabinet on the left, and brass where hands have been.
  d(ink, -48, -72, 41, 72)
  d(wood[0], -47, -71, 39, 71)
  d(wood[1], -47, -71, 39, 2)
  d(wood[2], -47, -71, 39, 1)
  d(plum[0], -47, -6, 39, 6)
  for (let row = 0; row < cabinet.rows; row++)
    for (let col = 0; col < cabinet.cols; col++) {
      const [x, y] = spot([col, row])
      d(ink, x - 6, y - 5, 13, 10)
      d(wood[1], x - 5, y - 4, 11, 8)
      d(wood[2], x - 5, y - 4, 11, 1)
      d(cream, x - 2, y - 3, 5, 2)
      d(wood[3], x - 1, y + 1, 3, 1)
    }
  b.ctx.save()
  b.ctx.translate(0, -14)
  d(ink, -7, -44, 55, 58)
  d(plum[1], -6, -43, 53, 57)
  d(plum[2], -6, -43, 53, 18)
  for (const x of [-5, 13, 30]) {
    d(plum[2], x, -18, 15, 14)
    d(plum[0], x, -18, 15, 1)
    d(plum[3], x, -5, 15, 1)
  }
  d(ink, -8, -48, 56, 5)
  d(wood[1], -7, -47, 54, 3)
  d(wood[3], -7, -47, 54, 1)
  d(plum[0], -6, 11, 53, 3)
  // The window over it, with somebody's toy behind the glass.
  d(ink, -6, -92, 54, 44)
  d(wood[1], -5, -91, 52, 43)
  d(wood[3], -5, -91, 52, 1)
  d(ink, -3, -88, 48, 38)
  d(glass[0], -2, -87, 46, 36)
  b.ctx.restore()
})

const numbers = (it) => it.digits.join('')
const deskOf = (it) => it.land.things.find((one) => one.name === it.of)

const desk = {
  layer: -2,
  start(it, w) {
    const won = w.kept(it)
    it.digits = [...(won ? it.right : '000')].map(Number)
    it.rolled = [...it.digits]
    it.out = { good: won ? 1 : 0, sock: 0 }
    it.jolt = 0
    it.sock = null
    it.stamped = 0
  },
  step(it, w, dt) {
    it.jolt = Math.max(0, it.jolt - dt)
    for (const [n, digit] of it.digits.entries()) {
      // A finger pushes the wheel up. Thread caught under a tooth pulls it back down.
      const far = ((digit - it.rolled[n] + 15) % 10) - 5
      const step = Math.sign(far) * Math.min(Math.abs(far), dt * 7)
      it.rolled[n] = Math.abs(far) < 0.02 || w.reduced ? digit : (it.rolled[n] + step + 10) % 10
    }
    const goal = { good: w.kept(it) ? 1 : 0, sock: it.sock === null || it.shut ? 0 : 1 }
    for (const name of ['good', 'sock'])
      it.out[name] += Math.max(-dt * 1.6, Math.min(dt * 1.6, goal[name] - it.out[name]))
  },
  paint(it, b, w, t) {
    const x = R(it.x) + (it.jolt > 0 && !w.reduced ? (Math.floor(it.jolt * 14) % 2 ? 1 : -1) : 0)
    const y = R(it.y)
    body(b.ctx, x, y)
    if (w.time < it.stamped && !w.kept(it)) receipt(b, it, x + 21, y - 83)
    else toy(b, x + 21, y - 66, w.reduced ? null : t)
    for (const [n, u] of wheelsAt.entries()) wheel(b, x + u, y - 48, it.rolled[n])
    if (it.out.good > 0) open(b, x, y, good, it.out.good)
    if (it.out.sock > 0) open(b, x, y, sock, it.out.sock)
    if (it.sock !== null) stray(it, b, w, x, y)
  },
}

function wheel(b, x, y, at) {
  b.d(ink, x - 7, y - 8, 15, 17)
  b.d(wood[1], x - 6, y - 7, 13, 15)
  b.d(wood[3], x - 5, y - 6, 11, 13)
  const n = Math.floor(at)
  const part = at - n
  b.ctx.save()
  b.ctx.beginPath()
  b.ctx.rect(x - 5, y - 6, 11, 13)
  b.ctx.clip()
  for (const [digit, v] of [
    [n % 10, 0],
    [(n + 1) % 10, 13],
  ])
    write(b, String(digit), x + 1, y - 4 + R(v - part * 13), {
      font: 'bold',
      align: 'center',
      color: '#41234b',
    })
  b.ctx.restore()
  b.d('#ed965b', x - 5, y - 6, 11, 1)
  b.d('#a85c50', x - 5, y + 6, 11, 1)
  // The edge she turns it by.
  for (let v = -6; v < 7; v += 3) b.d(wood[2], x + 7, y + v + R(part * 3), 2, 2)
}

// A drawer that has come out towards her: its front is larger, and one sees into it from above.
function open(b, x, y, at, out) {
  const [u, v] = spot(at)
  const deep = R(4 * out)
  b.d(ink, x + u - 7, y + v - 5, 15, 11 + deep)
  b.d(plum[0], x + u - 6, y + v - 4, 13, deep + 1)
  b.d(wood[1], x + u - 6, y + v - 3 + deep, 13, 8)
  b.d(wood[3], x + u - 6, y + v - 3 + deep, 13, 1)
  b.d(cream, x + u - 2, y + v - 1 + deep, 5, 2)
  b.d(wood[3], x + u - 1, y + v + 3 + deep, 3, 1)
}

// One sock, of the other side. It goes where it always wanted to go.
function stray(it, b, w, x, y) {
  const [u, v] = spot(sock)
  const age = w.time - it.sock
  const top = it.roof + 1
  const from = y + v - 4
  const rise = Math.max(0, age - 0.4)
  const at = Math.max(top, from - 30 * rise - 60 * rise * rise)
  const sway = at > top && !w.reduced ? R(3 * Math.sin(age * 5)) : 0
  const [l, m] = [x + u - 4 + sway, R(at)]
  const { d } = b
  d(ink, l - 1, m - 1, 7, 12)
  d(ink, l + 4, m - 1, 7, 7)
  for (let j = 0; j < 10; j++) d(j % 4 < 2 ? '#e0706a' : glass[3], l, m + j, 5, 1)
  d('#e0706a', l + 5, m, 5, 5)
  d(glass[3], l + 7, m, 2, 5)
  if (it.out.sock < 0.9) return
  // Its card stays behind, on the counter, where she does not stand before it.
  const { w: long, h: high } = it.card
  const [cx, cy] = [x + 21, y - high - 11]
  d(ink, cx - (long >> 1) - 4, cy + 1, long + 8, high + 7)
  d('#f3e0bb', cx - (long >> 1) - 3, cy + 2, long + 6, high + 5)
  write(b, it.label, cx + 1, cy + 5, { font: 'small', align: 'center', color: '#2a2140' })
}

// The number follows the torn paper, not the duck. An impression on
// the toy window can be made from either floor of the bath house.
function receipt(b, it, x, y) {
  b.ctx.save()
  b.ctx.translate(x, y)
  if (it.flipped) b.ctx.scale(-1, -1)
  b.d(ink, -18, -15, 36, 31)
  b.d('#ffe2b0', -17, -14, 34, 29)
  for (let v = -13; v < 16; v += 4)
    for (const side of [-1, 1]) b.d(wood[0], side * 16 - 1, v, 2, 2)
  // Feet first, bill to the left. Ink dries in the perforations.
  b.d(wood[1], -4, -12, 1, 4)
  b.d(wood[1], 2, -12, 1, 4)
  b.d(wood[1], -5, -9, 10, 4)
  b.d(wood[1], 5, -10, 3, 2)
  b.disk(wood[0], -6, -4, 3)
  b.d(cream, -7, -4, 1, 1)
  b.d(wood[2], -11, -4, 3, 2)
  write(b, it.turned, 1, 3, { font: 'bold', align: 'center', color: plum[0] })
  b.ctx.restore()
}

function stamp(it, w, hero) {
  const own = deskOf(it)
  own.stamped = w.time + 12
  own.flipped = hero.turned
  w.call('ink-thud', own.x, own.y - 69, it, 120)
}

function roll(it, w, hand) {
  const own = deskOf(it)
  own.digits[it.n] = (own.digits[it.n] + (hand ? 1 : 9)) % 10
  own.shut = true
  w.noise('ratchet', it.x, it.y)
  return 'operate'
}

const ready = (it, w, tool) =>
  !w.kept(deskOf(it)) && (tool !== 'ink' || w.found.has('page:ticket'))

const wheelKind = {
  sign: { y: -50 },
  touchedBy: { bobbin: (it, w) => roll(it, w, false), ink: stamp },
  acceptsTool: ready,
  layer: -1,
  reach: 10,
  prompt: (it, w) => (w.kept(deskOf(it)) ? null : 'Turn'),
  use: (it, w) => roll(it, w, true),
  paint() {},
}

const front = {
  touchedBy: { ink: stamp },
  acceptsTool: ready,
  layer: -1,
  reach: 10,
  prompt: (it, w) => (w.kept(deskOf(it)) ? null : 'Open'),
  use(it, w) {
    const own = deskOf(it)
    if (numbers(own) === own.right) {
      done(w, own, { x: it.x, y: own.y + prize[1] })
      w.noise('slide', it.x, it.y)
      return 'operate'
    }
    if (numbers(own) === own.turned) {
      const again = own.sock !== null
      own.shut = false
      if (!again) own.sock = w.time
      w.noise('slide', it.x, it.y)
      if (!again) w.beside = { text: own.label, until: w.time + 6 }
      return 'operate'
    }
    // A polite click, and all the drawers nod.
    own.jolt = 0.22
    w.noise('knock', it.x, it.y, { volume: 0.4 })
    w.noise('switch', it.x, it.y)
    return 'locked'
  },
  paint() {},
}

/** Whether the right drawer is all the way out, and what is in it can be seen. */
export const opened = (w, it) =>
  (it.land.things.find((one) => one.name === 'drawers')?.out.good ?? 0) === 1

/**
 * `right` is the number that opens for good; `turned` the one that has only a sock in it. `roof` is
 * how many pixels over its foot the ceiling is.
 */
export function drawers({ id, right, turned, label, roof, x, y }) {
  const card = sizeOfText(label, 'small', 200)
  const part = (name, dx, w, h, up, kind, more = {}) => ({
    id: id + '-' + name,
    kind,
    of: id,
    x: x + dx,
    y: y - up,
    w,
    h,
    ...more,
  })
  return [
    { id, kind: desk, x, y, w: wide, h: tall, right, turned, label, card, roof: y - roof },
    part('front', cabinet.x, 26, 40, 14, front),
    ...wheelsAt.map((dx, n) => part('wheel-' + n, dx, 14, 18, 37, wheelKind, { n })),
  ]
}
