import { done } from '../../kit/parts/finds/done.js'
import { load } from '../../kit/parts/loads/load.js'
import { emit } from '../../../lighting/lights.js'
import { boards } from '../../kit/parts/rides/art.js'
import { ink, cream, peach } from '../../../art/brush.js'
import { prompts } from '../../words.js'

// The crabs' cupboard. They stand in a queue by the size of their houses and wait for somebody to bring a larger one,
// for then everybody can move up.
const R = Math.round
const floor = 516
const sizes = [9, 8, 6, 5, 4]
/** @type {[string, string][]} */
const tones = [
  ['#a45658', '#d97a63'],
  ['#605878', '#a9a2c0'],
  ['#4d7a5e', '#84ad75'],
  ['#a07a4a', '#ffcc87'],
  ['#6b4a7c', '#9a6fa0'],
]
/** Where each of them stands, the largest first, and before it the place for a new house. */
const places = [14, 32, 47, 59, 69].map((u) => 1392 + u)
const vacant = 1400

function jar({ d }, x, y) {
  d(ink, x - 7, y - 15, 14, 15)
  d('#65818b', x - 6, y - 13, 12, 12)
  d('#a5d8d8', x - 5, y - 12, 2, 9)
  d('#dff7ee', x - 5, y - 12, 1, 5)
  d('#84a9b0', x + 3, y - 11, 1, 8)
  d(peach, x - 5, y - 15, 10, 1)
}

function shell(b, x, y, r, [dark, light]) {
  b.disk(ink, x, y - r, r + 1)
  b.disk(dark, x, y - r, r)
  b.disk(light, x - 1, y - r - 1, R(r * 0.6))
  b.disk(dark, x, y - r, R(r * 0.35))
  b.d(cream, x - R(r * 0.5), y - R(r * 1.6), 2, 1)
}

/** Eyes and claws, looking out to the left from under a house `r` high. */
function lodger(b, x, y, r, out) {
  const u = x - r + 2 - R(3 * out)
  b.d(ink, u - 3, y - 5, 7, 5)
  b.d('#e17c50', u - 2, y - 4, 6, 3)
  b.d(ink, u - 3, y - 8 - R(out), 5, 4)
  b.d(cream, u - 2, y - 8 - R(out), 1, 2)
  b.d(cream, u, y - 8 - R(out), 1, 2)
  b.d('#ffb27e', u - 4, y - 3, 3, 2)
}

const queue = {
  touchedBy:{bobbin:true,key:true},
  layer: 1,
  sign: { x: 0, y: -24 },
  start(it, w) {
    it.moved = w.kept(it) ? -9 : null
    it.hid = -9
  },
  prompt: () => prompts.knock,
  use(it, w) {
    it.hid = w.time
    w.noise('knock', it.x, it.y)
    return 'operate'
  },
  step(it, w) {
    if (it.moved !== null) return
    const house = w.awake.find((one) => one.name === 'emptyjar')
    if (!house || w.carried === house || Math.abs(house.x - vacant) > 18 || Math.abs(house.y - it.y) > 6)
      return
    it.moved = w.time
    w.noise('settle', it.x, it.y)
    done(w, it)
    w.remove(house)
  },
  paint(it, b, w, t) {
    boards(b, 1396, floor - 46, 72, 3)
    for (const [n, u] of [8, 26, 44, 60].entries())
      shell(b, 1396 + u, floor - 46, 5 - (n % 3), tones[(n + 2) % 5])
    emit(b.ctx, 1432, floor - 40, 60, '#8fe7ff', 0.5)
    const since = it.moved === null ? 0 : w.time - it.moved
    // They go one after the other, each into the house before it.
    const gone = it.moved === null ? 0 : w.reduced ? 5 : Math.min(5, since * 1.6)
    const inside = w.time - it.hid < 1.6
    if (it.moved !== null) jar(b, vacant, it.y)
    else if(inside || w.carried?.name === 'emptyjar') {
      for(const side of [-1,1]) b.d(cream,vacant+side*7,it.y-14,1,14)
      b.d('#a5d8d8',vacant-6,it.y-1,12,1)
    }
    for (const [n, x] of places.entries()) {
      const step = Math.max(0, Math.min(1, gone - n))
      const to = n ? places[n - 1] : vacant
      const peek = inside ? 0 : 0.5 + (w.reduced ? 0 : 0.5 * Math.sin(t * 1.3 + n * 1.9))
      const u = x + (to - x) * step
      if (step > 0 && step < 1) lodger(b, u, it.y - R(Math.sin(step * Math.PI) * 4), 4, 1)
      shell(b, x, it.y, sizes[n], tones[n])
      if (!step) lodger(b, x, it.y, sizes[n], inside ? 0 : peek)
      if (step === 1) lodger(b, to, it.y, n ? sizes[n - 1] : 8, peek)
    }
  },
}

export const crabs = [
  { kind: queue, id: 'crabs', x: 1436, y: floor, w: 60, h: 22 },
  load({
    name: 'jar',
    id: 'emptyjar',
    x: 1464,
    y: floor - 1,
    w: 14,
    h: 15,
    weight: 0.5,
    // One of them lives in it by now.
    start(it, w) {
      it.gone = w.found.has('road/crabs')
    },
    paint: (b) => jar(b, 7, 15),
  }),
]
