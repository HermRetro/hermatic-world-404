import { hull } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'
import { note } from './craft.js'

const { round, min, max, sin, cos, PI } = Math

// Objects are painted from the resting surface up. Keep the light strip
// of a walkable edge distinct from little shelves on the back wall.
export function jar(b, c, x, y, col, h = 17) {
  const { d, disk } = b
  disk(c.ink, x, y - h / 2, 7, h / 2)
  disk(col, x, y - h / 2, 6, h / 2 - 1)
  d(c.ink, x - 5, y - h - 2, 11, 4)
  d(c.grain, x - 4, y - h - 1, 9, 2)
  d(c.cloth, x - 3, y - h + 5, 7, 5)
  d(c.ice, x - 4, y - h + 3, 2, 3)
}
export function tuft(b, c, x, y, r) {
  for (let i = -3; i <= 3; i++) {
    const u = x + sin(i * 0.51) * r
    const v = y - r * (0.55 + 0.72 * cos(i * 0.49))
    hull(b, i % 2 ? c.pine : c.sage, [
      [x, y],
      [u - 3, v + 7],
      [u, v],
      [u + 4, v + 6],
      [x + 2, y],
    ])
    b.line(c.pine, x, y, u, v + 4)
  }
}
export function folded(b, c, x, y, w, col) {
  const { d, disk } = b
  for (let i = 0; i < 3; i++) {
    const z = x + (i % 2) * 3,
      v = y - i * 7
    d(c.ink, z, v - 8, w, 9)
    d(i === 1 ? c.cloth : col, z + 1, v - 7, w - 2, 6)
    disk(c.wood, z + w - 4, v - 4, 3)
    d(c.rope, z + 5, v - 7, 2, 6)
    d(c.dark + '69', z + 1, v - 3, w - 3, 2)
  }
}
function pigeonholes(b, c, a, z, y, v, mail) {
  const { d, rnd } = b
  const nx = max(1, round((z - a) / (mail ? 29 : 40))),
    ny = max(1, round((v - y) / 17))
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const x = a + round((i * (z - a)) / nx),
        u = a + round(((i + 1) * (z - a)) / nx) - 1
      const top = y + round((j * (v - y)) / ny),
        bot = y + round(((j + 1) * (v - y)) / ny) - 1
      const mid = round((x + u) / 2)
      d(c.shade, x, top, u - x, bot - top)
      if (mail) {
        d(c.dark, x + 2, top + 2, u - x - 4, bot - top - 3)
        if (rnd() > 0.53) note(b, c, mid, bot - 5)
        d(c.wood, x, bot - 2, u - x, 3)
      } else {
        d(c.wood, x + 1, top + 1, u - x - 2, 2)
        d(c.ink, mid - 6, top + 4, 13, 6)
        d(c.grain, mid - 5, top + 5, 11, 4)
        d(c.cloth, mid - 3, top + 6, 7)
      }
    }
}
export function furnishing(b, c, a, z, y, h, kind) {
  const { d, disk, line } = b
  const w = z - a,
    x = round((a + z) / 2),
    bottom = y + h
  const metal = kind === 'case' || kind === 'paper'
  const col = metal ? c.iron : c.shade
  d(c.ink, a + 2, y, w - 4, h)
  d(c.dark, a + 6, y + 5, w - 12, h - 9)
  for (const u of [a + 4, z - 9]) {
    d(col, u, y + 4, 5, h - 6)
    d(metal ? c.steel : c.wood, u, y + 6, 1, h - 8)
  }
  d(col, a + 1, bottom - 6, w - 2, 5)
  d(metal ? c.steel : c.wood, a + 1, bottom - 6, w - 2)
  const v = bottom - 7
  if (kind === 'trellis' || kind === 'spores') {
    const wet = kind === 'trellis'
    d(c.iron, a + 9, y + 10, w - 18, h - 18)
    for (let j = 0; j < 6; j++) {
      const u = a + 11 + (j * (w - 22)) / 5
      d(c.dark, u, y + 11, 2, h - 19)
    }
    if (wet) {
      for (let j = 15; j < h - 7; j += 13) d(c.dark, a + 9, y + j, w - 18, 2)
      for (let j = 0; j < 3; j++) {
        const u = a + 19 + (j * (w - 36)) / 2
        const v = y + 19 + 8 * sin(j * 4)
        line(c.sage, u, v, u, bottom - 7)
        for (let i = 0; i < 5; i++) {
          const s = i % 2 ? -1 : 1,
            k = v + 9 * i + 4
          hull(b, i % 3 ? c.pine : c.sage, [
            [u, k + 8],
            [u + 10 * s, k + 2],
            [u + s * 8, k - 3],
            [u, k + 2],
          ])
        }
        disk(c.ice, u, v, 4)
        disk(c.rope, u, v, 2)
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const u = a + 23 + j * 28
        const v = y + 28 + 11 * sin(j * 4)
        d(c.steel, u - 2, v, 5, bottom - v - 7)
        disk(c.pine, u, v, 14, 9)
        disk(c.sage, u, v + 3, 13, 5)
        disk(c.ice, u - 4, v - 4, 3)
      }
      for (let i = 0; i < 10; i++) disk(c.pine, a + 15 + i * 8, bottom - 12, 5)
    }
    d(c.steel + '48', a + 11, y + 12, w - 20, h - 21)
    d(c.ice + '71', a + 14, y + 12, 4, h - 23)
  } else if (kind === 'drawers' || kind === 'mail')
    pigeonholes(b, c, a + 10, z - 9, y + 11, v, kind === 'mail')
  else if (kind === 'rack') {
    for (let j = v; j >= y + 28; j -= 25) {
      d(c.wood, a + 7, j, w - 14, 3)
      for (let u = a + 18; u < z - 14; u += 18)
        jar(b, c, u, j, [c.red, c.pine, c.wood][round((u - a) / 18) % 3], 14 + 3 * sin(u))
    }
  } else if (kind === 'logs') {
    for (let j = v - 6; j > y + 10; j -= 12)
      for (let u = a + 16 + (j % 8); u < z - 14; u += 14) {
        disk(c.ink, u, j, 7)
        disk(c.wood, u, j, 6)
        disk(c.grain, u - 1, j - 1, 4)
        disk(c.shade, u, j, 2)
      }
  } else if (kind === 'case') {
    const r = min(19, round((h - 17) / 2))
    disk(c.grain, x, y + 15 + r, r + 2)
    disk(c.cloth, x, y + 15 + r, r)
    for (let j = 0; j < 12; j++)
      disk(c.shade, x + (r - 2) * cos((j * PI) / 6), y + 15 + r + (r - 2) * sin((j * PI) / 6), 1)
    line(c.ink, x, y + 15 + r, x + 6, y + r + 10, 2)
    line(c.ink, x, y + 15 + r, x - 5, y + r + 9, 2)
    if (h > 65) {
      d(c.grain, x, y + 18 + 2 * r, 2, h - 2 * r - 33)
      disk(c.grain, x, v - 9, 7)
    }
  } else if (kind === 'blankets') {
    folded(b, c, a + 11, v, 25, c.iron)
    folded(b, c, a + 45, v, 25, c.red)
  } else if (kind === 'hive') {
    for (let j = v - 6; j > y + 12; j -= 10)
      for (let u = a + 16 + (j % 4); u < z - 11; u += 12) {
        disk(c.wood, u, j, 6)
        disk(b.rnd() > 0.76 ? c.grain : c.shade, u, j, 4)
      }
  } else if (kind === 'paper') {
    for (let j = y + 13; j < v - 2; j += 5) {
      const u = a + 10 + b.rnd() * 6
      d(blend(c.iron, c.cloth, 0.38 + b.rnd() * 0.45), u, j, z - u - 10, 4)
      d(c.shade, x + 11, j, 4, 5)
    }
  }
}
