import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, violet, rose, red, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { backing, earth } from '../../paint/matter.js'
import { plain } from '../../paint/raster.js'
import { up as mole } from '../creatures/mole.js'
import { curio, frame, lamp, wood } from '../rides/art.js'
import { smother } from './cloud.js'

// What passes a cart deep under everything: the moles' own tunnel, with their rooms above and below it.
// It is painted in six pieces that follow one another in a fixed order. No place of the world is here.
const R = Math.round
const wide = 160
const [above, below] = [300, 180]
const roof = 50
const count = (above + below) * wide

const soil = earth({ floor: ['#d48a59', '#8a5262', '#4b3a55', '#302743'], fleck: '#ed965b' })
const clay = backing({ tones: ['#221c3a', '#2d2342', '#3b2c4c', '#493553'], reach: 26 })
const cosy = backing({ tones: ['#533951', '#66424f', '#7b4d53', '#8a5a57'], reach: 16 })

// The rooms of the pieces: where the middle of the floor is, how wide and high they are, who lives there.
const rooms = [
  [],
  [{ x: 78, y: -92, w: 74, h: 42, things: 'table', moles: [[56, 1]] }],
  [{ x: 96, y: 84, w: 62, h: 38, things: 'stove', moles: [[92, -1]] }],
  [],
  [{ x: 84, y: -84, w: 66, h: 34, things: 'bed', moles: [] }],
  [
    { x: 52, y: 78, w: 54, h: 36, things: 'jars', moles: [] },
    { x: 112, y: -118, w: 58, h: 38, things: 'books', moles: [[116, -1]] },
  ],
]
const order = [0, 1, 3, 2, 0, 4, 3, 5, 1, 0, 2, 3, 4, 5]
const pieces = []

function shaped(n) {
  const kind = new Uint8Array(count)
  const stamp = (x, y, value) => {
    if (x >= 0 && x < wide && y >= 0 && y < above + below) kind[y * wide + x] = value
  }
  for (let x = 0; x < wide; x++) {
    // Waves that end where they began, so any piece fits any other.
    const turn = (x / wide) * 2 * Math.PI
    const top = R(roof + 3 * Math.sin(turn * (2 + (n % 3))) + 2 * Math.sin(turn * 5))
    for (let y = above - top; y < above; y++) stamp(x, y, 1)
  }
  for (const { x, y, w, h } of rooms[n])
    for (let v = 0; v < h; v++) {
      const half = R((w / 2) * Math.sqrt(1 - Math.max(0, (v - h * 0.35) / (h * 0.65)) ** 2))
      for (let u = -half; u < half; u++) stamp(x + u, above + y - v - 1, 2)
    }
  return kind
}

function piece(n) {
  const image = canvas(wide, above + below)
  const ctx = plain(image)
  const kind = shaped(n)
  const pixels = ctx.createImageData(wide, above + below)
  const out = new Uint32Array(pixels.data.buffer)
  for (let x = 0; x < wide; x++) {
    let up = 60
    for (let y = 0; y < above + below; y++) {
      const i = y * wide + x
      up = y && kind[i] === kind[i - wide] ? up + 1 : y ? 0 : 60
      let down = 0
      while (down < 26 && y + down + 1 < above + below && kind[i + (down + 1) * wide] === kind[i]) down++
      if (down === 26) down = 60
      const tone = [soil, clay, cosy][kind[i]]
      out[i] = kind[i] ? tone.tone(x, y, Math.min(up, down) * 1.5) : tone.tone(x, y, up, down, 60)
    }
  }
  ctx.putImageData(pixels, 0, 0)
  ctx.translate(0, above)
  const b = brush(ctx, 900 + n * 77)
  stones(b, n)
  for (const room of rooms[n]) furnish[room.things](b, room)
  frame(b, 0, 0, roof - 4, false)
  frame(b, wide, 0, roof - 4, false)
  extras[n](b)
  track(b)
  return image
}

function stones(b, n) {
  for (let i = 0; i < 15; i++) {
    const x = b.between(4, wide - 16)
    const y = i % 2 ? b.between(26, below) : b.between(-above, -roof - 24)
    const inside = rooms[n].some(
      (one) => Math.abs(one.x - x) < one.w / 2 + 18 && y > one.y - one.h - 14 && y < one.y + 16,
    )
    if (!inside) b.rock(x, y, 4 + b.rnd() * 7, 3 + b.rnd() * 5)
  }
}

