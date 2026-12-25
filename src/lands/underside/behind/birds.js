import { speck } from '../../kit/paint/raster.js'
import { poses, smooth, stamp } from '../../kit/behind/marks.js'
import { behindOf, groundAt, sound } from '../../kit/behind/stage.js'

// A flock that lives on the line of the far railway. They come up out of the evening like any birds, and in the last
// moment every one of them turns over and sits down hanging. All of them look at her.
const R = Math.round
const S = Math.sin
const C = Math.cos
const inks = { K: '#0d1430', r: '#b98a86' }
const shapes = [
  ['..KK..', '.KKKr.', '.KKK..', 'KKKK..', 'KKKK..', 'KKK...', 'KK....', 'K.....'],
  ['KK...KK', '.KKKKK.', '..KKKr.', '...K...'],
  ['..KKK..', '.KKKKr.', 'KK.K.KK', 'K.....K'],
]
const show = poses(12, 12, (b, n) => stamp(b, shapes[n], inks, -3, -shapes[n].length), 11)
const loud = new Set(['thud', 'crack', 'roar', 'pop', 'bell', 'clank', 'splash'])
/** So long they stay when nothing frightens them, and the last seconds of their way home. */
const [stays, folds] = [46, 0.5]

export const birds = ({ many = 11, wide = 170, ...more }) => ({
  act: {
    name: 'birds',
    start(it, w) {
      it.fled = w.time - 99
      it.since = 99
      it.dir = 1
    },
    hold(it, w) {
      it.dir = behindOf(it, w, w.hero).x < it.x ? -1 : 1
    },
    hear(it, name, w) {
      if (loud.has(name) && !w.reduced) up(it, w)
    },
    step(it, w) {
      it.dir = behindOf(it, w, w.hero).x < it.x ? -1 : 1
      it.since = w.time - it.fled
      if (it.since > stays && w.quiet < 0.5) up(it, w)
    },
    paint(it, { ctx }, s) {
      const rail = R(groundAt(it, it.x))
      const hang = (x, y, n, left) => {
        ctx.save()
        ctx.translate(0, 2 * R(y))
        ctx.scale(1, -1)
        show(ctx, x, y, n, left)
        ctx.restore()
      }
      for (let n = 0; n < many; n++) {
        // In twos and threes, as it is with birds.
        const x = it.x + ((n + 0.3 + 0.9 * speck(n, 3, 8)) / many - 0.5) * wide
        const back = 9 + 9 * speck(n, 5, 8)
        const left = back - it.since
        if (left < 0 || s.w.reduced) {
          const nod = s.t && (s.t * 0.4 + speck(n, 7, 8) * 9) % 9 < 0.15 ? 1 : 0
          hang(x, rail + 1 + nod, 0, speck(n, 9, 8) > 0.86 ? it.dir > 0 : it.dir < 0)
          continue
        }
        const p = it.since / back
        // They let go and fall a little before they fly, and come back from below.
        const away = smooth(Math.min(1, it.since / 1.6)) * smooth(Math.min(1, left / 3))
        const a = p * 8 + n * 0.35
        const fx = x + away * (130 * C(a * 0.9) + 26 * S(n * 2.1))
        const fy = rail + 8 + away * (92 + 34 * S(a * 1.3) + 9 * S(n * 1.7))
        const beat = R(it.since * 9 + n * 0.7) % 2 ? 1 : 2
        if (left < folds) hang(fx, fy, beat, C(a) < 0)
        else show(ctx, fx, fy, beat, S(a * 0.9) > 0)
      }
    },
  },
  ...more,
})

function up(it, w) {
  if (w.time - it.fled < 20) return
  it.fled = w.time
  sound(it, w, 'behind:wings', { volume: 0.7 })
}
