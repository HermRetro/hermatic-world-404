import { ink } from '../../../art/brush.js'
import { halo, once } from '../../kit/behind/marks.js'
import { groundAt, sound } from '../../kit/behind/stage.js'
import { houseOf } from '../parts/house.js'

// Far away in the works another pump is running. Whenever a mark has moved here, it turns too, two seconds later;
// and when it should be over, once more.
const R = Math.round
const c = { shade: '#0f2539', body: '#122c42', rim: '#3a7486' }
const [late, stroke, after] = [2, 1.5, 6.5]

const house = once(112, 96, ({ d, disk }, w, h) => {
  // Its barrel, a boiler with a lit door, and the pillar the beam nods on.
  d(c.shade, 8, h - 66, 24, 66)
  d(c.body, 10, h - 66, 16, 66)
  d(c.rim, 10, h - 66, 1, 66)
  for (const v of [62, 40, 16]) {
    d(c.shade, 5, h - v, 30, 6)
    d(c.rim, 5, h - v, 30, 1)
  }
  d(c.shade, 52, h - 70, 9, 70)
  d(c.rim, 52, h - 70, 1, 70)
  d(c.shade, 46, h - 6, 60, 6)
  d(c.rim, 46, h - 6, 60, 1)
  disk(c.shade, 90, h - 26, 17, 21)
  disk(c.body, 88, h - 27, 14, 18)
  d(c.shade, 84, h - 96, 9, 54)
  d(c.rim, 84, h - 96, 1, 54)
  d('#2a1a28', 83, h - 21, 13, 9)
  d('#c98446', 84, h - 20, 11, 6)
  d('#ffcc87', 86, h - 18, 7, 3)
  d(ink, 89, h - 20, 1, 7)
})

export const engine = (options) => ({
  act: {
    name: 'engine',
    start(it) {
      it.heard = null
      it.beats = []
      it.tilt = 0
    },
    hold(it) {
      it.tilt = 0
    },
    step(it, w) {
      const { busy } = houseOf(it.land)
      if (busy?.flows && busy.flows !== it.heard) {
        it.heard = busy.flows
        const first = busy.flows + late
        const many = busy.control === 'pump' ? 3 : 1
        it.beats = Array.from({ length: many }, (_, n) => first + n * stroke)
        it.beats.push(it.beats.at(-1) + after)
        it.told = 0
      }
      // It says so, very softly, each time.
      if (it.beats[it.told] <= w.time) {
        it.told++
        sound(it, w, 'pump', { volume: 0.35 })
      }
      const now = it.beats.find((from) => w.time >= from && w.time < from + stroke)
      it.tilt = now === undefined ? 0 : Math.sin(((w.time - now) / stroke) * Math.PI * 2)
    },
    paint(it, { ctx, d, line }, s) {
      const [x, y] = [R(it.x), R(groundAt(it, it.x))]
      const image = house()
      const on = R(it.tilt * 9)
      line(c.shade, x - 38, y - 78 + on, x + 34, y - 74 - on, 7)
      line(c.rim, x - 38, y - 78 + on, x + 34, y - 74 - on, 1)
      d(c.shade, x - 37, y - 76 + on, 4, 20 - on)
      ctx.drawImage(image, x - 56, y - image.height)
      halo(ctx, x + 33, y - 16, 16, '#ffb46a')
      s.shine(x + 33, y - 16, 20, 0xffb46a, 0.3 + 0.2 * Math.abs(it.tilt))
    },
  },
  ...options,
})
