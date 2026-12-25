import { cream, ink, peach, plum, red, rose, violet } from '../../../art/brush.js'

export const dyes = {
  K: ink,
  N: '#22243f',
  P: plum,
  V: violet,
  g: '#857d96',
  s: '#c5b6b1',
  w: '#fff5d9',
  C: cream,
  Y: peach,
  G: '#efa855',
  o: '#e17c50',
  r: red,
  R: rose,
  B: '#603449',
  L: '#98544e',
  t: '#30546a',
  T: '#4a9392',
  M: '#99e3ca',
}

// Store contiguous runs once so even the small patterned pieces need only rect fills.
export function pattern(x, y, rows, colors = {}) {
  const palette = { ...dyes, ...colors }
  const runs = []
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length;) {
      const start = i,
        key = row[i++]
      while (row[i] === key) i++
      if (key !== '.') runs.push({ color: palette[key], x: x + start, y: y + j, w: i - start })
    }
  })
  return ({ d }, dx = 0, dy = 0) => {
    for (const r of runs) d(r.color, r.x + dx, r.y + dy, r.w)
  }
}
