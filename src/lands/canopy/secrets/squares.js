import { cream, ink } from '../../../art/brush.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'

// Two loose squares of the Street and the nests, three holes, and what has been put right by whoever filled them.
const R = Math.round
const home = (art) => (w) => w.found.has('home:' + art)

/** The jay has got something that shines more, or has had it, and does not look after this one any more. */
function given(w, it) {
  const { state, things } = it.land
  state.swapped ||= !!things.find((one) => one.name === 'jay')?.has
  return state.swapped
}

// Until then it lies where the jay has put it, and the jay sees to that.
const held = (w, it) => [it.homeX, it.homeY]

// A knothole with a shutter now, and somebody behind it who drinks milk. How many bottles there are nobody can say
// who was not here yesterday.
const bottle = ({ d }, x, y) => {
  d(ink, x - 3, y - 9, 6, 9)
  d(ink, x - 2, y - 13, 4, 5)
  d('#a5d8d8', x - 2, y - 8, 4, 7)
  d(cream, x - 2, y - 8, 1, 6)
  d('#a5d8d8', x - 1, y - 12, 2, 4)
}
const shutter = toy({
  id: 'shutter',
  w: 26,
  h: 46,
  layer: 1,
  reach: 16,
  when: home('canopy-1'),
  word: prompts.knock,
  lasts: 1.9,
  does: (it, w) => void w.noise('knock', it.x, it.y - 40),
  paint(b, x, y, u, it) {
    const top = y - 48
    const open = u > 0.18 && u < 0.86
    // The sill it all stands on.
    b.d(ink, x - 15, y - 31, 44, 5)
    b.d('#d48a59', x - 14, y - 30, 42, 2)
    b.d('#6d3945', x - 12, y - 26, 3, 5)
    b.d('#6d3945', x + 22, y - 26, 3, 5)
    const many = 1 + (it.visits % 4)
    for (let n = 0; n < many; n++) bottle(b, x + 13 + n * 5, y - 31)
    if (open) {
      b.d(ink, x - 9, top, 18, 17)
      b.d('#ffbe74', x - 8, top + 1, 16, 15)
      // Two eyes, and a glass that is not empty yet.
      const looks = u > 0.5 ? 1 : 0
      for (const v of [-4, 1])
        (b.d(ink, x + v + looks, top + 6, 3, 4), b.d(cream, x + v + looks, top + 6))
      b.d(cream, x - 3, top + 12, 6, 2)
      b.d(ink, x - 20, top, 10, 18)
      b.d('#4d7a56', x - 19, top + 1, 8, 16)
    } else {
      b.d(ink, x - 9, top, 18, 18)
      b.d('#4d7a56', x - 8, top + 1, 16, 16)
      for (let v = 3; v < 16; v += 3) b.d('#2c4a45', x - 6, top + v, 12, 1)
      b.d('#8fae62', x - 8, top + 1, 16, 1)
      b.d('#ffcc87', x + 4, top + 8, 2, 2)
    }
  },
  lives: (it, w) => void (it.visits ??= w.visits(it.land.id)),
})

// The leaf in the window before the chair. It is as sharp as she has often been here since.
const outline = [
  '......##........',
  '.....#oo#.......',
  '....#oool#......',
  '...#ooollo#.....',
  '..#ooolloor#....',
  '..#oollooor#....',
  '.#ooloooorr#....',
  '.#olooooorr#....',
  '.#looooorrr#....',
  '.#loooorrr#.....',
  '..#ooorrr#......',
  '...#orrr#.......',
  '....###s........',
  '.......s#.......',
  '........s.......',
  '................',
]
const paints = { '#': '#8a2f3c', o: '#e17c50', l: '#ffcc87', r: '#a45658', s: '#6d3945', '.': '#f3b98a' }
const leaf = {
  layer: 0,
  start(it, w) {
    const { kept } = it.land
    if (w.meets(it)) kept.leaf ||= Math.max(1, w.visits(it.land.id))
  },
  paint(it, { d }, w) {
    if (!w.meets(it)) return
    const seen = w.visits(it.land.id) - (it.land.kept.leaf || w.visits(it.land.id))
    const block = [8, 4, 2, 1][Math.min(3, Math.max(0, seen))]
    const [x, y] = [R(it.x) - 8, R(it.y) - 16]
    for (let v = 0; v < 16; v += block)
      for (let u = 0; u < 16; u += block)
        d(paints[outline[Math.min(15, v + (block >> 1))][Math.min(15, u + (block >> 1))]], x + u, y + v, block, block) // prettier-ignore
    for (const [u, v, wide, tall] of [[-1, -1, 18, 1], [-1, 16, 18, 1], [-1, 0, 1, 16], [16, 0, 1, 16]]) d('#6d3945', x + u, y + v, wide, tall) // prettier-ignore
  },
}

export const squares = [
  at(153, 35, square({ art: 'canopy-1', roam: 64 })),
  at(134, 21, hole({ art: 'canopy-1', view: 'dusk' })),
  at(134, 23, shutter),
  at(128, 35, hole({ art: 'canopy-2', view: 'dusk', dy: -16 })),
  at(40, 14, square({ art: 'canopy-3', tame: true, trust: given, place: held })),
  at(15, 51, hole({ art: 'thumbnail-2', view: 'dusk' })),
  at(15, 51, { kind: leaf, id: 'leaf', free: true, w: 16, h: 16, when: home('thumbnail-2') }),
].flat()
