import { speck } from '../../kit/paint/raster.js'

// A rail full of winding keys, one for every clock there ever was. Whoever walks by sets them swinging, and they
// ring a little.
const R = Math.round
const ink = '#17101c'
const metals = [
  ['#85494a', '#d98a52', '#ffe3a0'],
  ['#605878', '#a9a2c0', '#e4f1ea'],
  ['#5c344a', '#a8624a', '#ed965b'],
]

const kind = {
  layer: -2,
  start(it) {
    it.keys = []
    for (let u = 6; u < it.w - 6; u += 11 + R(5 * speck(u, 1, 95)))
      it.keys.push({
        u: u - it.w / 2,
        long: 13 + R(13 * speck(u, 2, 95)),
        size: 3 + R(2 * speck(u, 3, 95)),
        metal: metals[Math.floor(speck(u, 4, 95) * 3)],
        lean: 0,
        pull: 0,
      })
  },
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.y - it.y) < 80 && Math.abs(h.vx) > 30
    for (const key of it.keys) {
      if (near && Math.abs(it.x + key.u - h.x) < 9 && Math.abs(key.lean) + Math.abs(key.pull) < 1) {
        key.pull = Math.sign(h.vx) * 26
        w.noise('key-tick', it.x + key.u, it.y, { soft: true, range: 160 })
      }
      if (!key.lean && !key.pull) continue
      key.pull += (-60 * key.lean - 1.4 * key.pull) * dt
      key.lean += key.pull * dt
      if (Math.abs(key.lean) < 0.05 && Math.abs(key.pull) < 0.4) key.lean = key.pull = 0
    }
  },
  paint(it, b, w) {
    const top = R(it.y - it.h)
    b.d(ink, it.x - it.w / 2, top, it.w, 7)
    b.d('#8a4d45', it.x - it.w / 2 + 1, top + 1, it.w - 2, 5)
    b.d('#ed965b', it.x - it.w / 2 + 1, top + 1, it.w - 2, 1)
    for (const { u, long, size, metal, lean } of it.keys) {
      const [shade, face, light] = metal
      const [x, y] = [R(it.x + u), top + 5]
      const at = (v) => x + R(((w.reduced ? 0 : lean) * v) / 14)
      for (let v = 0; v < long; v++) b.d(ink, at(v), y + v, 1, 1)
      // The bow, the stem and the bit.
      const foot = at(long)
      b.disk(ink, foot, y + long + size, size + 1)
      b.disk(face, foot, y + long + size, size)
      b.disk(ink, foot, y + long + size, size - 2)
      b.d(light, foot - size + 1, y + long + 1, size, 1)
      const stem = y + long + 2 * size
      b.d(ink, foot - 2, stem, 5, 3 * size + 1)
      b.d(face, foot - 1, stem, 3, 3 * size)
      b.d(light, foot - 1, stem, 1, 3 * size)
      b.d(ink, foot + 1, stem + 2 * size - 1, size + 1, size + 1)
      b.d(shade, foot + 1, stem + 2 * size, size, size - 1)
    }
  },
}

/**
 * `wide` squares of them, the rail at the upper edge of its square.
 * @param {any} [options]
 */
export const keys = ({ wide = 6, ...more } = {}) => ({
  kind,
  w: wide * 16,
  h: 16,
  free: true,
  ...more,
})
