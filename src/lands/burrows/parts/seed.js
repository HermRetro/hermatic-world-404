import { ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'

// What lies in the drawers of the seed store. Everything a seed is known by stands in one place.
const looks = {
  bean(b) {
    b.d(ink, 0, 1, 5, 7)
    b.d(ink, 2, 5, 13, 6)
    b.d(ink, 11, 0, 5, 9)
    b.d('#9f514b', 1, 2, 3, 5)
    b.d('#9f514b', 3, 6, 11, 4)
    b.d('#c57351', 4, 6, 9, 2)
    b.d('#c57351', 12, 1, 3, 7)
    b.d('#ffcc87', 1, 2, 2, 1)
    b.d('#ffcc87', 12, 1, 1, 5)
    for (const u of [5, 8, 11]) b.d('#fff3bb', u, 7, 2, 2)
  },
  cap(b) {
    b.disk(ink, 8, 6, 6, 5)
    b.disk('#8993ae', 8, 6, 5, 4)
    b.d('#c9d7e8', 5, 3, 5, 2)
    b.d('#59647a', 7, 2, 3, 2)
  },
  moonpea(b) {
    b.d(ink, 1, 4, 14, 6)
    b.d(ink, 3, 2, 10, 9)
    b.d('#7fb6bd', 2, 5, 12, 4)
    b.d('#7fb6bd', 4, 3, 8, 7)
    b.d('#dfeee0', 4, 3, 7, 4)
    b.d('#fff3bb', 5, 4, 3, 2)
  },
}

const kinds = Object.fromEntries(
  Object.entries(looks).map(([sort, paint]) => [
    sort,
    load({
      name: 'seed',
      w: 16,
      h: 11,
      weight: 0.1,
      paint,
      light: sort === 'moonpea' ? (it) => ({ x: it.x, y: it.y - 4, radius: 26 }) : undefined,
      // One that was left lying somewhere is back in its drawer, and that has always another.
      start(it, w) {
        if (it.lay) w.remove(it)
        it.lay = true
      },
    }),
  ]),
)

/**
 * A seed to carry: `sort` is 'bean', 'cap' or 'moonpea'. It is light enough for a grey mouth, and gone when it
 * was left somewhere out of sight.
 * @param {{ sort: 'bean' | 'cap' | 'moonpea', [more: string]: any }} options
 */
export const seed = ({ sort, ...more }) => ({ ...kinds[sort], sort, ...more })
