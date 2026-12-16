import { emit } from '../../lighting/lights.js'
import { ink, peach, violet, rose, cream } from '../../brush.js'
import { gear } from '../../interiors/details.js'
import { plinth, beam, eaves, gable, mint, brass, ice, lodge, sill, windowPane } from './buildings.js'
import { neighbor } from './residents.js'

const rise = 196

export function windsock(b, f, x, y) {
  const { d, line, disk } = b
  if (f.layer === 'land') {
    beam(b, x, y - 120, 131)
    disk(ink, x, y - 120, 6)
    disk(brass, x, y - 120, 4)
    d(cream, x - 2, y - 123, 3, 2)
    for (const s of [-1, 1]) line(ink, x, y - 51, x + 27 * s, f.ground(x + 27 * s), 2)
    return
  }
  const mended = f.done('north-sock')
  for (const side of [-1, 1]) line(cream, x, y - 106, x + 13, y - 106 + side * 11)
  for (let i = 0; i < (mended ? 48 : 20); i++) {
    const h = Math.round(12 - i * 0.16),
      u = x + 13 + i
    const v = y - 106 + Math.sin(i * 0.13 - f.t * 4) * i * 0.15 + (mended ? i * 0.15 : i * 0.63)
    d(ink, u, v - h - 1, 1, h * 2 + 2)
    d((i >> 3) % 2 ? cream : '#de524d', u, v - h, 1, 2 * h)
    d((i >> 3) % 2 ? peach : '#a4314c', u, v + h - 5, 1, 5)
    d('#fffcd991', u, v - h + 2, 1, 2)
  }
}

export function depot(b, f, x, y) {
  const { d, line, disk } = b
  if (f.layer === 'land') {
    lodge(b, f, x, y - 8, 32, 2, '#4d537e', '#455574')
    gable(b, x, y - 92, 34, 40, '#423757')
    disk(ink, x, y - 107, 13)
    disk(peach, x, y - 107, 11)
    disk('#3b3350', x, y - 107, 9)
    for (let i = 0; i < 12; i++)
      d(cream, x + 8 * Math.cos((i * Math.PI) / 6), y - 107 + 8 * Math.sin((i * Math.PI) / 6))
    windowPane(b, x - 13, y - 19, f.night, 11)
    d(ink, x + 4, y - 39, 23, 28)
    for (let i = 0; i < 5; i++) {
      d(i === 2 ? mint : ice, x + 7, y - 36 + i * 5, 4, 2)
      d(i === 2 ? mint : violet, x + 13, y - 36 + i * 5, 10, 2)
    }
    return
  }
  for (const h of [f.hour / 12, f.hour % 1])
    line(cream, x, y - 107, x + Math.sin(h * 6.283) * 7, y - 107 - Math.cos(h * 6.283) * 7)
  if (f.night) emit(b.ctx, x - 13, y - 30, 46, undefined, 0.6)
  const key = f.done('north-ticket')
  neighbor(b, f, 'bo', x - 10, 1, key)
  if (!key) {
    disk(peach, x + 6, y - 22, 4)
    disk(ink, x + 6, y - 22, 2)
    d(peach, x + 8, y - 23, 10, 2)
    d(peach, x + 15, y - 23, 2, 5)
  }
}

export function motor(b, f, x, y) {
  const { d, line } = b
  if (f.layer === 'land') {
    plinth(b, x, y - 22, 35)
    for (const side of [-1, 1]) beam(b, x + side * 29, y - 90, 71)
    eaves(b, x, y - 91, 39, 23, '#384d65')
    for (const side of [-1, 1]) {
      line(ink, x + side * 9, y - 52, x + side * 6, y - rise + 1, 4)
      line(brass, x + side * 9, y - 51, x + side * 6, y - rise + 1, 2)
    }
    return
  }
  const running = f.done('north-motor')
  gear(b, x - 6, y - 50, 22, running ? f.t : 0)
  gear(b, x + 20, y - 71, 12, running ? -f.t * 1.83 : 0, false)
  if (running) d(mint, x - 11, y - 25, 18, 3)
}

