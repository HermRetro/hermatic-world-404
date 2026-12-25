import { ink } from '../../../art/brush.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { brass } from '../pieces/metal.js'

// The counter of the Lost Property. One rings once; then the smallest of the staff is on its way.
const wood = { dark: '#472a3c', body: '#6d3945', light: '#9f514b', rim: '#ed965b' }
export const counter = (more = {}) =>
  toy({
    w: 52,
    h: 32,
    word: prompts.ring,
    id: 'counter',
    lasts: 0.8,
    does: (it, w) => void w.call('handbell', it.x + 12, it.y - 26, it, 300),
    paint({ d }, x, y, u) {
      d(ink, x - 26, y - 24, 52, 24)
      d(wood.body, x - 25, y - 20, 50, 19)
      for (const v of [-22, -4, 14])
        (d(wood.dark, x + v, y - 17, 13, 13), d(wood.light, x + v, y - 17, 13, 1))
      d(ink, x - 28, y - 25, 56, 5)
      d(wood.light, x - 27, y - 24, 54, 3)
      d(wood.rim, x - 27, y - 24, 54, 1)
      // The bell, the book, and a pen on a string.
      const low = u && u < 0.25 ? 1 : 0
      d(ink, x + 6, y - 31, 13, 6)
      d(brass.rim, x + 7, y - 30, 11, 4)
      d('#ffcc87', x + 8, y - 30, 3, 2)
      d('#ffcc87', x + 11, y - 34 + low, 3, 3)
      d(ink, x - 21, y - 28, 18, 4)
      d('#fff3bb', x - 20, y - 28, 16, 2)
      d(ink, x - 12, y - 28, 1, 3)
      if (u) for (const s of [-1, 1]) d('#ffcc87', x + 12 + s * (9 + Math.round(u * 6)), y - 34, 2, 1)
    },
    ...more,
  })
