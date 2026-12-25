import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'
import { lowerEbb } from '../texts.js'

const R = Math.round
const glint = '#d6fff0'
const blue = '#7ccacc'
const wet = '#407b92'
const violet = '#495379'
const rust = '#a7514d'
const cedar = '#603447'
const soot = '#282539'

// Measured uphill from the bottom of the pit. The horizontal stretches are
// landings. The same profile carries her feet and catches every drop.
export const along = 188
const corners = [
  [-188, 288],
  [-96, 288],
  [-38, 224],
  [-12, 224],
  [24, 180],
  [42, 180],
  [94, 108],
  [108, 108],
  [184, 0],
  [188, 0],
]
export function above(x) {
  for (let i = 1; i < corners.length; i++) {
    const [u, y] = corners[i - 1]
    const [v, z] = corners[i]
    if (x <= v) return R(y + ((z - y) * (x - u)) / (v - u))
  }
  return 0
}

// Seen before the water goes away. Raindrops break over an empty place, and
// the wet border hangs there long enough to be read with the sound off.
function eave(b, x, y, width, t, still) {
  const { d, line } = b
  if (still) t = 0
  for (let u = -width; u <= width; u += 3) {
    const edge = y + R(Math.abs(u) * 0.61)
    const p = (t * 1.4 + (u + width) * 0.431) % 1
    if (p < 0.78) {
      const fall = R(30 * (1 - (p / 0.78) ** 2))
      line(blue, x + u, edge - fall, x + u + 1, edge - fall - 4)
    } else {
      const after = (p - 0.78) / 0.22
      const away = R(4 * after)
      const up = R(16 * after * (1 - after))
      d(glint, x + u - away, edge - up, 2)
      d(blue, x + u + away, edge - up + 1)
    }
    if (p > 0.42 || still) d(p > 0.78 ? glint : blue, x + u, edge, 3)
    if (u % 6 === 0) d(wet, x + u, edge + 1, 4)
  }
  for (const dir of [-1, 1]) {
    const u = x + dir * width
    const v = y + R(width * 0.61)
    d(blue, u, v, 1, 7)
    for (let j = 0; j < 3; j++) d(glint, u, v + 7 + R((j * 8 + t * 55) % 24), 1, 3)
  }
}

export function roofs(b, x, y, t, still, known) {
  for (const [u, v, span] of [
    [-108, -67, 45],
    [-4, -89, 53],
    [100, -59, 46],
  ])
    eave(b, x + u, y + v, span, t, still)
  if (known) {
    b.d(soot, x - 6, y - 55, 13, 15)
    b.d(peach, x - 5, y - 54, 11, 13)
    b.d(cedar, x, y - 54, 1, 13)
    b.d(cedar, x - 5, y - 50, 11, 1)
  }
}

// Toes point uphill towards the post office. A gap before the heel, and
// a nick in the outside edge of each sole, left and right by turns.
export function bootprints({ d }, x, y) {
  for (const [u, up, n] of [
    [-68, 176, 5],
    [122, 0, 5],
  ]) {
    for (let i = 0; i < n; i++) {
      const a = x + u + i * 11
      const v = y - up + (i % 2 ? 2 : -1)
      d('#1d2636', a - 1, v - 1, 10, 5)
      d('#9c634f', a, v, 8, 3)
      d('#f2bb88', a + 1, v, 3, 3)
      d('#ffc995', a, v + 1, 2)
      d('#d79a6b', a + 6, v, 2, 3)
      d('#382e39', a + 4, v, 2, 3)
      d('#694238', a + 3, v + (i % 2 ? 2 : 0))
    }
  }
}

// The rain running into a shallow gutter, with a line of pale cobbles at its lip.
export function steps(b, x, y, t, still) {
  const { d } = b
  if (still) t = 0
  for (let i = -along; i <= along; i++) {
    const v = y - above(i)
    const a = x + i
    d('#172b40', a, v - 1, 1, 5)
    d(i % 7 ? blue : wet, a, v, 1, 2)
    if (i % 9) d('#b3e3d3', a, v)
    if (i % 11 === 0) d(wet, a, v + 2, 1, 5 + Math.abs(i % 7))
    if (i % 5) continue
    const p = ((i + along) * 0.137 + t * 1.27) % 1
    const fall = R((1 - p) * 72)
    if (p < 0.88) d(wet, a, v - fall, 1, 5)
    else {
      d(glint, a - 2, v - 2, 2)
      d(blue, a + 1, v - 4)
    }
    if ((i + 100) % 15 === 0 && i > -48) {
      d(ink, a, v - 4, 7, 3)
      d(glint, a, v - 4, 4)
      d(blue, a + 5, v - 4, 2)
    }
  }
  if (still) return
  for (let i = 0; i < 8; i++) {
    const u = R((t * 52 + i * 47) % (2 * along)) - along
    d(glint, x + u, y - above(u) - 1, 3)
  }
}

