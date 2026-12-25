import { emit } from '../../../lighting/lights.js'
import { hull, poses } from '../../kit/behind/marks.js'
import { wet } from './line.js'

// Whatever hangs in the library as a lamp hangs in the sea as well, at the same spot, and has never been told
// that it is one. It shines for itself, opens and shuts, and stays where its cord would let it.
const R = Math.round
const [half, high] = [15, 16]
const skins = {
  warm: { back: '#7d4a63', face: '#c57a86', light: '#ffc4a8', heart: '#fff3bb', shine: 0xffb08a },
  cool: { back: '#24506a', face: '#4a94a4', light: '#b7e3d0', heart: '#e8fff0', shine: 0x67e6cf },
}

// Four times the same bell: wide, a little drawn in, narrow, and opening again.
const shut = [1, 0.86, 0.72, 0.88]
const bell = (skin) =>
  poses(
    2 * half + 6,
    high + 8,
    (b, n) => {
      const { d, disk } = b
      const wide = half * shut[n]
      const tall = high * (1.25 - shut[n] * 0.3)
      const dome = (grow) => {
        const points = []
        for (let i = 0; i <= 12; i++) {
          const a = Math.PI + (i * Math.PI) / 12
          points.push([(wide + grow) * Math.cos(a), (tall + grow) * Math.sin(a)])
        }
        return points
      }
      hull(b, '#14203f', dome(1.4))
      hull(b, skin.back, dome(0))
      for (let v = 0; v < tall - 3; v++) {
        const w = wide * Math.sqrt(1 - (v / tall) ** 2) - 4
        if (w > 0) d(v > tall * 0.7 ? skin.light : skin.face, -w, -v - 1, w * 1.5, 1)
      }
      disk(skin.heart, 0, -tall * 0.42, 4, 3)
      // Its hem is as good as a fringe.
      for (let u = -wide + 1; u < wide; u += 3) d(skin.light, u, 0, 2, 2)
    },
    high + 5,
  )
const bells = { warm: bell(skins.warm), cool: bell(skins.cool) }

function place(it, w, t) {
  if (w.reduced) return { x: it.x, y: it.y, n: 0 }
  // One push, then it sinks for a while: the push is short and the sinking long.
  const part = (t * 0.32 + it.phase) % 1
  const up = part < 0.25 ? part / 0.25 : 1 - (part - 0.25) / 0.75
  return {
    x: it.x + 11 * Math.sin(t * 0.17 + it.phase * 9),
    y: it.y + 6 - 12 * up,
    n: part < 0.08 ? 1 : part < 0.2 ? 2 : part < 0.32 ? 3 : 0,
  }
}

const kind = {
  start(it) {
    it.phase = (it.col * 0.37) % 1
  },
  paint(it, { ctx }, w, t) {
    const { x, y } = place(it, w, t)
    emit(ctx, R(x), R(y) - 6, it.skin === 'warm' ? 78 : 64, skins[it.skin].shine, 0.62)
  },
  over(it, { ctx, d }, w, t) {
    const at = place(it, w, t)
    const [x, y] = [R(at.x), R(at.y)]
    const skin = skins[it.skin]
    for (let n = 0; n < 5; n++) {
      const u = (n - 2) * 5
      const long = 17 + ((n * 5 + it.col) % 4) * 5
      for (let v = 0; v < long; v += 3) {
        const sway = w.reduced ? 0 : (v / 9) * Math.sin(t * 1.3 - v * 0.13 + n + it.phase * 7)
        d(n % 2 ? skin.light : skin.face, x + u * (1 - v * 0.008) + sway, y + v, n % 2 ? 1 : 2, 3)
      }
    }
    bells[it.skin](ctx, x, y, at.n)
  },
}

/** One jellyfish, for the lamp that hangs on a cord of `cord` pixels in the square it is put on. */
export const jelly = ({ cord, dx = 0, skin = 'cool' }) => ({
  kind,
  skin,
  w: 60,
  h: 64,
  dx,
  dy: cord - 16,
  free: true,
  page: wet,
})
