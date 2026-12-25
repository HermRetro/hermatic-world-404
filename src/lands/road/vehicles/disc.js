import * as art from '../../kit/parts/rides/art.js'
import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { depth, foot, lift, top } from './shaft.js'

// A disc of clear crystal that floats between two veins of ore and sings: the higher, the higher.
const R = Math.round
const cool = '#8fe7ff'

const plate = art.sprite(40, 14, (b) => {
  b.d(ink, 4, 1, 32, 12)
  b.d(ink, 1, 3, 38, 7)
  b.d('#5a7fd0', 2, 4, 36, 5)
  b.d('#8b72c0', 5, 9, 30, 3)
  b.d('#a5e9ff', 4, 2, 32, 4)
  b.d('#eafcff', 6, 2, 17, 1)
  b.d('#eafcff', 28, 4, 4, 1)
  for (const [u, v] of [
    [12, 6],
    [21, 7],
    [30, 6],
  ])
    b.d('#c9b8ff', u, v, 4, 1)
})

export const disc = lift({
  soil: 'violet',
  w: 38,
  h: 14,
  bore: { w: 54 },
  bare: true,
  seat: { y: 10 },
  ring: 'glass',
  light: (it) => ({ x: it.x, y: it.y - 6, radius: 60 }),
  step(it, w) {
    if (it.v < 12) return
    const pitch = 4 - depth(it) * 6
    const gain = Math.min(0.5, it.v / 300)
    w.hold('glass', { id: it.id, pitch, gain, x: it.x, y: it.y })
    // Since it has heard the tune in the geode it is two of them.
    if (w.on(it.land, 'second'))
      w.hold('glass', { id: it.id + '/second', pitch: pitch + 2, gain: gain * 0.7, x: it.x, y: it.y })
  },
  track(b, it, from, to) {
    const { x } = it.ends[0]
    const [a, z] = [Math.max(top(it) + 6, top(it) + from - 40), Math.min(foot(it), top(it) + to + 40)]
    for (const side of [-1, 1]) {
      for (let y = R(a); y < z; y++) {
        const wave = R(Math.sin(y * 0.09 + side) * 1.4)
        const u = x + side * 23 + wave
        b.d(ink, u - 2, y, 5)
        b.d('#6a4fa8', u - 1, y, 3)
        b.d(y % 17 < 5 ? '#eafcff' : '#a88be0', u - (side > 0 ? 1 : -1), y)
      }
    }
  },
  live(it, b, w, t) {
    const y = R(it.y) - 5
    for (const side of [-1, 1]) {
      const u = it.x + side * 23
      emit(b.ctx, u, y, 30, cool, 0.8)
      const hum = w.reduced || it.v < 12 ? 0 : R(Math.sin(t * 9 + side) * 1)
      b.d('#eafcff', u - 1, y - 7 + hum, 3, 14)
      b.d(cool, u - 2, y - 3, 5, 6)
    }
  },
  paint(it, b) {
    emit(b.ctx, it.x, it.y - 4, 58, cool, 0.9)
    plate(b.ctx, it.x, it.y + 1)
  },
})
