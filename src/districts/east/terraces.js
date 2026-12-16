import { ink, plum, violet, rose, peach, cream } from '../../brush.js'
import {
  base,
  beam,
  brass,
  dusk,
  lamp,
  leaves,
  mint,
  post,
  R,
  S,
  sea,
  sill,
  tiles,
  windowPane,
} from './craft.js'
import { cat } from './life.js'

// Deep, narrow homes cut into the faces of blue basalt chimneys. Offset
// the two landings so a winch can lift supplies straight to the top floor.
function chimney(b, f, x, h) {
  const { d, line } = b
  const v = sill(f, x, 21)
  base(b, f, x, v, 21)
  for (let i = -24; i <= 24; i++) {
    const r = R(7 * S(i * 0.28) + Math.abs(i) * 0.96),
      top = v - h + r
    d(ink, x + i, top, 1, v - top - 1)
    d(i < -14 ? '#365576' : i < 10 ? '#293757' : '#202643', x + i, top + 2, 1, v - top - 6)
    d('#568da1', x + i, top + 1, 1, 3)
    if (i % 7 === 0) d('#20324e', x + i, top + 5, 1, R(11 + 7 * S(i)))
  }
  for (let j = 0; j < h - 50; j += 32) {
    const a = x + (j % 64 ? 6 : -5),
      t = v - j - 10
    windowPane(b, f, a, t, 6)
    beam(d, a - 16, t + 3, 33)
    for (const i of [-12, 12]) {
      line(plum, a + i, t + 7, a + i * 0.5, t + 13, 2)
      d(rose, a + i, t - 4, 2, 7)
    }
    if (j % 64) leaves(b, a + 10, t + 2, 1)
    else lamp(b, a + 13, t - 13, mint)
  }
  for (let i = -2; i <= 2; i++) {
    const a = x + i * 4
    d(sea, a, v - h + 4, 2, 14)
    d(mint, a, v - h + 4, 2, 3)
  }
}

function cottage(b, f, x) {
  const { d, line } = b
  const v = sill(f, x, 18)
  if (f.layer === 'live') {
    cat(b, f, x)
    return
  }
  base(b, f, x, v, 18)
  d(dusk, x - 18, v - 47, 37, 44)
  for (const i of [-16, 16]) post(d, x + i, v - 52, v)
  windowPane(b, f, x, v - 21)
  tiles(b, x, v - 53, 22, 18, true)
  line(brass, x - 15, v - 16, x + 15, v - 16)
  for (let j = -1; j <= 1; j++) {
    d(j ? rose : sea, x - 3 + j * 8, v - 16, 6, 9)
    d(cream, x - 3 + j * 8, v - 10, 6)
  }
}

function shard({ d }, x, y, h, amethyst) {
  for (let j = 0; j < h; j++) {
    const w = R(Math.min(0.52 * j, h * 0.15))
    const a = x - R((h - j) * 0.15)
    d(ink, a - w - 1, y - h + j, w * 2 + 3)
    d(amethyst ? '#514577' : '#275773', a - w, y - h + j, w * 2 + 1)
    d(amethyst ? '#ab87c6' : sea, a - w, y - h + j, w)
    d(amethyst ? '#efd2f7' : mint, a - w, y - h + j)
    if (j % 11 === 3) d(amethyst ? violet : '#54b1b2', a + 1, y - h + j, w)
  }
}

function strings(b, f, a, z) {
  const { d } = b
  const first = f.ground(a) - 66,
    last = f.ground(z) - 68
  post(d, a, first - 3, f.ground(a) + 5)
  post(d, z, last - 3, f.ground(z) + 5)
  for (let u = a; u <= z; u++) {
    const q = (u - a) / (z - a)
    const y = R(first + q * (last - first) + 13 * S(Math.PI * q))
    d(ink, u, y, 1, 3)
    d(brass, u, y)
    if ((u - a) % 14 !== 7 || z - u < 6) continue
    if ((u - a) % 42 === 21) {
      d(ink, u, y, 1, 7)
      lamp(b, u, y + 10, f.night ? peach : mint)
    } else {
      for (let i = -4; i <= 4; i++) d(u % 3 ? rose : sea, u + i, y, 1, 12 - Math.abs(i) * 2)
      d(cream, u - 2, y + 3, 5)
    }
  }
}

const spires = [
  [4090, 84],
  [4236, 125],
  [4613, 117],
  [4830, 95],
  [4968, 131],
  [5492, 100],
  [5925, 83],
]
const gardens = [3981, 4198, 4399, 4496, 4710, 4810, 5002, 5210, 5298, 5375, 5606, 5730, 5865, 6009]
const festival = [
  [2824, 2857],
  [3820, 3840],
  [4059, 4104],
  [4377, 4426],
  [4569, 4638],
  [5481, 5525],
  [5861, 5938],
]

export function terraces(b, f) {
  for (const u of [4278, 5968]) {
    if (u - 28 < f.right && u + 28 >= f.left) {
      const y = f.ground(u)
      if (y >= f.top - 24 && y <= f.bottom + 102) cottage(b, f, u)
    }
  }
  if (f.layer !== 'land') return
  for (const [x, h] of spires) if (x - 32 < f.right && x + 32 >= f.left) chimney(b, f, x, h)
  for (const x of gardens) {
    if (x + 28 < f.left || x - 28 >= f.right) continue
    for (let i = -1; i <= 1; i++) {
      const a = x + i * 10
      shard(b, a, f.ground(a) + 8, R((i ? 29 : 52) + 12 * S(a)), a % 3 === 0)
    }
  }
  for (const [a, z] of festival) if (z + 14 >= f.left && a - 14 < f.right) strings(b, f, a, z)
}
