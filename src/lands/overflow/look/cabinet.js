import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { cut } from './margin.js'

// An old printer's cabinet. A child has painted its back with hills, and its crooked shelves are the valley
// outside, an eighth as large: whoever cut them went by what stands there.
const ink = '#0e1530'
export const [wide, tall] = [240, 80]
export const scale = 8
/** Where the corner of the cabinet lies in the valley. */
export const corner = { x: -2000, y: 2884 }
const edge = 6
const wood = { deep: '#3b2234', dark: '#6d3746', face: '#9f514b', light: '#d48a59', rim: '#ffcc87' }

function hills(b) {
  b.d('#5a6fa8', 0, 0, wide, tall)
  b.d('#7e8fc0', 0, 24, wide, 26)
  b.d('#c9a08a', 0, 44, wide, 36)
  // Three colours were in the box, and one brush, which was too large.
  for (let u = 0; u < wide; u++) {
    const far = Math.round(38 + 9 * Math.sin(u * 0.045 + 1) + 4 * Math.sin(u * 0.13))
    const near = Math.round(56 + 8 * Math.sin(u * 0.06 + 4))
    b.d('#6f7f7a', u, far, 1, tall - far)
    b.d('#8d9a6b', u, far, 1, 2)
    b.d('#5f6f5c', u, near, 1, tall - near)
    b.d('#9fae72', u, near, 1, 2)
  }
  b.disk('#fff3bb', 122, 14, 8)
  for (let n = 0; n < 9; n++) {
    const a = (n / 9) * 2 * Math.PI
    b.line(
      '#ffcc87',
      122 + 11 * Math.cos(a),
      14 + 11 * Math.sin(a),
      122 + 15 * Math.cos(a),
      14 + 15 * Math.sin(a),
    )
  }
  for (const [u, v] of [
    [40, 12],
    [174, 18],
  ])
    for (const [du, dv, r] of [
      [0, 0, 5],
      [7, 1, 4],
      [-7, 1, 4],
    ])
      b.disk('#e4e0ea', u + du, v + dv, r)
}

// It has painted what it saw from here as well, and everybody took that for a bird with a parcel.
function seen(b, x, y) {
  b.d('#30546a', x - 5, y + 1, 9, 9)
  b.d('#4a9392', x - 4, y + 2, 7, 7)
  b.d('#99e3ca', x - 4, y + 2, 7, 1)
  for (let v = 0; v < 11; v++) b.d('#fff3d6', x, y + v, v < 8 ? 1 + v * 0.8 : 11 - v, 1)
  b.line('#fff3d6', x + 3, y + 8, x + 5, y + 13, 2)
}

// The shelves: wherever the valley is filled there is wood, with the light on what lies upwards.
function shelves(b, w) {
  const filled = (u, v) => {
    if (u < 0 || v < 0 || u >= wide || v >= tall) return v >= 0
    const [x, y] = [corner.x + u * scale + 4, corner.y + v * scale]
    return w.plane.filled(x, y, y + scale) || w.plane.boards(x, y)
  }
  for (let u = 0; u < wide; u++)
    for (let v = 0; v < tall; v++) {
      if (!filled(u, v)) {
        if (filled(u, v - 1) && v) b.d('#00000055', u, v)
        continue
      }
      const above = !filled(u, v - 1)
      const grain = (u * 3 + v * 17) % 23 < 2 || (v % 9 === 4 && u % 31 < 25)
      b.d(above ? wood.rim : grain ? wood.dark : wood.face, u, v)
      if (!above && !filled(u, v - 2)) b.d(wood.light, u, v)
      if (!filled(u + 1, v) || !filled(u - 1, v)) b.d(above ? wood.rim : wood.dark, u, v)
    }
}

function frame(b) {
  for (const [x, y, w, h] of [
    [-edge, -edge, wide + 2 * edge, edge],
    [-edge, 0, edge, tall],
    [wide, 0, edge, tall],
  ]) {
    b.d(ink, x - 1, y - 1, w + 2, h + 1)
    b.d(wood.dark, x, y, w, h)
    b.d(wood.light, x, y, w, 1)
    b.d(wood.face, x, y + 1, w, 2)
  }
  for (const u of [-4, 60, 180, wide + 2]) {
    b.d(ink, u - 1, -4, 4, 4)
    b.d(wood.rim, u, -3, 2, 2)
  }
}

/** The cabinet as it stands, `at` the places of its saucers and `ways` the lines of its pegs, in its own pixels. */
export function drawn(w, at, ways) {
  const image = canvas(wide + 2 * edge + 4, tall + edge + 2)
  const b = brush(image.getContext('2d'))
  b.ctx.translate(edge + 2, edge + 2)
  hills(b)
  seen(b, 57, 25)
  shelves(b, w)
  cut(b, 23, 32, 1, wood.dark, wood.rim)
  for (const [[u0, v0], [u1, v1]] of ways) {
    const many = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / 7))
    for (let n = 0; n <= many; n++) {
      const [u, v] = [u0 + ((u1 - u0) * n) / many, v0 + ((v1 - v0) * n) / many]
      b.d(ink, u - 1, v, 3, 2)
      b.d(wood.rim, u, v, 1, 1)
    }
  }
  for (const [n, [u, v]] of at.entries()) saucer(b, Math.round(u), Math.round(v), n === 1)
  frame(b)
  return image
}
export const inset = edge + 2