function track(b) {
  for (let x = 4; x < wide; x += 13) {
    b.d(ink, x - 1, 2, 10, 5)
    b.d(wood.face, x, 3, 8, 3)
    b.d(wood.light, x, 3, 8, 1)
  }
  b.d(ink, 0, -1, wide, 4)
  b.d('#605878', 0, 1, wide, 1)
  b.d('#d6c6d2', 0, 0, wide, 1)
}

const table = (b, x, y, w) => {
  b.d(ink, x - 1, y - 11, w + 2, 5)
  b.d(wood.light, x, y - 10, w, 3)
  b.d(peach, x, y - 10, w, 1)
  for (const u of [2, w - 4]) b.d(ink, x + u, y - 7, 3, 7)
}

const furnish = {
  table(b, { x, y, h }) {
    table(b, x - 6, y, 26)
    b.d(cream, x + 2, y - 14, 5, 4)
    b.d(red, x + 11, y - 13, 6, 3)
    for (const u of [x - 26, x + 22]) b.d(ink, u - 3, y - 8, 7, 8)
    lamp(b, x + 6, y - h + 2)
  },
  stove(b, { x, y, h }) {
    b.d(ink, x + 9, y - h - 34, 7, h + 20)
    b.d('#605878', x + 10, y - h - 34, 3, h + 20)
    b.d(ink, x + 3, y - 17, 19, 17)
    b.d('#3a3656', x + 4, y - 16, 17, 14)
    b.d('#ffb45e', x + 7, y - 10, 11, 6)
    b.d(cream, x + 10, y - 8, 5, 4)
    b.d(ink, x + 2, y - 24, 13, 7)
    b.d('#a9a2c0', x + 3, y - 23, 11, 1)
    b.d(peach, x - 24, y - 24, 14, 2)
    for (const u of [0, 5, 10]) b.d([rose, cream, red][u / 5], x - 24 + u, y - 28, 3, 4)
  },
  bed(b, { x, y, h }) {
    b.d(ink, x - 22, y - 12, 44, 12)
    b.d(wood.face, x - 21, y - 5, 42, 3)
    b.d(cream, x - 18, y - 11, 11, 5)
    b.d('#478d91', x - 8, y - 11, 27, 6)
    b.d('#94ffe7', x - 8, y - 11, 27, 1)
    // Somebody sleeps with his nose out.
    b.d(ink, x - 16, y - 16, 11, 7)
    b.d(violet, x - 15, y - 15, 9, 6)
    b.d(rose, x - 18, y - 12, 3, 2)
    b.d(ink, x + 9, y - h + 1, 1, 9)
    b.d(peach, x + 7, y - h + 10, 5, 4)
  },
  jars(b, { x, y }) {
    for (const v of [y - 14, y]) {
      b.d(ink, x - 20, v - 2, 40, 4)
      b.d(wood.light, x - 19, v - 1, 38, 1)
      for (let i = 0; i < 5; i++) {
        const u = x - 18 + i * 8
        b.d(ink, u - 1, v - 11, 7, 9)
        b.d(['#d66d62', '#ed965b', '#5fa87a', '#7f6bb5', peach][(i + (v & 3)) % 5], u, v - 9, 5, 7)
        b.d(cream, u, v - 10, 5, 1)
      }
    }
  },
  books(b, { x, y, h }) {
    b.d(ink, x - 24, y - 27, 17, 27)
    for (let j = 0; j < 3; j++) {
      b.d(wood.light, x - 23, y - 19 + j * 8, 15, 1)
      for (let i = 0; i < 5; i++)
        b.d([red, '#478d91', peach, violet, rose][(i + j * 2) % 5], x - 22 + i * 3, y - 25 + j * 8, 2, 6)
    }
    b.d(ink, x + 12, y - 9, 12, 9)
    b.d(red, x + 13, y - 8, 10, 6)
    lamp(b, x + 8, y - h + 2)
  },
}

const roots = (b, x, long) => {
  for (let i = 0; i < 4; i++) b.hanging(x + i * 9, -roof - 1, long - i * 4 + (i % 2) * 7)
}

