import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'

// Secret 22. Nine eggs in egg cups under the keel, where it is always warm. They are nearly ready, and say so when
// somebody knocks. From her third visit on one of them is out, and wants to see the harbour from up there.
const R = Math.round
const many = 9
const [left, gap] = [-28, 7]

function cup(b, x, y) {
  b.d(ink, x - 3, y - 4, 6, 4)
  b.d('#6fa9bd', x - 2, y - 4, 4, 2)
  b.d(ink, x - 1, y - 2, 2, 1)
}
function egg(b, x, y, lean) {
  const X = x + lean
  b.d(ink, X - 3, y - 10, 6, 7)
  b.d(ink, X - 2, y - 11, 4, 8)
  b.d('#ead9b4', X - 2, y - 10, 4, 6)
  b.d('#fff3bb', X - 2, y - 9, 1, 3)
  b.d('#c57351', X, y - 8, 1, 1)
}
/** A chick as large as a thumb, its foot at `x`, `y`. */
export function chick(b, x, y, dir, up = 0) {
  b.d(ink, x - 4, y - 8 - up, 8, 7)
  b.d(ink, x - 3, y - 9 - up, 6, 9)
  b.d('#4a4668', x - 3, y - 8 - up, 6, 6)
  b.d('#ead9b4', x + (dir > 0 ? 0 : -3), y - 8 - up, 3, 5)
  b.d(ink, x + (dir > 0 ? 1 : -2), y - 7 - up, 1, 1)
  b.d('#f39b57', x + (dir > 0 ? 4 : -6), y - 6 - up, 2, 1)
  for (const u of [-2, 1]) b.d('#f39b57', x + u, y - 1, 1, 1)
}
const hatched = (w) => w.visits('harbour') >= 3

const eggs = toy({
  id: 'eggs',
  w: 64,
  h: 14,
  word: prompts.knock,
  lasts: 1.8,
  does(it, w, h) {
    it.hit = Math.max(0, Math.min(many - 1, R((h.x - it.x - left) / gap)))
    w.noise('knock', it.x, it.y, { soft: true, pitch: 1.5 })
    it.answer = w.time + 0.7
  },
  lives(it, w) {
    if (it.answer && w.time > it.answer) {
      it.answer = 0
      w.noise('tick', it.x, it.y, { pitch: 1.4 })
    }
  },
  paint(b, x, y, u, it, t) {
    for (let n = 0; n < many; n++) {
      const X = x + left + n * gap
      cup(b, X, y)
      if (n === 4 && hatched(it.world ?? { visits: () => 0 })) {
        // Only the lower half is still there.
        b.d(ink, X - 3, y - 7, 6, 4)
        b.d('#ead9b4', X - 2, y - 6, 4, 2)
        continue
      }
      // The one that was asked answers, and then both beside it.
      const far = Math.abs(n - (it.hit ?? 0))
      const wakes = u > 0.35 + far * 0.12 && u < 0.7 + far * 0.12 && far < 3
      const own = !it.hit && t % 7 < 0.3 && n === 6
      egg(b, X, y, wakes || own ? (Math.floor(t * 6) % 2 ? 1 : -1) : 0)
    }
  },
})

const chickKind = {
  layer: 6,
  always: true,
  start(it) {
    it.hop = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const { state } = it.land
    const home = Math.abs(it.homeX - h.x) < 34 && Math.abs(it.homeY - h.y) < 24
    if (!state.chick && hatched(w) && home && h.ground) {
      state.chick = true
      w.noise('hop', it.x, it.y)
      w.noise('giggle', it.x, it.y, { pitch: 1.5, soft: true })
    }
    // It stays with its land and goes home by itself.
    if (state.away > 1) state.chick = false
    it.hop = Math.max(0, (it.hop || 0) - dt)
    ;[it.x, it.y] = state.chick ? [h.x, h.y - (h.low ? 20 : 34)] : [it.homeX, it.homeY]
  },
  near(it, b, w, t) {
    if (!hatched(w)) return
    const up = w.reduced ? 0 : t % 5 < 0.25 ? 1 : 0
    chick(b, R(it.x), R(it.y), w.hero.dir || 1, up)
  },
}

export const nest = [
  at(261, 63, eggs),
  at(260, 63, { kind: chickKind, id: 'chick', w: 10, h: 10, dx: 8 }),
]
