import { emit } from '../../lighting/lights.js'
import { ink, peach, cream, violet, plum, rose } from '../../brush.js'
import { star } from '../../interiors/details.js'
import {
  beam,
  plinth,
  eaves,
  mint,
  brass,
  ice,
  blue,
  flue,
  steam,
  windowPane,
  sill,
} from './buildings.js'
import { neighbor, bird } from './residents.js'

function dome({ d, disk }, x, y, r) {
  for (let j = 0; j < r; j++) {
    const w = Math.round(Math.sqrt(r * r - j * j))
    d(ink, x - w - 2, y - j - 1, 2 * w + 5, 1)
    d('#2d506a', x - w, y - j - 1, 2 * w + 1)
    d('#39768a', x - w + 1, y - j - 1, Math.round(1.25 * w))
    d('#669b9b', x - w + 2, y - j - 1, Math.round(0.45 * w))
    for (const s of [-0.82, -0.34, 0.15, 0.68]) {
      d(plum, x + s * w - 1, y - j - 1, 3)
      d(brass, x + s * w - 1, y - j - 1)
      if (j % 7 === 1) d(peach, x + s * w - 1, y - j - 1)
    }
    if (j % 16 === 4) d('#24204455', x - w, y - j - 1, 2 * w)
    if (j > r - 6) d(ice, x - w, y - j - 1, w + 4)
  }
  sill(d, x, y, r + 4)
  d(ink, x - 2, y - r - 20, 5, 19)
  d(peach, x - 1, y - r - 18, 2, 17)
  disk(ink, x, y - r - 10, 6)
  disk(brass, x, y - r - 10, 4)
  d(cream, x - 2, y - r - 12, 3, 2)
}

export function sand(b, f, x, y) {
  const { d, line } = b
  if (f.layer === 'land') {
    plinth(b, x, y - 14, 37)
    for (const a of [-28, 28]) beam(b, x + a, y - 76, 66)
    eaves(b, x, y - 76, 36, 18, '#894657')
    for (let j = 0; j < 21; j++) {
      const w = 25 - Math.round(j * 0.91)
      d(ink, x - w, y - 68 + j, 2 * w + 1)
      d('#63334e', x - w + 2, y - 68 + j, w * 2 - 3)
      d(brass, x - w + 4, y - 68 + j, w * 0.6)
    }
    for (const s of [-1, 1]) line(peach, x + s * 17, y - 72, x + s * 17, y - 40)
    return
  }
  const sifted = f.done('north-sand')
  const u = x + (sifted ? Math.sin(f.t * 12) * 2 : 0)
  sill(d, u, y - 41, 21)
  for (let i = 0; i < 21; i++) {
    const a = u + Math.sin(i * 42) * 14
    if (sifted) d(i % 2 ? peach : cream, a, y - 36 + ((i * 3 + f.t * 21) % 18), 1, 2)
    else d(i % 2 ? blue : ice, a, y - 43 - (i % 6), 3, 3)
  }
  if (sifted) star(b, x, y - 21, 4)
}

export function kiln(b, f, x, y) {
  const { d, disk } = b
  if (f.layer === 'land') {
    flue(b, x - 20, y - 131, 90)
    plinth(b, x, y - 15, 38)
    d(ink, x - 38, y - 73, 77, 57)
    d('#744052', x - 36, y - 73, 73, 55)
    for (let j = 0; j < 6; j++) {
      d('#47273f', x - 35, y - 66 + j * 9, 70, 2)
      for (let i = -31; i < 29; i += 12) d('#512e45', x + i + (j % 2) * 6, y - 73 + j * 9, 1, 7)
    }
    dome(b, x, y - 75, 38)
    disk(ink, x, y - 45, 21)
    d(ink, x - 21, y - 45, 43, 28)
    return
  }
  const lit = f.done('north-glass')
  emit(b.ctx, x, y - 26, lit ? 58 : 37, undefined, lit ? 1 : 0.5)
  steam(b, x - 20, y - 134, f.t)
  for (let i = -17; i <= 17; i += 2) {
    const h = (lit ? 23 : 11) + Math.sin(f.t * 5 + i) * 5 - Math.abs(i) * 0.25
    d('#bc4051', x + i, y - 19 - h, 2, h)
    d('#f18b4a', x + i, y - 18 - h * 0.76, 2, h * 0.76)
    if (lit) d(cream, x + i, y - 18 - h * 0.52, 2, h * 0.52)
  }
  if (lit) {
    disk(ink, x, y - 42, 12)
    disk(mint, x, y - 42, 10)
    disk('#3988aa', x + 2, y - 40, 7)
    d(cream, x - 5, y - 48, 5, 2)
  }
}

