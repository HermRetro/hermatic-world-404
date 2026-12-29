import { ink } from '../../../art/brush.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'

// The otter brings one up on every visit, as soon as somebody has shared a lunch with it. They stand in a row and
// look at whoever comes; the smallest has the best view.
const R = Math.round
const most = 6
const dyes = ['#ffcc87', '#ed965b', '#ffcc87', '#7fd0cf', '#ffcc87', '#c4848c']
const count = (it, w) => (w.gear.has('cable') ? Math.max(1, Math.min(most, w.visits(it.land.id))) : 0)

export const duckRow = (more = {}) =>
  toy({
    w: 74,
    h: 12,
    word: prompts.press,
    when: (w) => w.gear.has('cable'),
    lasts: 1.2,
    does: (it, w) => void w.play(it, it.times % 5, { name: 'duck', up: 14 }),
    paint({ d }, x, y, u, it, t) {
      const n = it.ducks
      if (!n) return
      x = R(it.homeX)
      // His end of today's sandwich, for whoever brings them.
      d('#a8703f', x - 50, y - 4, 8, 4)
      d('#e8c59a', x - 49, y - 4, 6, 3)
      for (let k = 0; k < n; k++) {
        const a = x - 34 + k * 12
        const low = u && (it.times - 1) % n === k && u < 0.5 ? 2 : 0
        const dye = dyes[k]
        d(ink, a - 1, y - 6 + low, 11, 6 - low)
        d(dye, a, y - 5 + low, 9, 4 - low)
        d(ink, a + 4, y - 11 + low, 6, 6)
        d(dye, a + 5, y - 10 + low, 4, 5)
        d(ink, a + 7, y - 9 + low)
        d('#c4545c', a + 9, y - 8 + low, 2, 1)
        // One of them blinks. Nobody has ever seen which.
        if (k === R(t / 7) % n && t % 7 > 6.8) d(dye, a + 7, y - 9 + low)
      }
    },
    // Only the little row belongs to the toy. Keeping a link to the
    // whole world here would make its wiring include every other puzzle.
    lives(it, w) {
      const n = count(it, w)
      if (n === it.ducks) return
      it.ducks = n
      it.w = Math.max(1, n) * 12
      it.x = it.homeX - (most - Math.max(1, n)) * 6
    },
    ...more,
  })