const extras = [
  function lost(b) {
    roots(b, 52, 22)
    curio(b, 104, 40, 0.05)
    curio(b, 34, -96, 0.4)
    curio(b, 118, -154, 0.24)
  },
  function lit(b) {
    lamp(b, 80, -roof + 2)
    curio(b, 116, 52, 0.95)
  },
  function lit(b) {
    lamp(b, 80, -roof + 2)
    curio(b, 52, -98, 0.24)
  },
  function roofOfRoots(b) {
    roots(b, 20, 15)
    roots(b, 96, 27)
    curio(b, 56, 46, 0.6)
    curio(b, 82, -120, 0.05)
  },
  function lit(b) {
    lamp(b, 80, -roof + 2)
    curio(b, 48, 56, 0.4)
  },
  function garden(b) {
    roots(b, 58, 18)
    // Mushrooms that nobody planted.
    for (const [x, tall] of [
      [30, 9],
      [38, 6],
      [124, 8],
    ]) {
      b.d(ink, x - 1, -tall - 1, 4, tall)
      b.d(cream, x, -tall, 2, tall - 1)
      b.disk(ink, x + 1, -tall - 1, 5, 4)
      b.disk('#d66d62', x + 1, -tall - 1, 4, 3)
      b.d(peach, x - 1, -tall - 3, 2, 1)
    }
  },
]
const lampsIn = [[], [[80, 0]], [[80, 0]], [], [[80, 0]], []]

/** Paints one more piece, long before anybody sees it. */
export function foresee() {
  if (pieces.length < rooms.length) pieces.push(piece(pieces.length))
}

/**
 * The passing picture over the whole view, its rails at `y`. `x` is where the cart is, `roll` how far it
 * seems to have gone, `alpha` how much of it is to be seen.
 */
export function burrow(b, x, y, roll, alpha, t) {
  if (alpha <= 0) return
  while (pieces.length < rooms.length) foresee()
  const { ctx } = b
  const { e, f } = ctx.getTransform()
  const { width: W, height: H } = ctx.canvas
  const floor = R(y)
  // Far enough to the right that nothing is ever counted below zero.
  const start = R(roll) + R(-e - x)
  if (alpha === 1) smother(ctx)
  ctx.globalAlpha = alpha
  b.d('#11172f', -e, -f, W, H)
  for (let i = Math.floor(start / wide); i * wide < start + W; i++) {
    const n = order[((i % order.length) + order.length) % order.length]
    const left = -e + i * wide - start
    ctx.drawImage(pieces[n], left, floor - above)
    for (const room of rooms[n])
      for (const [u, dir] of room.moles) {
        const nod = Math.sin(t * 2.4 + i) > 0.7 ? 1 : 0
        mole(b, left + u, floor + room.y - nod, Math.sign(x - left - u) || dir)
      }
    if (alpha < 1) continue
    for (const [u] of lampsIn[n]) emit(ctx, left + u, floor - roof + 12, 58, undefined, 0.8)
  }
  ctx.globalAlpha = 1
}

/**
 * The dark around the cart: nothing is seen but a round of light with its middle at `x, y`. `open` 0
 * leaves just the cart, 1 the whole picture.
 */
export function dusk(b, x, y, open) {
  if (open >= 1) return
  const { ctx } = b
  const { e, f } = ctx.getTransform()
  const { width: W, height: H } = ctx.canvas
  const radius = 44 + (Math.hypot(W, H) * 0.62 - 44) * open * open
  for (const [r, alpha] of [
    [radius, 0.45],
    [radius + 7, 0.55],
    [radius + 14, 1],
  ]) {
    ctx.globalAlpha = alpha
    ctx.fillStyle = '#0d1127'
    for (let v = 0; v < H; v++) {
      const dy = v - f - y
      const half = R(Math.sqrt(Math.max(0, r * r - dy * dy)))
      const from = R(x + e) - half
      const to = R(x + e) + half
      if (half === 0) ctx.fillRect(-e, v - f, W, 1)
      else {
        if (from > 0) ctx.fillRect(-e, v - f, from, 1)
        if (to < W) ctx.fillRect(to - e, v - f, W - to, 1)
      }
    }
  }
  ctx.globalAlpha = 1
}
