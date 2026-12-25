import { ink } from '../../../art/brush.js'
import { note } from '../../kit/parts/notes/note.js'
import { sail, tail } from '../look/kites.js'
import { papers } from '../papers.js'
import { hung, lost } from './visits.js'

// A red speck on a line that goes down into the clouds. The line says how the wind goes: to the left below, to the
// right above. Nobody is at its lower end.
const R = Math.round
const red = ['#b8323a', '#e17c50', '#a45658', '#b8323a']
// Where the line is lost in the clouds, and how high it stands on the first visit and with each one after it.
const [root, first, more] = [84, 34, 15]

export const wildKite = (options) => ({
  act: {
    name: 'wildKite',
    paint(it, b, s) {
      const { w } = s
      if (hung(it, w) !== 'up') return
      const n = Math.max(1, Math.min(lost - 1, w.visits(it.land.id)))
      const high = root + first + more * (n - 1)
      const sway = w.reduced ? 0 : Math.sin(s.t * 0.5) * 3
      const at = (k) => [
        it.x +
          (k < 0.45 ? -26 * Math.sin((k / 0.45) * Math.PI) : 44 * ((k - 0.45) / 0.55) ** 1.6) +
          sway * k,
        it.y + root - high * k,
      ]
      let [x, y] = at(0)
      for (let n = 1; n <= 26; n++) {
        const [X, Y] = at(n / 26)
        b.line('#e6a27a', R(x), R(y), R(X), R(Y))
        ;[x, y] = [X, Y]
      }
      tail(b, x - 1, y + 5, 26, 12, w.reduced ? 0 : s.t, ['#ffcc87', '#ead9b4'])
      sail(b, x, y, 6, 7, 9, 2, red)
    },
  },
  ...options,
})

// Come down at last, with its nose in the grass.
const lying = {
  layer: -1,
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    for (let u = 0; u < 34; u++) {
      const up = 3 + 12 * (1 - Math.abs(u - 13) / (u < 13 ? 13 : 21))
      b.d(ink, x - 17 + u, y - up - 1, 1, up + 1)
      b.d(u < 13 ? red[1] : red[0], x - 17 + u, y - up, 1, up - 1)
      if (u > 1 && u < 32) b.d(u < 13 ? '#fff3bb' : '#e17c50', x - 17 + u, y - up, 1, 1)
    }
    b.line('#5b2f45', x - 4, y - 14, x + 2, y - 1)
    // Its tail lies in a bow behind it.
    for (let u = 0; u < 30; u++) {
      const v = 1 + 2 * Math.sin(u * 0.3)
      b.d('#d48a59', x + 16 + u, y - v, 1, 1)
      if (u % 10 !== 6) continue
      b.d(ink, x + 13 + u, y - v - 2, 7, 5)
      b.d(u % 20 === 6 ? '#ead9b4' : '#ffcc87', x + 14 + u, y - v - 1, 5, 3)
    }
  },
}
const only = (w, it) => hung(it, w) === 'down'

/** The kite where it has come down, and what somebody has tied to its tail. */
export const landed = () => [
  { kind: lying, id: 'red-kite', w: 34, h: 16, only },
  { ...note({ id: 'tail', ...papers.tail, dx: 34 }), only },
]