export function bell(b, f, x, y) {
  const { d, disk } = b
  if (f.layer === 'land') {
    for (const a of [-24, 24]) beam(b, x + a, y - 78, 121)
    gable(b, x, y - 77, 35, 29, '#434664')
    d(ink, x - 3, y - 76, 7, 20)
    d(peach, x - 1, y - 76, 3, 20)
    return
  }
  const running = f.done('north-tram')
  const v = y - 52,
    u = x + (running ? Math.round(Math.sin(f.t * 3) * 4) : 0)
  disk(ink, u, v, 14)
  disk(brass, u, v, 11)
  disk(peach, u, v + 19, 5)
  for (let i = 0; i < 18; i++) {
    const r = 12 + Math.round(i * i * 0.018)
    d(ink, u - r - 2, v + i, r * 2 + 5)
    d(brass, u - r, v + i, r * 2)
    d(peach, u - r + 2, v + i, 7)
  }
  d(ink, u - 22, v + 14, 45, 6)
  d(peach, u - 20, v + 15, 41, 3)
  if (running) for (const side of [-1, 1]) d(mint, u + side * (21 + Math.sin(f.t * 3) * 3), v - 4, 2, 13)
}

export function freight(b, f, x, y) {
  if (f.layer !== 'land') return
  const { line, d } = b
  plinth(b, x, y - 18, 35)
  for (let i = 0; i < 6; i++) {
    const u = x - 32 + 22 * (i % 3),
      v = y - 40 - 21 * Math.floor(i / 3)
    d(ink, u, v, 22, 22)
    d('#895064', u + 2, v + 2, 18, 18)
    for (let j = 3; j < 20; j += 4) d('#67394c', u + j, v + 2, 1, 18)
    line(brass, u + 2, v + 3, u + 17, v + 18, 2)
    d(peach, u + 2, v + 1, 18, 2)
    d(ice, u + 10, v + 5, 7, 4)
  }
  sill(d, x, y - 62, 37)
}

export function cable(b, f, left, stop) {
  const { d, disk } = b,
    right = 8490,
    x = (left + right) / 2
  if (f.right < left - 12 || f.left > right + 12) return
  const start = f.ground(left) - rise,
    end = f.ground(right) - rise
  if (f.bottom < end - 12 || f.top > start + rise + 6) return
  const height = (u) => {
    const p = (u - left) / (right - left)
    return Math.round(start + (end - start) * p + 68 * p * (1 - p))
  }
  if (f.layer === 'land') {
    for (const u of [left, right]) {
      const v = height(u)
      beam(b, u, v, f.ground(u) - v + 6)
      disk(ink, u, v, 11)
      disk(brass, u, v, 8)
      disk(ink, u, v, 4)
      d(peach, u - 6, v - 6, 4, 2)
    }
    for (let u = left; u <= right; u++) {
      d(ink, u, height(u), 1, 4)
      d('#b8766a', u, height(u) + 1)
    }
    return
  }
  const active = f.done('north-tram')
  const u = active ? Math.round(x + 135 * Math.cos(f.t * 0.62)) : stop,
    v = height(u)
  if (u + 44 < f.left || u - 44 > f.right || v + 66 < f.top || v - 24 > f.bottom) return
  if (active) emit(b.ctx, u, v + 21, 44, undefined, 0.7)
  for (const a of [-9, 9]) {
    disk(ink, u + a, height(u + a), 5)
    disk(peach, u + a, height(u + a), 2)
    d(ink, u + a - 2, height(u + a), 4, 18)
  }
  d(ink, u - 23, v + 12, 47, 31)
  d('#a74750', u - 21, v + 14, 43, 26)
  for (const a of [-13, 0, 13]) {
    d(ink, u + a - 6, v + 15, 12, 16)
    d(active ? peach : '#643b50', u + a - 5, v + 17, 9, 12)
    d(active ? cream : violet, u + a - 5, v + 17, 3, 11)
  }
  d(ice, u - 24, v + 11, 49, 2)
  d(peach, u - 21, v + 34, 43, 2)
  d(ink, u - 8, v + 37, 16, 3)
  d(active ? mint : rose, u - 5, v + 37, 10, 2)
}
