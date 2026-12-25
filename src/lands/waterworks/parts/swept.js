import { ink } from '../../../art/brush.js'
import { ride } from '../../kit/parts/rides/ride.js'
import * as art from '../../kit/parts/rides/art.js'
import { facing } from '../../kit/parts/rides/rails.js'
import { blame } from '../waters.js'
import { houseOf, work } from './house.js'

// Behind the strainer, once it stands open, one stroke of the Pump takes her along with everything else that
// floats: up through the pipes, over the roof of the works and down the flume into the pool.
const R = Math.round
const foam = ['#a5f3ee', '#5fb7c6', '#d8f4ff']

export const swept = ride({
  w: 44,
  h: 48,
  oneway: true,
  rooted: true,
  hidden: true,
  clings: true,
  word: 'Climb in',
  stance: 'swim',
  seat: { y: 2 },
  brisk: 1.5,
  pull: 0.2,
  bore: null,
  run: 'water',
  stride: 90,
  stuck: (it) => !!houseOf(it.land).busy || !!it.land.state.crossing || !!blame(it.land.kept, 'pump'),
  depart(it, w) {
    work(w, it.land, 'pump')
    w.call('pump', it.x, it.y - 20, it)
  },
  arrive(it, w, h) {
    if (!h) return
    w.call('splash', it.x, it.y, it)
    w.puff({ x: it.x, y: it.y - 12, count: 40, wide: 24, spread: 120, vy: -150, gravity: 420, size: 2, colors: foam }) // prettier-ignore
  },
  aboard(it, w) {
    if (w.ticks % 4) return
    w.puff({
      x: it.x - it.tx * 14,
      y: it.y - 12 - it.ty * 14,
      count: 2,
      spread: 60,
      life: 0.5,
      colors: foam,
    })
  },
  near(it, b) {
    if (!it.trip?.hidden) return
    // She and a duck, in one gulp of water.
    const [x, y] = [R(it.x), R(it.y) - 14]
    for (const [u, v, r] of [[-12, 3, 9], [11, 2, 10], [0, 7, 12], [0, -3, 12]]) b.disk(ink, x + u, y + v, r + 1) // prettier-ignore
    for (const [u, v, r] of [[-12, 3, 9], [11, 2, 10], [0, 7, 12], [0, -3, 12]]) b.disk('#2f7f97', x + u, y + v, r) // prettier-ignore
    art.face(b, x, y, facing(it))
    for (const [u, v] of [[-17, -2], [14, -7], [4, 12], [-6, 14], [18, 5]]) b.d('#a5f3ee', x + u, y + v, 4, 2) // prettier-ignore
  },
  post(b, end, it, w) {
    if (end.which) return
    if (!w.meets(it)) return
    // The bars have swung aside, and behind them is nothing but the way up.
    const [x, y] = [R(end.x), R(end.y)]
    b.d(ink, x - 23, y - 65, 46, 65)
    b.d('#0a1a26', x - 22, y - 64, 44, 64)
    b.d('#0e2c4a', x - 22, y - 30, 44, 30)
    for (let n = 0; n < 7; n++) {
      const u = w.reduced ? n / 7 : (w.time * 0.3 + n * 0.29) % 1
      b.d(foam[n % 3], x - 18 + ((n * 13) % 37), y - 2 - R(u * 60), 2, 2 + (n % 2))
    }
    b.d('#5fb7c6', x - 22, y - 30, 44, 1)
    for (let n = 0; n < 3; n++) {
      b.d(ink, x + 13 + n * 3, y - 64, 3, 64)
      b.d('#587689', x + 14 + n * 3, y - 64, 1, 64)
    }
    b.d('#ffcc87', x - 23, y - 65, 46, 1)
  },
})
