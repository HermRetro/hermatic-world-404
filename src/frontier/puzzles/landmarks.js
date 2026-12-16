import { cream, ink, peach, rose, plum } from '../../brush.js'
import { arrows, blue, brass, bronze, glint, star, trim } from './details.js'

export function buoy(b, x, y, { value, target, on, t, night }) {
  const { d, post } = b
  const water = y - 32 - value * 13
  d(ink, x - 14, y - 69, 29, 62)
  d('#284567', x - 12, y - 66, 25, 56)
  d('#22587a', x - 12, water, 25, y - water - 10)
  d('#328e9c', x - 12, water, 25, 6)
  for (let j = 0; j < 4; j++) {
    const a = x - 12 + j * 6
    d(glint, a, water + Math.sin(t * 2 + j), 6)
    d('#59c3bf', a + 2, water + 5 + j * 3, 3)
  }
  for (const a of [x - 16, x + 15]) {
    post(a, y - 1, 71)
    for (let j = 0; j < 3; j++) d(peach, a - 2, y - 32 - j * 13, 5, 2)
  }
  trim(b, x, y - 12, 18)
  trim(b, x, y - 71, 18)
  // Candy-striped float and a pair of fixed marks on the gauge.
  d(ink, x - 2, water - 10, 5, 15)
  d(cream, x - 1, water - 9, 3, 5)
  d(ink, x - 8, water - 5, 17, 9)
  d('#ed5244', x - 7, water - 4, 15, 6)
  d(cream, x - 7, water - 2, 15, 2)
  d(peach, x - 5, water - 4, 3)
  arrows(b, x, y - 32 - target * 13, 23, on)
  star(b, x, y - 79, on, t, night)
}

export function bell(b, x, y, { index, on, t, night }) {
  const { d, disk, hanging } = b
  const r = [11, 7, 15][index],
    lip = y - 37,
    top = lip - r * 2
  for (const a of [x - 21, x + 21]) {
    d(ink, a - 4, y - 77, 9, 78)
    d('#406173', a - 3, y - 76, 6, 76)
    d('#65a397', a - 3, y - 76, 2, 76)
    for (let j = 1; j < 6; j++) d(blue, a - 3, y - j * 12, 7, 2)
    trim(b, a, y - 8, 6)
    trim(b, a, y - 74, 6)
  }
  d(ink, x - 20, y - 78, 41, 7)
  trim(b, x, y - 79, 25)
  hanging(x - 23, y - 75, 13 + index * 4)
  hanging(x + 24, y - 75, 23 - index * 5)
  d(ink, x - 2, y - 75, 5, top - y + 81)
  d(peach, x - 1, y - 75, 2, top - y + 81)
  disk(ink, x, lip + 3, 4)
  disk(on ? glint : brass, x, lip + 3, 3)
  // A stepped bronze casting, with a narrow crown and flared rim.
  for (let j = 0; j < 2 * r; j++) {
    const w = Math.round(r * 0.65 + Math.max(0, j - 1.4 * r) * 0.55 - Math.max(0, 4 - j))
    d(ink, x - w - 1, top + j, 2 * w + 3)
    d(on ? '#3c979a' : bronze, x - w, top + j, 2 * w + 1)
    d(on ? '#69dccc' : brass, x - w, top + j, w)
    d(on ? glint : cream, x - w + 1, top + j, 2)
  }
  d(peach, x - r + 2, lip - 5, 2 * r - 3)
  trim(b, x, lip - 2, r + 1)
  star(b, x, y - 87, on, t, night)
}

