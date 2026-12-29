import { cream, ink, peach } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'

// Small things of which there is more than one on board. None of them matters.
const R = Math.round

/** A toy in a square of the land. Only today: on the old page other things stand there. */
export const put = (col, floor, options) =>
  at(col, floor - 1, toy({ era: 'now', free: true, ...options }))

/** Says something to whoever is near, `after` seconds later: `later(it, w)` goes into `lives`. */
export const answers = (after, tell) => (it, w) => {
  if (it.told === it.at || w.time - it.at < after) return
  it.told = it.at
  if (w.time - it.at < after + 1) tell(it, w)
}

/** The hood of a ventilator. It turns, and for a moment one hears whoever sits below it. */
export const vent = (col, floor, voice, more = {}) =>
  put(col, floor, {
    id: 'vent-' + col,
    word: prompts.push,
    w: 22,
    h: 24,
    lasts: 2.4,
    does: (it, w) => void w.noise('whoosh', it.x, it.y - 16),
    lives: answers(0.8, (it, w) => w.noise(voice, it.x, it.y - 18, { soft: true })),
    paint({ d, disk }, x, y, u) {
      d(ink, x - 5, y - 11, 10, 11)
      d('#4d5a86', x - 4, y - 11, 8, 11)
      d('#a9b4c4', x - 4, y - 11, 1, 11)
      disk(ink, x, y - 15, 11, 7)
      disk('#4d5a86', x, y - 15, 10, 6)
      // Its ribs run round, slower and slower.
      const turn = u ? 26 * (1 - (1 - u) ** 2) : 0
      for (let n = 0; n < 6; n++) {
        const a = turn + (n * Math.PI) / 3
        if (Math.sin(a) < 0) continue
        d(n ? '#8993ae' : cream, x + R(9 * Math.cos(a)), y - 19, 1, 8)
      }
      d('#c9dcf0', x - 5, y - 20, 10, 1)
    },
    ...more,
  })

/** A coat on a hook. Both sleeves are empty, and one of them has manners. */
export const handshake = (col, floor, dx) =>
  put(col, floor, {
    id: 'coat-' + col,
    dx,
    word: prompts.shake,
    layer: 1,
    reach: 7,
    w: 18,
    h: 48,
    lasts: 1.5,
    does: (it, w) => void w.noise('rustle', it.x, it.y - 34),
    lives: answers(0.5, (it, w) => w.noise('creak', it.x, it.y - 70, { soft: true })),
    paint({ d, line }, x, y, u) {
      if (!u) return
      const up = Math.min(1, u * 5) * Math.min(1, (1 - u) * 5)
      const wave = R(3 * Math.sin(u * 30) * up)
      const [X, Y] = [x + 6 + R(9 * up), y - 48 - R(6 * up) + wave]
      line(ink, x + 5, y - 74, X, Y, 6)
      line('#4a4a72', x + 5, y - 74, X, Y, 4)
      d(ink, X - 3, Y - 1, 7, 4)
      d('#c9a0a8', X - 2, Y, 5, 2)
    },
  })

/** Something that turns with the wind until she pushes it; then it looks at her. */
export const vane = (col, floor, look, more = {}) =>
  put(col, floor, {
    id: 'vane-' + col,
    word: prompts.push,
    w: 26,
    h: 44,
    lasts: 3.2,
    does(it, w) {
      it.way = Math.sign(w.hero.x - it.x) || 1
      w.noise('ratchet', it.x, it.y - 36)
    },
    paint(b, x, y, u, it, t) {
      const { d } = b
      d(ink, x - 1, y - 30, 4, 30)
      d('#8993ae', x, y - 29, 1, 29)
      d(ink, x - 9, y - 24, 20, 3)
      d('#c57351', x - 8, y - 23, 18, 1)
      const spins = u && u < 0.7 ? Math.cos(u * 30) : 0
      const way = spins || (u ? it.way : Math.sin(t * 0.7) > -0.4 ? 1 : -1)
      const wide = Math.max(0.15, Math.abs(way))
      for (const [n, row] of look.entries()) {
        const mid = row.length / 2
        for (let i = 0; i < row.length; i++) {
          if (row[i] === '.') continue
          const v = (i - mid) * wide * Math.sign(way)
          d(
            { K: ink, G: '#ffcc87', o: '#ed965b', C: cream, r: '#c75b55' }[row[i]],
            x + 1 + R(v),
            y - 30 - look.length + n,
            1,
            1,
          )
        }
      }
      d(peach, x, y - 31, 2, 1)
    },
    ...more,
  })
