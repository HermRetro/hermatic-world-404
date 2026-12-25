import { size } from '../../kit/tiles.js'
import { still } from '../../kit/paint/decor.js'
import { onFoot } from './pattern.js'

const wide = 8 * size
const tones = {
  dark: ['#3b1730', '#6d2c44', '#8a3a4a'],
  pale: ['#b98a72', '#e8c79a', '#fff3bb'],
}

/** One stitch as large as a square: two soft halves that lean on each other. */
function stitch(b, x, y, tone) {
  const [shade, wool, light] = tone
  b.d(shade, x, y, size, size)
  for (let v = 0; v < size; v++) {
    const lean = Math.min(3, v >> 2)
    b.d(wool, x + 1 + lean, y + v, 6 - (v > 13 ? 1 : 0), 1)
    b.d(wool, x + 9 - lean + 1, y + v, 5, 1)
    if (v % 5 === 1) b.d(light, x + 2 + lean, y + v, 3, 2)
    if (v % 5 === 3) b.d(light, x + 11 - lean, y + v, 2, 1)
  }
}

const knit = still(wide, wide, (b) => {
  for (const [row, line] of onFoot.entries())
    for (const [col, on] of line.entries())
      stitch(b, col * size, row * size, on ? tones.dark : tones.pale)
  // Where the band comes to the light, his sock keeps its own edge.
  b.ctx.clearRect(5 * size, 0, 3 * size, 5)
})

/**
 * The band on his sock, whole and as large as a room, once he lies on his side and his foot is bare of moss. Its
 * square is the lowest one, left of the middle.
 */
export const footband = (more = {}) => ({
  kind: {
    layer: -4,
    paint: (it, b, w) => w.meets(it) && knit(b.ctx, it.x, it.y),
  },
  when: 'giant',
  era: 'now',
  free: true,
  w: wide,
  h: wide,
  dx: size / 2,
  ...more,
})