export function mill(b, x, y, { value, target, on, t, night }) {
  const { d, disk } = b
  const cy = y - 48,
    wind = target === 1 ? 1 : -1
  for (let j = 0; j < 4; j++) {
    const w = 9 + j * 2
    d(ink, x - w - 1, cy + j * 12, 2 * w + 3, 13)
    d('#964955', x - w, cy + j * 12, 2 * w + 1, 12)
    d('#dd8352', x - w, cy + j * 12, 2 * w - 4, 11)
    d(peach, x - w, cy + j * 12, 3, 11)
  }
  for (const a of [x - 9, x + 5]) {
    d(ink, a, y - 28, 5, 9)
    d(on ? cream : rose, a + 1, y - 27, 3, 6)
    d(ink, a, y - 25, 5)
  }
  trim(b, x, y - 19, 16)
  d(ink, x - 4, y - 14, 9, 15)
  d(bronze, x - 3, y - 13, 6, 13)
  d(cream, x + 1, y - 8)
  d(ink, x - 1, cy - 32, 3, 32)
  for (let j = 0; j < 18; j++) {
    const a = x + wind * (j + 2),
      h = 9 - Math.floor(j / 2),
      top = cy - 32 + (Math.sin(j * 0.4 - t * 3) * j) / 12
    d(ink, a, top - 1, 1, h + 2)
    d('#f1473f', a, top, 1, h)
    d(peach, a, top)
  }
  // Cardinal sails share a pivot. Only the scarlet cloth follows the pennant.
  disk(ink, x, cy, 11)
  for (let j = 0; j < 4; j++) {
    const dx = [0, 1, 0, -1][j],
      dy = [-1, 0, 1, 0][j]
    const cloth = j === value ? '#ed3f31' : '#ffdc95'
    const a = x + dx * 14,
      h = cy + dy * 14
    d(ink, a - (dx ? 9 : 4), h - (dy ? 9 : 4), dx ? 19 : 9, dy ? 19 : 9)
    d(cloth, a - (dx ? 8 : 3), h - (dy ? 8 : 3), dx ? 17 : 7, dy ? 17 : 7)
    d(j === value ? '#aa2c3a' : bronze, a - (dx ? 8 : 3), h - (dy ? 8 : 3), dx ? 17 : 2, dy ? 17 : 2)
    d(ink, a + dx * 5 - 3, h + dy * 5 - 3, 7, 7)
    d(cloth, a + dx * 5 - 2, h + dy * 5 - 2, 5, 5)
    d(cream, a + dx * 5 - (dx ? 0 : 2), h + dy * 5 - (dy ? 0 : 2), dx ? 1 : 5, dy ? 1 : 5)
  }
  star(b, x, cy, on, t, night)
}

export function ice(b, x, y, { value, on, t, night }) {
  const { d, rock } = b
  const base = y - 29
  rock(x, y, 26, 28, [ink, plum, blue, '#739fbf'])
  for (const a of [x - 20, x + 16]) {
    d(ink, a, base - 24, 5, 30)
    d(blue, a + 1, base - 23, 3, 28)
    d('#739fbf', a + 1, base - 24, 1, 25)
  }
  d(ink, x - 23, base - 32, 4, 12)
  d('#bcfaff', x - 20, base, 41, 3)
  for (let j = 0; j < 3; j++) d('#83d4ff', x - 19 + j * 3, base + 2, 2, 6 - j * 2)
  for (let j = 0; j < value; j++) {
    const h = base - 9 * (j + 1)
    d(ink, x - 13, h, 27, 9)
    d('#4778c8', x - 12, h + 1, 25, 7)
    d('#5fd0eb', x - 12, h + 1, 19, 6)
    d(glint, x - 12, h + 1, 24, 2)
    d('#edfaff', x - 10, h + 2, 3, 4)
    for (let k = 0; k < 5; k++) d('#b3faff', x + 3 - k, h + k + 2, 3)
  }
  arrows(b, x, base - 18, 20, on)
  star(b, x - 23, base - 32, on, t, night)
  d(glint, x - 8, base + 8, 16, 2)
  for (let j = 0; j < 5; j++) d(glint, x + 4 + j, base + 4 + j, 1, 10 - 2 * j)
}
