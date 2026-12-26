import { cream, ink, peach } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'

// The other half of the view from the boardwalk. The wheel is on the
// opposite side, and for once we can see who the umbrellas are watching.
const evening = '#4b4266'
const flash = '#fff9ed'
const rain = '#96d3cb'

function fair({ d, line }) {
  let last = [82, 20]
  for (let i = 1; i <= 16; i++) {
    const a = (i * Math.PI) / 8
    const x = 72 + Math.round(10 * Math.cos(a))
    const y = 20 + Math.round(10 * Math.sin(a))
    line(evening, last[0], last[1], x, y)
    if (i % 2 === 0) {
      line('#a35f72', 72, 20, x, y)
      d(evening, x - 1, y, 3, 3)
      d(peach, x, y + 1)
    }
    last = [x, y]
  }
  for (const x of [66, 78]) line(evening, 72, 20, x, 34, 2)
  d(cream, 72, 20, 2, 2)
  for (const x of [2, 14, 85]) {
    const top = x === 14 ? 24 : 28
    d(evening, x, top, 10, 34 - top)
    for (let i = 0; i <= 5; i++) d(evening, x + i - 1, top - i, 12 - 2 * i)
    d(peach, x + 2, top + 2, 2, 2)
    d(peach, x + 6, top + 2, 1, 2)
  }
}

function girl({ d }) {
  // The band over her hair and the two white ear cups catch the last light.
  const black = '#110f23'
  d(flash, 43, 20, 7, 2)
  d(flash, 41, 22, 11, 6)
  d(black, 43, 21, 7, 10)
  d(black, 42, 23, 9, 7)
  d(black, 40, 26, 5, 5)
  d(black, 39, 29, 4, 3)
  d(flash, 45, 24, 5, 4)
  d(black, 46, 25)
  d(black, 49, 25)
  d(flash, 42, 24, 2, 3)
  d(flash, 51, 24, 1, 3)
  d(black, 44, 30, 7, 4)
  d(flash, 45, 30, 5)
  d(flash, 45, 32, 5)
  d(black, 45, 34, 2, 3)
  d(black, 48, 34, 2, 3)
}

function umbrellas({ d }) {
  for (const x of [12, 81, 47]) {
    const y = x === 47 ? 62 : 55
    d(ink, x, y - 3, 1, 4)
    for (let u = Math.max(-21, -x); u <= Math.min(21, 95 - x); u++) {
      const top = y + Math.round((u * u) / 41)
      if (top >= 72) continue
      d(ink, x + u, top, 1, 72 - top)
      d(Math.abs(u) % 9 < 3 ? rain : '#49798e', x + u, top)
      if (top < 71 && Math.abs(u) < 12) d('#313958', x + u, top + 1, 1, 71 - top)
    }
  }
}

export function oppositeBank(b) {
  const { d, disk } = b
  const sky = ['#524f7a', '#866184', '#c27581', '#f39078', '#ffbd85', '#ffd598']
  for (let i = 0; i < sky.length; i++) d(sky[i], 0, i * 6, 96, 6)
  disk('#ffb677', 34, 24, 12)
  disk(cream, 34, 24, 9)
  d('#ffbe85', 13, 19, 17)
  d(peach, 29, 25, 12)
  d('#ce7780', 48, 12, 21)
  d('#9d6581', 0, 8, 23, 2)
  d('#ce7780', 9, 10, 20)
  for (let i = 0; i < 30; i++) {
    const x = Math.floor(speck(i, 0, 95) * 96)
    const y = Math.floor(speck(i, 1, 95) * 29)
    d('#f3abc0', x, y, 1, 2)
  }
  fair(b)
  d(evening, 0, 33, 96, 4)
  d('#2b3050', 0, 36, 96, 4)
  d('#fba675', 0, 36, 96)
  for (let x = 3; x < 96; x += 9) d(ink, x, 34, 2, 9)
  girl(b)
  d('#39748b', 0, 40, 96, 32)
  d('#37557a', 0, 49, 96, 23)
  d('#304568', 0, 57, 96, 15)
  for (let y = 40; y < 62; y++) {
    const u = (y * 7) % 11
    d(y % 3 ? '#df7874' : peach, 24 + u, y, 12 + (y % 5))
    if (y % 2) d(ink, 44 + (u % 4), y, 4)
    d(y % 4 ? '#6194a5' : rain, (y * 31) % 85, y, 3 + (u % 8))
    if (u < 7) d('#eda183', 66 + u, y, 3)
  }
  umbrellas(b)
}
