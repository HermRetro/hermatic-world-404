import { ink, peach, rose, cream } from '../../brush.js'
import { base, beam, brass, dusk, lamp, mint, notes, post, R, S, sea, sill, timber } from './craft.js'
import { villager } from './life.js'

function pipes(b, f, x) {
  const { d, disk, line } = b
  const v = sill(f, x, 31)
  if (f.layer === 'live') {
    if (!f.done('east-pipes')) return
    notes(b, x - 5, v - 92, f.t)
    for (let i = 0; i < 3; i++) {
      const t = f.t + i * 2,
        u = x + R(S(t) * 41),
        h = v - 121 + R(S(2 * t) * 12)
      for (const s of [-1, 1]) {
        const w = h + R(S(t * 12) * 5)
        line('#966a99', u, h, u + s * 8, w, 3)
        d('#cf89a5', u + s * 8, w, 2, 3)
        d(ink, u + s * 2, h - 4, 2, 4)
      }
      disk(dusk, u, h, 3, 4)
      d(peach, u - 1, h - 1, 3)
    }
    return
  }
  base(b, f, x, v, 31)
  for (let i = -3; i <= 3; i++) {
    const a = x + i * 9,
      h = v - 88 + Math.abs(i) * 13
    d(ink, a - 5, h, 10, v - h)
    d(sea, a - 4, h, 7, v - h)
    d(mint, a - 3, h, 2, v - h)
    d('#496082', a + 1, h, 2, v - h)
    for (const row of [h, h + 9, v - 26]) {
      d(timber, a - 5, row, 10, 4)
      d(peach, a - 4, row, 8)
    }
    disk(ink, a, h, 5, 3)
    d(brass, a - 4, h + 1, 8)
    d(dusk, a - 2, v - 34, 5, 6)
  }
  beam(d, x - 34, v - 19, 69)
  for (let i = -7; i <= 7; i++) {
    d(cream, x + 4 * i - 1, v - 14, 3, 7)
    if (i % 3) d(ink, x + 4 * i, v - 14, 3, 4)
  }
}

function bandstand(b, f, x) {
  const { d, line, disk } = b
  const v = sill(f, x, 31)
  if (f.layer === 'live') {
    villager(b, f, 'piri', x - 5, 4)
    if (f.done('east-chorus')) notes(b, x + 18, v - 41, f.t + 2)
    return
  }
  base(b, f, x, v, 31)
  for (const s of [-1, 1]) post(d, x + s * 28, v - 46, v)
  // Twin curtains on a shell-shaped stage.
  disk(ink, x, v - 48, 33, 31)
  disk('#704870', x, v - 48, 31, 29)
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.36
    line('#bf7184', x, v - 46, x + R(29 * S(a)), v - 48 - R(Math.cos(a) * 28), 2)
  }
  disk(peach, x, v - 50, 5)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const a = x + s * (23 - i * 3)
      d(i % 2 ? rose : '#a34962', a, v - 45, 3, 42 - i * 6)
      d(peach, a, v - 5 - i * 6, 3, 2)
    }
    lamp(b, x + s * 24, v - 54)
  }
  beam(d, x - 31, v - 48, 63)
}

function goat({ d, line, disk }, f, x, t) {
  const y = f.ground(x)
  for (const i of [-7, -4, 4, 7]) {
    const u = x + i + R(1.7 * S(t * 8 + i))
    const h = Math.min(f.ground(u - 1), f.ground(u + 1))
    for (let j = -1; j <= 1; j++) d(ink, u + j, y - 11, 1, f.ground(u + j) - y + 11)
    d(peach, u, y - 10, 2, h - y + 8)
  }
  disk(ink, x, y - 14, 12, 7)
  disk(cream, x, y - 14, 11, 6)
  d(timber, x - 5, y - 21, 11, 12)
  d(rose, x - 4, y - 19, 9, 8)
  d(peach, x - 4, y - 12, 9)
  line(cream, x + 8, y - 14, x + 12, y - 20, 3)
  const h = y - 21 + R(S(t * 4))
  for (const i of [-1, 1]) {
    line(brass, x - 11 + i * 2, h - 2, x - 11 + i * 4, h - 8, 2)
    line(brass, x - 11 + i * 4, h - 8, x - 8 + i * 4, h - 10, 2)
  }
  disk(ink, x - 11, h, 6)
  disk(cream, x - 11, h, 5)
  d(peach, x - 17, h, 6, 4)
  d(ink, x - 14, h - 1, 2, 2)
  d(ink, x - 17, h, 2)
  d(cream, x - 15, h + 3, 2, 4)
  d(brass, x - 11, h + 6, 4, 4)
}

function fold(b, f, x, y) {
  const { d } = b
  if (f.layer === 'live') {
    villager(b, f, 'shepherd', x - 9, 4)
    if (f.done('east-call')) {
      for (let i = 0; i < 2; i++) {
        const u = x + 42 + 42 * i + R(S(f.t * 0.98) * 13)
        goat(b, f, u, f.t + i)
      }
      notes(b, x + 26, y - 42, f.t)
    }
    return
  }
  for (let i = 0; i < 5; i++) {
    const a = x + 24 * i,
      h = f.ground(a)
    if (i < 4)
      for (const j of [7, 16]) {
        b.line(ink, a, h - j, a + 24, f.ground(a + 24) - j, 4)
        b.line(rose, a, h - j, a + 24, f.ground(a + 24) - j, 2)
      }
    post(d, a, h - (i === 0 ? 53 : 21), h + 4)
  }
  beam(d, x - 4, y - 55, 24)
  d(brass, x + 12, y - 52, 1, 6)
  lamp(b, x + 12, y - 41, mint)
}

export const pass = {
  'east-pipes': pipes,
  'east-chorus': bandstand,
  'east-call': fold,
}
