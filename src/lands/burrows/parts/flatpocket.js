import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { trifle, hop } from './trifle.js'

const R = Math.round

const drawn = still(48, 44, (b) => {
  // A tuba that has been sat on by a hill.
  const [dark, mid, lit] = ['#a8554c', '#ffcf6d', '#fff3bb']
  b.disk(ink, 24, 30, 21, 13)
  b.disk(dark, 24, 30, 20, 12)
  b.disk(mid, 23, 29, 19, 11)
  b.disk(ink, 24, 30, 12, 6)
  b.disk('#54303f', 24, 30, 11, 5)
  for (const u of [18, 24, 30]) {
    b.d(ink, u - 2, 18, 5, 16)
    b.d(mid, u - 1, 19, 3, 14)
    b.d(lit, u - 1, 19, 1, 14)
    b.d(ink, u - 2, 15, 5, 3)
  }
  b.line(ink, 41, 27, 38, 8, 6)
  b.line(mid, 41, 27, 38, 8, 4)
  b.d(ink, 24, 1, 24, 9)
  b.d(mid, 25, 2, 22, 6)
  b.d(lit, 25, 2, 22, 1)
  b.d(ink, 27, 4, 18, 2)
  b.line(ink, 5, 26, 1, 17, 3)
  b.line(mid, 5, 26, 2, 18, 1)
})

/** The largest thing that ever went into a root and did not come out. It has one note left. */
export const tuba = (more = {}) =>
  trifle({
    word: 'Blow',
    w: 44,
    h: 44,
    reach: 10,
    does(it, w) {
      w.noise('horn', it.x, it.y - 34, { pitch: 0.5 })
      w.puff({ x: it.x + 12, y: it.y - 44, wide: 9, count: 12, vy: -60, spread: 26, life: 1.4, colors: ['#c9b3a8', '#d6b28c', '#f3e0bb'] }) // prettier-ignore
    },
    art: (b, x, y, state) => drawn(b.ctx, x, y - R(2 * hop(state, 0.35))),
    ...more,
  })