export function houses(b, x, y, t, still, her) {
  for (const [u, span] of [
    [-58, 35],
    [22, 42],
    [108, 35],
  ]) {
    const a = x + u
    const v = y - above(u)
    eave(b, a, v - 87, span, t, still)
    // Light in the next window, then the one after it. The watcher turns
    // to follow her and the other pane is just rain on cold glass.
    const close = Math.hypot(her.x - a, her.y - v) < 68
    for (const side of [-1, 1]) {
      const j = a + side * 13
      const occupied = side === (u === 22 ? -1 : 1)
      const warm = occupied && close
      b.d('#223953', j - 7, v - 55, 15, 24)
      b.d(violet, j - 6, v - 54, 13, 22)
      b.d(warm ? '#ffbe79' : occupied ? '#6ea3ad' : '#8dbdbf', j - 5, v - 53, 11, 21)
      b.d(glint, j - 6, v - 55, 12)
      if (occupied) {
        const dir = her.x < j ? -1 : 1
        b.disk(soot, j + dir, v - 39, 4, 5)
        b.d(soot, j - 5, v - 34, 11, 3)
        b.d(cream, j + dir * 3, v - 40)
        if (warm) emit(b.ctx, j, v - 42, 44, peach, 0.44)
      } else {
        b.d(wet, j, v - 53, 1, 22)
        b.d(glint, j - 4, v - 52, 1, 5)
        b.d(blue, j + 3, v - 43, 1, 8)
      }
      b.d('#23364d', j - 6, v - 46, 13)
      b.d(wet, j - 9, v - 31, 19, 2)
      b.d(blue, j - 9, v - 31, 15)
    }
    b.d(wet, a - span + 4, v - 65, 1, 35)
    b.d(blue, a - span + 4, v - 64, 1, 13)
  }
}

// The only house whose walls have come back. Cedar shingles, three pigeonholes,
// an enamelled sign, and a bell on the counter.
const facade = still(98, 117, (b) => {
  const { d, line } = b
  d(ink, 8, 43, 82, 74)
  d(cedar, 10, 44, 78, 73)
  for (let j = 46; j < 117; j += 7) {
    d('#873e4c', 11, j, 76, 6)
    d('#a9504e', 11, j, 76, 1)
  }
  for (let i = -47; i <= 47; i++) {
    const x = i + 49
    const y = R(8 + Math.abs(i) * 0.77)
    d(ink, x, y, 1, 50 - y)
    d(i % 7 ? '#453249' : cedar, x, y + 3, 1, 45 - y)
    d(i % 9 ? '#de8a5f' : peach, x, y + 1, 1, 2)
  }
  for (const side of [-1, 1]) {
    line(ink, 48, 5, 48 + side * 46, 40, 3)
    line(blue, 49, 5, 49 + side * 46, 40)
    d(ink, 47 + side * 35, 48, 5, 69)
    d('#ad5d4a', 48 + side * 35, 48, 2, 67)
  }
  d(ink, 39, 21, 21, 15)
  d(cream, 40, 22, 19, 13)
  line(cedar, 40, 23, 49, 30)
  line(cedar, 49, 30, 58, 23)
  d(rust, 48, 29, 3, 3)
  d(ink, 13, 42, 73, 18)
  d('#317072', 14, 43, 71, 16)
  d(peach, 14, 43, 71)
  write(b, lowerEbb.sign, 49, 46, { color: cream, font: 'small', align: 'center' })
  d(ink, 18, 62, 63, 36)
  d('#ec9c57', 20, 64, 59, 32)
  d('#ffd87b', 21, 66, 56, 29)
  for (let i = 0; i < 3; i++) {
    d(cedar, 22, 70 + i * 7, 13, 6)
    d(cream, 23, 73 + i * 7, i === 1 ? 8 : 11, 2)
  }
  d(ink, 15, 94, 69, 6)
  d(peach, 16, 95, 67, 2)
  d(ink, 33, 104, 33, 6)
  d('#d98355', 33, 104, 33, 2)
})

export function office(b, x, y, t, reduced, age, known) {
  facade(b.ctx, x, y)
  const { d, disk } = b
  const open = known ? (reduced ? 1 : Math.min(1, age * 3)) : 0
  const high = R(27 * open)
  disk(soot, x + 12, y - 35, 7)
  d(soot, x + 4, y - 30, 17, 7)
  d('#485576', x + 3, y - 44, 18, 7)
  d(ink, x, y - 39, 21, 3)
  d(cream, x + 11, y - 42, 3, 2)
  d(peach, x + 8, y - 34, 2)
  d(peach, x + 13, y - 34, 2)
  d(ink, x - 10, y - 26, 17, 3)
  d(cream, x - 9, y - 26, 14, 2)
  if (known) {
    const down = reduced ? 0 : R(7 * Math.max(0, 1 - Math.abs(age - 0.64) * 4))
    d(cedar, x - 3, y - 39 + down, 3, 10)
    d(rust, x - 6, y - 35 + down, 9, 2)
  }
  d(ink, x - 28, y - 53, 58, 29 - high)
  for (let i = 0; i < 27 - high; i++) d(i % 5 === 0 ? '#5d7782' : '#384256', x - 27, y - 52 + i, 56)
  // The office is open, even though the shutter is down.
  if (high < 19) {
    d('#ffad5a', x - 27, y - 26 - high, 56, 2)
    d(cream, x - 23, y - 26 - high, 19)
  }
  if (high < 9) {
    d('#e69058', x - 27, y - 38 - high, 15)
    d('#e69058', x + 17, y - 43 - high, 12)
    d(cream, x + 8, y - 34, 2)
    d(cream, x + 13, y - 34, 2)
  }
  d(peach, x - 5, y - 31 - high, 10, 2)
  disk('#ffb85e', x + 25, y - 28, 3)
  d(ink, x + 21, y - 25, 9, 2)
  emit(b.ctx, x + 12, y - 33, 78, peach, known ? 0.78 : 0.61)
  emit(b.ctx, x, y - 89, 39, cream, 0.38)
}
