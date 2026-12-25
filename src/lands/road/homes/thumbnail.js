import { emit } from '../../../lighting/lights.js'
import { hub, sails, turned } from '../../../trails/scenery/lake-life.js'
import { draft } from '../../kit/parts/currents/draft.js'
import { ink, cream } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { afterwards, birds, ground, landmark, plank, prop } from './landmark.js'

// The mill. Its middle is gone, and four posts hold up the roof with the sails, which go round and grind nothing. With
// its shaft whole again they pull: it is warm inside, flour comes out of the hatch, and a wind goes up beside it on
// which an open umbrella rises as far as the great bell.
const R = Math.round
const foot = ground(1928)
const [left, right, top] = [1888, 1968, 137]
/** Where its warm wind goes up. */
export const warm = 1852

const mill = landmark('thumbnail', {
  mend: (it, w) => w.noise('gears', it.x, foot - 60, { size: 1.6 }),
  x: 1928,
  y: foot,
  w: 170,
  h: 180,
  step(it, w) {
    if (it.at === null || w.ticks % 180) return
    w.noise('creak', it.x, foot - 20, { size: 1.5, volume: 0.43 })
    if (!w.reduced)
      w.puff({
        x: 1903,
        y: foot - 38,
        count: 5,
        wide: 5,
        vx: -14,
        vy: -6,
        spread: 12,
        life: 1.8,
        colors: [cream, '#d9c3b0'],
      })
  },
  broken: {
    paint(it, b, w, t) {
      for (const [x, lean] of [
        [left + 9, 5],
        [left + 28, 2],
        [right - 30, -2],
        [right - 11, -5],
      ])
        prop(b, x, top + 3, ground(x), lean)
      plank(b, left + 5, top - 4, right - left - 10)
      // What is left of the shaft hangs down out of the roof and turns.
      const turn = w.reduced ? 0 : Math.floor(t * 3) % 4
      b.d(ink, 1924, top + 4, 8, 15)
      b.d('#a45658', 1925, top + 4, 6, 14)
      b.d('#ed965b', 1925 + turn, top + 4, 2, 14)
      sails(b, hub.x, hub.y, turned(w, t))
    },
  },
  whole: {
    paint(it, b, w, t, age) {
      // The hatch the sacks go out by, with the light of the stones in it.
      const [x, y] = [1903, foot - 48]
      b.d(ink, x - 1, y - 1, 13, 15)
      b.d('#ed965b', x, y, 11, 13)
      b.d('#ffe2a0', x + 2, y + 2, 7, 9)
      const shaft = w.reduced ? 1 : Math.floor(t * 4) % 6
      b.d('#7a3f42', x + 5, y, 2, 13)
      b.d('#7a3f42', x + 1 + shaft, y + 7, 4, 2)
      emit(b.ctx, x + 5, y + 6, 46, undefined, 0.8)
      if (!w.reduced)
        for (let n = 0; n < 5; n++) {
          const p = (t * 0.16 + n / 5) % 1
          b.d(p > 0.7 ? '#b9a3a8' : cream, x - 3 - 26 * p, y + 9 + 34 * p * p + R(2 * speck(n, 3)), 2, 1)
        }
      sails(b, hub.x, hub.y, turned(w, t))
      if (age < 3) emit(b.ctx, 1928, 177, 130 * (1 - age / 3))
    },
  },
})

export const thumbnail = [
  mill,
  birds('thumbnail', 1928, 190),
  afterwards('thumbnail', [
    draft({ id: 'warm-wind', w: 3, h: 34, power: 170, style: 'wood', x: warm, y: ground(warm) }),
  ]),
]
