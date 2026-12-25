import { cream, ink, peach, rose } from '../../../art/brush.js'
const bark = '#542f43',
  fir = '#234354',
  leaf = '#458575',
  mint = '#93d594'

const sin = Math.sin

function cedarTree({ d, line }, f, x, h) {
  const y = f.ground(x)
  for (let i = -5; i <= 5; i++) {
    const v = y - h + Math.abs(i) * 5
    d(i === -3 ? '#90545b' : i < 1 ? bark : ink, x + i, v, 1, f.ground(x + i) - v + 1)
  }
  for (let j = 0; j < 7; j++) {
    for (const dir of [-1, 1]) {
      const v = y - h + Math.round(h * 0.107 * j) + (dir === 1 ? 5 : 0)
      const length = Math.round(((j + 3) * h) / 38)
      line(ink, x, v, x + dir * length, v + 17, 3)
      for (let i = 0; i < length; i++) {
        const a = x + dir * i
        const z = v + Math.round((17 * i) / length + 3 * sin(i * 0.33 + j) - 5)
        const needles = 7 + 6 * sin(i * 4 + j) + 2 * sin(i * 0.8 + x)
        d('#192c44', a, z, 1, 12 + needles)
        d(fir, a, z, 1, 8 + needles)
        d(j % 2 ? '#295558' : '#2b6260', a, z, 1, 5 + needles / 2)
        d(leaf, a, z, 1, 2 + sin(a * 7))
        if (a % 5 === 0) d(f.night ? '#57967d' : mint, a, z - 1, 2, 2)
      }
    }
  }
}

function verge(b, f, left, right) {
  const { d, line, disk } = b
  for (let x = left; x <= right; x += 4) {
    const y = f.ground(x)
    const h = Math.round(9 + 6 * sin(0.17 * x) + 4 * sin(2 * x))
    line(fir, x, y, x - 5, y - h, 2)
    for (let i = 0; i < h; i += 3) {
      const a = x - (i * 5) / h
      d(leaf, a, y - i - 1, 4, 2)
      d(i % 2 ? '#74ab77' : mint, a - 3, y - i - 2, 3)
    }
    if (x % 3 === 0) {
      disk(x % 8 ? rose : '#e37964', x - 5, y - h - 2, 3, 2)
      d(peach, x - 6, y - h - 4, 3)
      d(cream, x - 5, y - h - 2)
    }
  }
}

// The larger trees frame the rock face and the tracks. Keep the grove
// doorways, ladders, campfires and the 404 opening clear.
export function clearings(b, f) {
  if (f.layer !== 'land') return
  for (const [x, h] of [
    [-2516, 114],
    [-2310, 174],
    [-2178, 129],
    [-1966, 164],
    [-1532, 156],
    [-1412, 94],
    [-1190, 139],
    [-923, 148],
  ]) {
    if (x + 48 >= f.left && x - 48 < f.right) cedarTree(b, f, x, h)
  }
  for (const [left, right] of [
    [-2520, -2483],
    [-2329, -2276],
    [-2199, -2158],
    [-1810, -1772],
    [-1448, -1385],
    [-975, -907],
  ]) {
    if (left < f.right + 9 && right > f.left - 9) verge(b, f, left, right)
  }
}
