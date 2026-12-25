import { ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'

// What lies in the drawers of the seed store. Everything a seed is known by stands in one place.
const looks = {
  bean(b) {
    b.d(ink, 1, 2, 3, 5)
    b.d(ink, 3, 4, 8, 4)
    b.d(ink, 9, 1, 3, 5)
    b.d('#9f514b', 2, 3, 2, 3)
    b.d('#c57351', 3, 5, 7, 2)
    b.d('#c57351', 9, 2, 2, 3)
    b.d('#fff3bb', 5, 5, 3, 1)
    b.d('#ffcc87', 9, 2, 1, 2)
  },
  cap(b) {
    b.disk(ink, 6, 4, 5, 4)
    b.disk('#8993ae', 6, 4, 4, 3)
    b.d('#c9d7e8', 3, 2, 4, 1)
    b.d('#59647a', 6, 1, 2, 1)
  },
  moonpea(b) {
    b.d(ink, 1, 3, 11, 5)
    b.d(ink, 2, 2, 9, 1)
    b.d('#7fb6bd', 2, 3, 9, 4)
    b.d('#dfeee0', 3, 3, 5, 2)
    b.d('#fff3bb', 4, 3, 2, 1)
  },
}

const kinds = Object.fromEntries(
  Object.entries(looks).map(([sort, paint]) => [
    sort,
    load({
      name: 'seed',
      w: 12,
      h: 8,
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
