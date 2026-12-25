import { speck } from '../../paint/raster.js'
import { poses, stamp } from '../marks.js'
import { alongOf, sound } from '../stage.js'
import { dark, edge } from './usual.js'

const S = Math.sin

// One leaf turning over in the air: broad, slanting away, on its edge, upright.
const turns = [
  [
    '...........KK',
    '......KKKrKK.',
    '....KKKKrKKK.',
    '..KKKKKrKKK..',
    '.KKKKKrKKKK..',
    '.KKKKrKKKK...',
    '.KKKrKKKK....',
    '.KKrKKK......',
    'KKKKK........',
    'K............',
  ],
  ['...........K', '......KKKKK.', '...KKKrrKK..', '.KKKrrKKK...', '.KKKKKK.....', 'K...........'],
  ['............KK', '.....KKKKKKK..', '.KKKKrrrK.....', 'KK............'],
  [
    '......K.',
    '.....KK.',
    '...KKKK.',
    '..KKrKKK',
    '.KKKrKKK',
    '.KKrKKKK',
    'KKKrKKK.',
    'KKKrKKK.',
    'KKrKKK..',
    '.KKKK...',
    '.KK.....',
    '.K......',
  ],
]
const leaf = poses(
  26,
  26,
  (b, n) =>
    stamp(b, turns[n], { K: dark, r: edge }, -(turns[n][0].length >> 1), -(turns[n].length >> 1)),
  13,
)

/**
 * A gust carries a handful of large dark leaves across the picture. `way` is 1 or -1, `many` how many.
 *
 * @param {{ way?: number, many?: number, [more: string]: any }} [options]
 */
export function leaves({ way = -1, many = 13, ...rest } = {}) {
  const lasts = 7
  return {
    act: {
      name: 'leaves',
      passes: true,
      lasts,
      begin(it, w) {
        it.x = alongOf(it, w) * it.layer.rate
        sound(it, w, 'gust', { volume: 0.5 })
      },
      hold() {},
      step(it) {
        if (it.age > lasts) it.over = true
      },
      paint(it, { ctx }, s) {
        const wide = s.right - s.left
        const age = s.w.reduced ? 2.4 : it.age
        for (let n = 0; n < many; n++) {
          const late = 2.6 * speck(n, 1, 21)
          const u = (age - late) / (2.6 + speck(n, 2, 21) * 1.6)
          if (u < 0 || u > 1) continue
          const a = u * (7 + 4 * speck(n, 3, 21)) + n
          const x = (way > 0 ? s.left : s.right) + way * (u * (wide + 60) - 30 + 16 * S(a))
          const y = s.top + (0.1 + 0.8 * speck(n, 4, 21)) * (s.bottom - s.top) + 40 * u + 20 * S(a * 0.8)
          leaf(ctx, x, y, Math.floor(a * 1.3) % 4, n % 2 === 0)
        }
      },
    },
    comes: { after: 5, chance: 0.5, rest: 60 },
    ...rest,
  }
}
