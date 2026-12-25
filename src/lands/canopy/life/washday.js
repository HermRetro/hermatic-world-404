import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { looks } from '../../kit/parts/folk/index.js'
import { person } from '../../kit/parts/folk/person.js'
import { girlThen } from '../../kit/parts/finds/girl.js'
import { tones } from '../../kit/paint/oldpage.js'
import { described } from '../../words.js'

// Wash day, on the old page: everybody is in the street, and every door still has its ladder.
const [dark, dim, pale, light] = tones
const R = Math.round
const S = Math.sin
const someone = (col, floor, options) =>
  at(col, floor - 1, person({ era: 'then', ...options, id: 'then-' + options.id }))

const people = [
  // Mr. Pell. It is not known what he looks like awake.
  someone(180, 36, { id: 'pell', look: 'potted', act: 'doze', face: -1 }),
  someone(147, 36, { id: 'cloth', look: 'widow', job: 'sews', face: 1 }),
  // What has come out of the oven is not for the goat, and everybody wants to hear that from the baker.
  someone(106, 36, { id: 'queue-1', look: 'lady', works: false, face: -1 }),
  someone(107, 36, { id: 'queue-2', look: 'kite', works: false, face: -1, dx: 8 }),
  someone(109, 36, { id: 'queue-3', look: 'sailor', works: false, face: -1 }),
  someone(110, 36, { id: 'queue-4', look: 'pigtails', works: false, face: -1, dx: 10 }),
]

// Two with a wardrobe on a ladder. They get one rung up, hold a talk, and get one rung down.
const climb = 6
const rung = 12
const pushers = {
  layer: 1,
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    const u = w.reduced ? 0.3 : (t % climb) / climb
    const up = u < 0.12 ? u / 0.12 : u < 0.7 ? 1 : u < 0.78 ? 1 - (u - 0.7) / 0.08 : 0
    const strains = !w.reduced && up === 1 ? R(S(t * 22) * 0.6) : 0
    const [x, y] = [R(it.x), R(it.y) - R(up * rung)]
    looks.visitor.show(b.ctx, x + 6, y - 78, { act: 'idle', n: 0, gaze: 0 }, -1)
    wardrobe(b, x + 1 + strains, y - 40)
    looks.gentleman.show(b.ctx, x + 2, y, { act: 'idle', n: 0, gaze: 0 }, 1)
    // His hands are under it.
    for (const v of [-10, 8]) b.d(light, x + v, y - 41, 4, 3)
  },
}
function wardrobe({ d }, x, y) {
  d(dark, x - 15, y - 46, 30, 47)
  d(pale, x - 14, y - 45, 28, 44)
  d(light, x - 14, y - 45, 28, 2)
  d(dim, x + 11, y - 43, 3, 42)
  d(dark, x - 1, y - 40, 1, 36)
  for (const u of [-11, 3]) {
    d(dim, x + u, y - 38, 7, 14)
    d(dim, x + u, y - 20, 7, 13)
  }
  d(dark, x - 4, y - 24, 2, 3)
  d(dark, x + 2, y - 24, 2, 3)
  // One sleeve looks out.
  d(light, x - 18, y - 12, 5, 3)
  d(dark, x - 18, y - 9, 4, 1)
}
const wardrobes = at(156, 34, { kind: pushers, id: 'wardrobe', era: 'then', free: true, w: 34, h: 120 })

// Over the edge of the last sill swing two feet. She has a rope over her shoulder, and nobody asks.
const girl = at(
  39,
  28,
  girlThen({ id: 'girl:canopy', does: 'wait', sits: true, face: 1, dx: -4, says: described.girlAgain }),
)
const rope = at(39, 28, {
  era: 'then',
  free: true,
  w: 20,
  h: 26,
  dx: -4,
  kind: {
    layer: 2,
    paint(it, b, w, t) {
      if (!w.meets(it)) return
      const [x, y] = [R(it.x), R(it.y)]
      for (let n = 0; n < 3; n++) {
        b.line(dark, x - 7 + n, y - 13 + n, x + 1 + n, y - 3 + n, 3)
        b.line(n % 2 ? pale : light, x - 7 + n, y - 13 + n, x + 1 + n, y - 3 + n, 1)
      }
      // The first of the red rags, still tied to nothing.
      const flap = w.reduced ? 0 : R(S(t * 3))
      b.d(ink, x + 10, y - 2, 5, 7)
      b.d(dim, x + 11, y - 1, 3, 5 + flap)
    },
  },
})

export const washDay = [people, wardrobes, girl, rope].flat(2)
