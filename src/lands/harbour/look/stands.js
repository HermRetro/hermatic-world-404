import { ink } from '../../../art/brush.js'
import { doors } from './doors.js'
import { masts } from './masts.js'
import { ropery } from './ropery.js'
import { beam, body, face, light, pole } from './timber.js'
import { windows } from './windows.js'

// What carries the heavy things over open ground: trestles, struts, gallows. None of it is in the way, she walks
// past in front of it. Columns and rows of the land; a stand is painted from the square it begins in.
const R = Math.round
const [left, top] = [115, -120]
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

// A strut from the rock to the boards that reach out from it. Under thin boards it goes `thin` pixels further up,
// and its plate goes `into` the rock where that is uneven.
const strut =
  (cols, rows, { thin = 0, into = 0 } = {}) =>
  (b, x, y) => {
    const way = Math.sign(cols)
    const foot = x - way * into
    beam(b, foot, y + rows * 16, x + cols * 16, y - thin, 5)
    b.d(ink, foot - (way > 0 ? 6 : 2), y + rows * 16 - 8, 9, 20)
    b.d('#6b7ba6', foot - (way > 0 ? 5 : 1), y + rows * 16 - 7, 7, 18)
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
    [58, 7, 5],
    [98, 5, 1],
  ])
    pole(b, x + u, y - up * 16, y + down * 16 + 4, 5)
  beam(b, x + 2, y + 60, x + 60, y - 40, 2)
  beam(b, x + 60, y + 26, x + 100, y - 46, 2)
  for (const [u, v, long] of [
    [-16, -112, 46],
    [44, -86, 40],
  ]) {
    b.d(ink, x + u, y + v, long, 6)
    b.d(face, x + u + 1, y + v + 1, long - 2, 4)
    b.d(light, x + u + 1, y + v + 1, long - 2, 1)
  }
}

// What turns on the roof of whoever goes by the wind: a rod, four letters nobody can read from below, a fish.
function vane(b, x, y) {
  const foot = y + 18
  b.d(ink, x - 2, foot - 52, 5, 52)
  b.d('#6b7ba6', x - 1, foot - 52, 2, 52)
  for (const [u, v] of [
    [-18, 26],
    [14, 26],
  ]) {
    b.line('#6b7ba6', x, foot - v, x + u + 2, foot - v, 1)
    b.d('#c57351', x + u, foot - v - 3, 5, 7)
  }
  for (let u = -20; u <= 20; u++) {
    const thick = u < -10 ? 1 + (-10 - u) * 0.8 : u > 14 ? 21 - u : 6.5 - Math.abs(u - 2) * 0.25
    b.d(ink, x + u, foot - 57 - thick, 1, 2 * thick + 3)
    b.d(u % 4 ? '#c57351' : '#ed965b', x + u, foot - 56 - thick, 1, 2 * thick + 1)
  }
  b.d('#fff3bb', x + 12, foot - 58, 2, 2)
}

// And of whoever goes by the glass: three cups, a tube, a ball that has been let down half way.
function gauge(b, x, y) {
  const foot = y + 18
  pole(b, x - 2, foot - 74, foot, 4)
  beam(b, x - 24, foot - 74, x + 22, foot - 74, 2)
  for (const u of [-26, 0, 22]) {
    b.disk(ink, x + u + 1, foot - 74, 7)
    b.disk('#2f7f97', x + u + 1, foot - 74, 5)
    b.disk('#b9d3cf', x + u - 1, foot - 76, 2)
  }
  b.disk(ink, x, foot - 40, 11)
  b.disk('#7a3344', x, foot - 40, 9)
  b.disk('#e17c50', x - 3, foot - 43, 4)
  for (const u of [18, 24]) b.d('#6fa9bd', x + u, foot - 34, 1, 34)
  b.d('#b9d3cf', x + 19, foot - 36, 5, 36)
  b.d('#7a3344', x + 20, foot - 17, 3, 17)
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
    draw: trestle(25),
  })),
  { at: [104, 18], draw: strut(5, 5) },
  { at: [104, 18], draw: strut(8, 8) },
  { at: [156, 22], draw: strut(-4, 5) },
  { at: [156, 22], draw: strut(-7, 8) },
  { at: [59, 57], draw: strut(4, 4, { thin: 10, into: 7 }) },
  { at: [71, 57], draw: strut(-3, 3, { thin: 10, into: 3 }) },
  { at: [104, 55], draw: gallows(4, 2) },
  { at: [184, 21], draw: gallows(5, 3) },
  { at: [210, 11], draw: whistling },
  { at: [2, 35], draw: scaffold },
  { at: [87, 3], draw: vane },
  { at: [173, 9], draw: gauge },
  ...ropery,
  ...masts,
  ...doors,
]
const mouths = [{ at: [39, 34], draw: arch(1, 2) }, ...windows]

/** Paints everything of a list from the square it begins in. */
export function painter(list) {
  const begin = new Map()
  for (const { at, draw } of list) begin.set(String(at), [...(begin.get(String(at)) ?? []), draw])
  return (b, s) => {
    for (const draw of begin.get(s.col - left + ',' + (s.row - top)) ?? []) draw(b, R(s.x), s.y)
  }
}
/** Before the boards, so that planks run across in front of it. */
export const supports = Object.assign(painter(stands), { along: 27, across: 13 })
/** After everything else. */
export const frames = Object.assign(painter(mouths), { along: 6, across: 4 })
