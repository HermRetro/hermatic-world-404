import { front, parts } from './house.js'
import { speck } from '../../kit/paint/raster.js'

// Another street that fell on its side, a little farther off: its paving stands upright, and its houses point to
// the right. Between two of them there is room for somebody.
const wall = 96
const rows = [
  { y: -96, wide: 94, tall: 44, n: 6, burning: 0.3 },
  { y: 118, wide: 124, tall: 44, n: 13, burning: 0.25 },
]

export function alley({ tones }) {
  const high = 300
  return {
    period: 900,
    up: high,
    down: high,
    over: null,
    under: null,
    ground: () => 0,
    *paint({ d }) {
      for (let y = -high; y < high; y++) {
        const house = rows.find((one) => Math.abs(y - one.y) < one.wide / 2)
        if (house)
          for (let v = 0; v < 110; v++) {
            const part = front(y - house.y + house.wide / 2, v, house)
            if (part !== parts.none) d(tones[part], wall + v, y)
          }
        const end = wall - (speck(1, y >> 3, 4) < 0.2 ? 1 : 0)
        d(tones[8], 0, y, end)
        const stone = Math.floor(y / 9)
        d(y % 9 === 0 ? tones[3] : tones[1], end - 7 - (stone % 2) * 3, y, 7 + (stone % 2) * 3)
        d(tones[2], end - 1, y)
        if (y % 60 === 0) yield
      }
    },
  }
}
