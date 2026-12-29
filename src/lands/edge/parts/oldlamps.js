import { emit } from '../../../lighting/lights.js'
import { soundings } from '../look/shoal.js'
import { still } from '../../kit/paint/decor.js'

// The lamps of the old road, one every eight squares, twice as close on the far side. Five of them burn brighter than the rest: under those
// five something is left of them.
const R = Math.round
const ink = '#2b2b48'

const lamp = (warm) =>
  still(20, 66, ({ d }) => {
    d(ink, 5, 60, 10, 6)
    d('#7c7290', 6, 61, 8, 4)
    d('#a998ab', 6, 61, 8, 1)
    d(ink, 8, 16, 4, 45)
    d('#7c7290', 9, 16, 2, 45)
    d('#cfbcc2', 9, 16, 1, 45)
    d(ink, 6, 30, 8, 3)
    d(ink, 4, 2, 12, 16)
    d(warm ? '#ffcc87' : '#cfbcc2', 5, 4, 10, 12)
    d(warm ? '#fff3bb' : '#ead9d3', 6, 5, 7, 9)
    d(ink, 3, 1, 14, 3)
    d('#a998ab', 4, 1, 12, 1)
    d(ink, 8, 0, 4, 2)
  })
const [warm, cold] = [lamp(true), lamp(false)]

const kind = {
  layer: -2,
  step(it, w) {
    const col = (w.hero.x - it.land.left - 8) / 16
    const under = it.bright.find((one) => Math.abs(col - one) < 0.6)
    if (under && it.last !== under && w.hero.old && Math.abs(w.hero.y - it.y) < 5 &&
        w.time - (it.land.state.sounded ?? -90) > 10) {
      soundings(it, w)
    }
    it.last = under
  },
  paint(it, b, w, t) {
    const y = R(it.y)
    for (let col = it.from; col <= it.to; col += 4) {
      const x = it.land.left + col * 16 + 8
      const bright = it.bright.includes(col)
      if (!bright && (col - it.from) % 8) continue
      ;(bright ? warm : cold)(b.ctx, x, y)
      if (!bright) {
        emit(b.ctx, x, y - 55, 40, 0xffe2b0, 0.35)
        continue
      }
      const breathes = w.reduced ? 0 : 5 * Math.sin(t * 0.7)
      emit(b.ctx, x, y - 55, 78 + breathes, 0xffcc87, 1)
      // Its light falls straight down, through the road, as if there were no road.
      b.d('#fff3bb', x - 5, y, 10, 2)
      for (let v = 3; v < 40; v += 3) b.d('#fff3bb', x - 1 + ((v * 5) % 3), y + 18 + v, 1, 2)
    }
  },
}

/** Lamps on the old page from one column to another, those of `bright` warm and strong. */
export const oldLamps = ({ from, to, ...more }) => ({
  kind,
  id: 'old-lamps',
  era: 'then',
  from,
  to,
  w: (to - from + 2) * 16,
  h: 70,
  ...more,
})
