import { ink, violet } from '../../../art/brush.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { at, night } from './watch.js'

// 8. At night two eyes sit in the grass beside the cabin. Whoever comes after them quietly is led along the road, a
// little ahead and always just in sight, to where the gold stone sleeps that night. Whoever runs at them loses them.
const home = -70
const ahead = 46
const near = 24
const far = 200
const R = Math.round

const sits = pose(
  [
    '..KK...KK..',
    '..KVK.KVK..',
    '..KVVVVVK..',
    '..KPVVVPK..',
    '..KVPPPVK..',
    '...KVVVK...',
    '..KVVVVVK..',
    '.KVVVVVVK..',
    '.KVVVVVVK..',
    '.KVPVVPVK..',
    '..KKKKKK...',
  ],
  { foot: 5 },
)
const goes = [
  [
    '............K..K',
    '...........KVKKV',
    'KK..KKKKKKKKVVVV',
    '.KKKVVVVVVVVVPVP',
    '..KVVVVVVVVVVVVV',
    '..KVVVVVVVVVKKKK',
    '..KVKKVKKVKKVK..',
    '..KK.KK.KK..KK..',
  ],
  [
    '............K..K',
    '...........KVKKV',
    'K...KKKKKKKKVVVV',
    'KKKKVVVVVVVVVPVP',
    '..KVVVVVVVVVVVVV',
    '..KVVVVVVVVVKKKK',
    '...KVKVK.KVKVK..',
    '....KKK...KKK...',
  ],
].map((rows) => pose(rows, { foot: 8 }))

const goalOf = (it) => it.land.things.find((one) => one.art === 'gold' && one.mode !== 'home')

const leads = {
  always: true,
  layer: 2,
  start: (it) =>
    Object.assign(it, { x: home, way: 1, walked: 0, hides: 0, tonight: -1, pace: 0, led: 0 }),
  step(it, w, dt) {
    const h = w.hero
    it.pace = 0
    const goal = goalOf(it)
    it.there = night(w) && !!goal && it.tonight !== w.sky.day() && w.time > it.hides
    if (!it.there) return
    const gap = Math.abs(h.x - it.x)
    if (Math.abs(h.y - at(h.x)) > 30 || h.ride) return
    const to = Math.sign(goal.x - it.x) || 1
    // Behind it, not beside it.
    if (gap < near && Math.abs(h.vx) > 60 && (it.x - h.x) * h.vx > 0) {
      w.noise('cat', it.x, it.y - 6)
      w.noise('rustle', it.x, it.y)
      Object.assign(it, { hides: w.time + 12, x: home, led: 0 })
      return
    }
    if (Math.abs(goal.x - it.x) < 34) {
      if (it.led < 60 || gap > 90) return
      it.tonight = w.sky.day()
      w.noise('purr', it.x, it.y - 6)
      done(w, it, { y: it.y - 6 })
      w.found.add('road/cat')
      return
    }
    if (gap > far) return
    // It waits until she is nearly there, and keeps that distance from then on.
    if (gap > ahead + 30 && (h.x - it.x) * to < 0) return
    it.pace = Math.max(70, Math.min(205, Math.abs(h.vx) + 24))
    if (gap > ahead + 14 && (h.x - it.x) * to < 0) it.pace = 0
    it.x += to * it.pace * dt
    it.way = to
    it.led += it.pace * dt
    it.walked += it.pace * dt
    it.y = at(it.x)
  },
  atop(it, b, w, t) {
    if (!it.there) return
    const [x, y] = [R(it.x), at(it.x) + 1]
    if (it.pace) goes[w.reduced ? 0 : Math.floor(it.walked / 9) % 2](b, x, y, it.way)
    else sits(b, x, y, Math.sign(w.hero.x - x) || 1)
    // The eyes are all that can be seen of it from any distance.
    const shut = !w.reduced && t % 4.1 < 0.14
    const [u, v] = it.pace ? [x + it.way * 6, y - 5] : [x - 1, y - 8]
    for (const side of [0, 1]) b.d(shut ? violet : '#ffe58a', u - 2 + side * 4, v, 2, shut ? 1 : 2)
    b.d(ink, u + 1, v, 1, 1)
  },
}
export const catFinds = [
  { kind: leads, id: 'cat-leads', x: home, y: at(home), w: 16, h: 12, free: true },
]
