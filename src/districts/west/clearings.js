import { cream, ink, peach, rose } from '../../brush.js'
import { bark, cedar, fir, gold, lantern, leaf, mint, post, rail, roof } from './timber.js'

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

// Ropes anchor to Pine Crown piers or the cedar above the woodpile.
function garland(b, f, left, right, height) {
  const { d } = b
  const a = f.ground(left) - height,
    z = f.ground(right) - height
  for (let x = left; x <= right; x++) {
    const u = (x - left) / (right - left)
    const v = Math.round(a + (z - a) * u + 19 * sin(Math.PI * u))
    d(ink, x, v, 1, 3)
    d(rose, x, v, 1)
    if ((x - left) % 20 !== 15) continue
    if ((x - left) % 40 === 15) {
      d(bark, x, v, 1, 10)
      lantern(b, x, v + 13, f.night)
    } else {
      for (let i = 0; i < 11; i++) d(i < 8 ? leaf : mint, x - 5 + i, v + 1, 1, 13 - 2 * Math.abs(i - 5))
    }
  }
}

function woodpile(b, f, x) {
  const { d, disk } = b
  const y = f.ground(x) - 10
  for (const a of [x - 17, x + 17]) post(b, a, y - 19, f.ground(a) + 6)
  rail(b, x - 20, y, 41)
  for (let row = 0; row < 4; row++) {
    for (let j = 0; j < 4 - row; j++) {
      const a = x + j * 8 + row * 4 - 12,
        v = y - 5 - row * 7
      disk(ink, a, v, 5)
      disk(cedar, a, v, 4)
      disk(peach, a, v, 3)
      disk(rose, a, v, 2)
      d(gold, a - 1, v - 1, 2, 2)
    }
  }
}

function hen({ d, line, disk }, x, y, t, dir, ground = null) {
  const nod = Math.round(Math.max(0, sin(t * 4)) * 7)
  const a = x + dir * (6 + nod / 2),
    v = y - 14 + nod
  for (const u of [-2, 2]) d(gold, x + u, y - 6, 1, 6 + (ground ? ground(x + u) - y : 0))
  for (let j = 0; j < 3; j++) line(peach, x, y - 6, x - dir * (8 + j), y - 14 + 3 * j, 2)
  disk(peach, x, y - 8, 7, 5)
  disk(cream, x, y - 9, 6, 4)
  d(gold, x - 3, y - 8, 5, 2)
  disk(cream, a, v, 4, 5)
  d('#e85952', a - 2, v - 6, 4, 3)
  d('#e85952', a, v - 7, 2, 2)
  d(gold, a + dir * 4 - 1, v, 3, 2)
  d(ink, a + dir, v - 2, 2, 2)
}

function coop(b, f, x) {
  const { d, disk, line } = b
  const y = f.ground(x) - 28
  if (f.layer === 'land') {
    for (const a of [x - 16, x + 16]) post(b, a, y - 36, f.ground(a) + 6)
    d(bark, x - 14, y - 34, 28, 35)
    for (let i = -12; i <= 12; i += 5) d(cedar, x + i, y - 33, 4, 33)
    roof(b, x, y - 35, 24, 25)
    rail(b, x - 22, y, 45)
    disk(ink, x, y - 16, 10)
    d(ink, x - 10, y - 16, 21, 16)
    const end = f.ground(x + 27) + 2
    line(ink, x - 3, y, x + 25, end, 5)
    line(cedar, x - 2, y, x + 26, end, 3)
    for (let i = 0; i < 6; i++) d(peach, x + i * 5 - 3, y + ((end - y) * i * 5) / 28, 7)
    return
  }
  if (f.night) {
    hen(b, x - 2, y, 0, 1)
    return
  }
  const dir = f.hour < 13 ? 1 : -1
  const a = x - dir * 14 + Math.round(sin(f.t * 0.89) * 5)
  hen(b, a, f.ground(a), f.t, dir, f.ground)
  for (const dx of [0, 5, 7, 12]) d(peach, x + dx, f.ground(x + dx) - 2, 2)
}

const trees = [
  [-2610, 115],
  [-2417, 110],
  [-2110, 130],
  [-1657, 175],
  [-1465, 112],
  [-1298, 154],
  [-1001, 125],
  [-853, 161],
  [-770, 180],
  [-644, 116],
]
const flowers = [
  [-2630, -2608],
  [-2570, -2546],
  [-2427, -2408],
  [-2240, -2207],
  [-2124, -2096],
  [-1740, -1723],
  [-1682, -1613],
  [-1471, -1454],
  [-1376, -1363],
  [-1306, -1278],
  [-1040, -986],
  [-882, -843],
  [-794, -748],
  [-639, -620],
]
export function clearings(b, f) {
  if (f.layer === 'land') {
    for (const [x, h] of trees) if (x + 50 >= f.left && x - 50 <= f.right) cedarTree(b, f, x, h)
    for (const [a, z, h] of [
      [-2255, -2145, 192],
      [-1815, -1705, 119],
      [-1705, -1657, 122],
    ]) {
      if (a <= f.right && z >= f.left) garland(b, f, a, z, h)
    }
    for (const x of [-1652, -783]) if (x + 25 >= f.left && x - 25 <= f.right) woodpile(b, f, x)
    for (const [a, z] of flowers) if (a - 9 <= f.right && z + 5 >= f.left) verge(b, f, a, z)
  }
  if (
    f.left < -1495 &&
    f.right > -1570 &&
    f.top < f.ground(-1535) + 25 &&
    f.bottom > f.ground(-1535) - 100
  )
    coop(b, f, -1535)
}
