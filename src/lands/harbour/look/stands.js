import { ink } from '../../../art/brush.js'

// What carries the heavy things over open ground: trestles, struts, gallows. None of it is in the way, she walks
// past in front of it. Columns and rows of the land; a stand is painted from the square it begins in.
const R = Math.round
const [left, top] = [115, -120]
const [body, face, light] = ['#6d3945', '#9f514b', '#ed965b']

function beam(b, x, y, X, Y, thick = 5) {
  b.line(ink, x, y, X, Y, thick + 2)
  b.line(body, x + 1, y + 1, X + 1, Y + 1, thick)
  b.line(face, x + 1, y + 1, X + 1, Y + 1, Math.max(1, thick - 3))
}
function pole(b, x, from, to, thick = 7) {
  b.d(ink, x - 1, from, thick + 2, to - from)
  b.d(body, x, from, thick, to - from)
  b.d(face, x, from, R(thick * 0.6), to - from)
  b.d(light, x, from, 1, to - from)
  for (let y = from + 21; y < to - 4; y += 48) {
    b.d(ink, x - 2, y, thick + 4, 5)
    b.d('#6b7ba6', x - 1, y + 1, thick + 2, 3)
  }
}

// Two legs that lean apart, with crosses between them, all the way down into the dock.
const trestle = (rows) => (b, x, y) => {
  const tall = rows * 16
  const out = (v) => 14 + v * 0.045
  for (let v = 0; v < tall; v += 80) {
    const end = Math.min(tall, v + 80)
    beam(b, x - out(v), y + v, x + out(end), y + end, 2)
    beam(b, x + out(v), y + v, x - out(end), y + end, 2)
    b.d(ink, x - out(v) - 3, y + v - 1, 2 * out(v) + 8, 6)
    b.d(body, x - out(v) - 2, y + v, 2 * out(v) + 6, 4)
  }
  for (const side of [-1, 1]) beam(b, x + side * out(0), y - 4, x + side * out(tall), y + tall + 4, 5)
}

// A strut from the rock to the boards that reach out from it.
const strut = (cols, rows) => (b, x, y) => {
  beam(b, x, y + rows * 16, x + cols * 16, y, 5)
  const way = Math.sign(cols)
  b.d(ink, x - (way > 0 ? 6 : 2), y + rows * 16 - 8, 9, 20)
  b.d('#6b7ba6', x - (way > 0 ? 5 : 1), y + rows * 16 - 7, 7, 18)
}

// A post with an arm that a rope hangs from.
const gallows = (tall, arm) => (b, x, y) => {
  const foot = y + 16
  const head = foot - tall * 16
  pole(b, x - 3, head, foot + 2)
  const end = x + arm * 16
  beam(b, Math.min(x, end) - 3, head, Math.max(x, end) + 3, head, 6)
  beam(b, x + Math.sign(arm) * 3, head + 26, x + Math.sign(arm) * 24, head + 6, 3)
  b.d(ink, end - 4, head + 6, 9, 9)
  b.d('#6b7ba6', end - 3, head + 7, 7, 7)
  b.d('#dfe3da', end - 3, head + 7, 3, 2)
}

// The mast that whistles: it goes up out of the land.
function whistling(b, x, y) {
  const tall = 13 * 16
  pole(b, x - 5, y + 16 - tall, y + 18, 11)
  for (const side of [-1, 1]) {
    beam(b, x + side * 34, y + 17, x + side * 6, y - 40, 3)
    b.line('#452b3e', x + side * 70, y + 17, x + side * 5, y - 150, 2)
    b.line('#8a5a4c', x + side * 70, y + 17, x + side * 5, y - 150, 1)
  }
}

// The scaffolding at the end of the world: it was longer once.
function scaffold(b, x, y) {
  for (const [u, up, down] of [
    [0, 9, 5],
    [58, 7, 3],
    [112, 5, 2],
  ])
    pole(b, x + u, y - up * 16, y + down * 16 + 4, 5)
  beam(b, x + 2, y + 60, x + 60, y - 40, 2)
  beam(b, x + 60, y + 26, x + 114, y - 46, 2)
  for (const [u, v, long] of [
    [-16, -112, 46],
    [44, -86, 40],
  ]) {
    b.d(ink, x + u, y + v, long, 6)
    b.d(face, x + u + 1, y + v + 1, long - 2, 4)
    b.d(light, x + u + 1, y + v + 1, long - 2, 1)
  }
}

// Laid stones around a hole in the rock, so that it looks like a way.
const arch = (cols, rows) => (b, x, y) => {
  const wide = cols * 16
  const tall = rows * 16
  const stone = (u, v, w, h) => {
    b.d(ink, x + u - 1, y + v - 1, w + 2, h + 2)
    b.d('#8d93ab', x + u, y + v, w, h)
    b.d('#ead9b4', x + u, y + v, w, 1)
    b.d('#5d6787', x + u, y + v + h - 2, w, 2)
  }
  for (let v = 0, n = 0; v < tall; v += 10, n++)
    for (const u of [-8 - (n % 2 ? 6 : 3), wide - 5]) stone(u, v, n % 2 ? 17 : 14, 9)
  for (let u = -12, n = 0; u < wide + 8; u += 14, n++)
    stone(u, -11 - (Math.abs(u - wide / 2) < 9 ? 3 : 0), 13, 12)
}

// The mouth of the shaft in West End: a collar of beams, worn by ropes.
function collar(b, x, y) {
  const wide = 4 * 16
  for (const u of [-14, wide + 4]) pole(b, x - 8 + u, y - 30, y + 14, 8)
  beam(b, x - 26, y - 32, x + wide + 6, y - 32, 6)
  b.disk(ink, x + wide / 2 - 8, y - 24, 8, 8)
  b.disk('#6b7ba6', x + wide / 2 - 8, y - 24, 6, 6)
  b.disk(ink, x + wide / 2 - 8, y - 24, 2, 2)
}

const stands = [
  { at: [9, 36], draw: collar },
  ...[245, 252, 272].map((col) => ({
    at: [col, 34],
    draw: trestle(col === 252 ? 25 : col < 247 ? 21 : 25),
  })),
  { at: [104, 18], draw: strut(5, 5) },
  { at: [104, 18], draw: strut(8, 8) },
  { at: [156, 22], draw: strut(-4, 5) },
  { at: [156, 22], draw: strut(-7, 8) },
  { at: [59, 57], draw: strut(4, 4) },
  { at: [71, 57], draw: strut(-4, 4) },
  { at: [104, 55], draw: gallows(4, 2) },
  { at: [184, 21], draw: gallows(5, 3) },
  { at: [210, 11], draw: whistling },
  { at: [2, 35], draw: scaffold },
]
const mouths = [{ at: [39, 34], draw: arch(1, 2) }]

const painter = (list) => (b, s) => {
  for (const { at, draw } of list)
    if (at[0] === s.col - left && at[1] === s.row - top) draw(b, R(s.x), s.y)
}
/** Before the boards, so that planks run across in front of it. */
export const supports = Object.assign(painter(stands), { along: 27, across: 10 })
/** After everything else. */
export const frames = Object.assign(painter(mouths), { along: 6, across: 4 })