// Each on a bracket of its own. Where the bin hangs outside, a scrap of wire hangs here.
function saucer(b, u, v, basket) {
  if (basket)
    for (const side of [-1, 1]) {
      b.line(ink, u + side * 8, v + 4, u + side * 7, v + 17, 3)
      b.line('#a9a2c0', u + side * 8, v + 4, u + side * 7, v + 17, 1)
      for (let k = 6; k < 17; k += 4) b.line('#605878', u, v + k + 2, u + side * 7, v + k, 1)
    }
  else {
    b.d(ink, u - 2, v + 3, 5, 6)
    b.d(wood.light, u - 1, v + 3, 3, 5)
    b.d(wood.dark, u + 1, v + 3, 1, 5)
  }
  b.d(ink, u - 8, v, 17, 4)
  b.d('#c4d3e4', u - 7, v, 15, 1)
  b.d('#7e8fb8', u - 6, v + 1, 13, 1)
  b.d('#4a5d8c', u - 3, v + 2, 7, 1)
}

/** A drawer pulled out before it, so many pixels wide. Its upper edge is a step. */
export function drawer(b, x, y, w, h) {
  b.d(ink, x - 1, y, w + 2, h)
  b.d(wood.rim, x, y, w, 1)
  b.d(wood.light, x, y + 1, w, 2)
  // Two of them, one on the other.
  const half = Math.floor((h - 4) / 2)
  for (const n of [0, 1]) {
    const top = y + 4 + n * half
    b.d(wood.dark, x, top, w, half - 1)
    b.d(wood.face, x + 2, top + 1, w - 4, half - 4)
    b.d(wood.light, x + 2, top + 1, w - 4, 1)
    b.d(wood.deep, x + 2, top + half - 3, w - 4, 1)
    for (let u = x + 14; u < x + w - 16; u += 40) {
      b.d(ink, u + 3, top + 3, 15, 5)
      b.d('#ffd36e', u + 4, top + 4, 13, 1)
      b.d('#d9a24e', u + 5, top + 5, 11, 1)
    }
  }
}

/** The crumb tin, lying on its side. */
export function tin(b, x, y) {
  b.d(ink, x - 1, y - 13, 21, 14)
  b.d('#7e8fb8', x, y - 12, 19, 12)
  b.d('#c4d3e4', x, y - 11, 19, 2)
  b.d('#4a5d8c', x, y - 3, 19, 3)
  b.d('#bf5b4e', x + 5, y - 12, 8, 12)
  b.d('#ffcc87', x + 7, y - 8, 4, 4)
  b.d(ink, x - 1, y - 11, 4, 10)
  b.d('#c9a08a', x, y - 3, 2, 2)
}

export function crumb({ d }, w, h) {
  d(ink, 1, 0, w - 2, h)
  d(ink, 0, 1, w, h - 2)
  d('#d48a59', 1, 1, w - 2, h - 2)
  d('#ffcc87', 2, 1, 3, 2)
  d('#9f514b', w - 3, h - 3, 2, 1)
}

/** A striped sock on its side, its mouth to the left, its foot up at the right. There is a hole in its heel. */
export function sock({ d }) {
  const [red, light, shade] = ['#c8504a', '#ff8a66', '#8a3a48']
  d(ink, 0, 5, 18, 10)
  d(ink, 12, 0, 10, 15)
  d(ink, 18, 1, 5, 7)
  // The stripes go round its leg and round its foot.
  for (let u = 1; u < 16; u++) {
    const pale = u < 4 || u % 6 > 2
    d(pale ? '#fff3d6' : red, u, 6, 1, 8)
    d(pale ? '#ffffff' : light, u, 6, 1, 1)
    d(pale ? '#c9a08a' : shade, u, 12, 1, 2)
  }
  for (let v = 1; v < 12; v++) d(v % 5 > 2 ? '#fff3d6' : red, 13, v, 7, 1)
  // Toe and heel are darned in another colour.
  d('#4f8a80', 13, 1, 9, 3)
  d('#8fc09a', 14, 1, 7, 1)
  d('#4f8a80', 19, 2, 3, 5)
  d('#4f8a80', 14, 10, 6, 4)
  d(ink, 15, 10, 4, 3)
}

/** Strips of a letter in the hole. `x`, `y` is the middle of its foot. */
export function stuffing({ d }, x, y) {
  d('#fff3d6', x + 2, y - 4, 4, 3)
  d('#c9a08a', x + 3, y - 3, 3, 1)
  d('#fff3d6', x + 5, y - 5, 2, 1)
}