export function scope(b, f, x, y) {
  const { d, disk, line } = b
  if (f.layer === 'land') {
    for (const a of [-29, 0, 27]) {
      const foot = f.ground(x + a)
      line(ink, x - 3, y - 55, x + a - 3, foot - 5, 6)
      line(brass, x - 1, y - 55, x + a - 1, foot - 4, 2)
      d(ink, x + a - 4, foot - 5, 9, 12)
    }
    return
  }
  const aimed = f.done('north-scope')
  const slope = aimed ? 0.91 : 0.26
  for (let i = -23; i <= 39; i++) {
    const a = x + i,
      v = y - 51 - i * slope,
      r = i > 30 ? 14 : i > 0 ? 9 : 6
    d(ink, a, v - r - 2, 1, r * 2 + 5)
    d(i % 15 === 0 ? peach : i > 29 ? brass : violet, a, v - r, 1, r * 2)
    d(i > 29 ? cream : blue, a, v - r + 2, 1, 3)
    d('#423453', a, v + r - 3, 1, 3)
    if (i > 35) d(aimed ? mint : plum, a, v - r + 1, 1, r * 2 - 1)
  }
  disk(ink, x, y - 51, 11)
  disk(brass, x, y - 51, 8)
  star(b, x, y - 51, 4)
  if (aimed) {
    for (let i = -1; i <= 1; i++) star(b, x + 42 + i * 17, y - 120 + 8 * Math.sin(i * 3 + f.t), 3)
  }
  if (f.hour < 6 || f.hour > 16) neighbor(b, f, 'ada', x - 42, 1, aimed)
}

export function orrery(b, f, x, y) {
  const { d, disk } = b
  if (f.layer === 'land') {
    plinth(b, x, y - 13, 43)
    for (const a of [-1, 1]) {
      beam(b, x + a * 28, y - 42, 31)
      windowPane(b, x + a * 16, y - 18, f.night, 6, 13)
    }
    d(ink, x - 6, y - 91, 13, 76)
    d(brass, x - 4, y - 91, 8, 75)
    sill(d, x, y - 44, 37)
    for (let i = 1; i <= 3; i++) {
      for (let j = 0; j < 256; j++) {
        const angle = (Math.PI * j) / 128
        const u = x + Math.cos(angle) * i * 17,
          v = y - 94 + Math.sin(angle) * i * 14
        d(ink, u - 1, v - 1, 3, 3)
      }
      for (let j = 0; j < 256; j++) {
        const angle = (Math.PI * j) / 128
        d(brass, x + Math.cos(angle) * i * 17, y - 94 + Math.sin(angle) * i * 14)
      }
    }
    return
  }
  const on = f.done('north-orbit')
  if (on) emit(b.ctx, x, y - 94, 63, undefined, 0.8)
  disk(ink, x, y - 94, 13)
  disk(on ? peach : rose, x, y - 94, 11)
  star(b, x, y - 94, 7)
  for (let i = 1; i <= 3; i++) {
    const a = i * 1.75 + (on ? (f.t * 1.6) / i : 0),
      u = x + Math.cos(a) * i * 17,
      v = y - 94 + Math.sin(a) * i * 14
    disk(ink, u, v, 7)
    disk(on ? [mint, ice, '#fc9a99'][i - 1] : violet, u, v, 5)
    d(cream, u - 3, v - 3, 3, 2)
  }
}

export function portico(b, f, x, y) {
  const { d } = b
  if (f.layer === 'land') {
    // The doorway and the main dome are painted later, at the same sill.
    plinth(b, x - 32, y - 5, 85)
    for (let i = 0; i < 4; i++) {
      const u = x - 106 + 18 * i
      d(ink, u - 10, y - 88, 21, 84)
      d(violet, u - 7, y - 86, 16, 80)
      windowPane(b, u, y - 30, f.night, 6, 35)
      d(blue, u - 8, y - 72, 2, 68)
      d(peach, u - 9, y - 78, 19, 2)
    }
    eaves(b, x - 74, y - 87, 45, 22, '#425877')
    d(ink, x - 39, y - 88, 79, 89)
    d('#413e69', x - 36, y - 87, 73, 80)
    dome(b, x, y - 89, 40)
    for (let i = -2; i <= 2; i++) star(b, x + i * 13, y - 78, 2, peach)
    return
  }
  if (f.night) emit(b.ctx, x - 78, y - 45, 72, undefined, 0.7)
  if (f.done('north-loft')) bird(b, x - 93, y - 112, f.t)
  neighbor(b, f, 'porter', x - 75, 1, false, f.hour < 7 ? 0 : 18)
}
