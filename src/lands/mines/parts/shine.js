import { emit } from '../../../lighting/lights.js'

// Light that falls down a shaft from a colder place, in steps from the middle to its edges. Dust goes through it.
const R = Math.round

const kind = {
  layer: -6,
  light: (it) => ({ x: it.x, y: it.y - 30, radius: it.w * 0.7 }),
  paint(it, b, w, t) {
    const { ctx } = b
    const [x, y] = [R(it.x), R(it.y)]
    ctx.save()
    ctx.fillStyle = it.color
    for (const [share, alpha] of [
      [1, 0.045],
      [0.72, 0.055],
      [0.4, 0.07],
    ]) {
      ctx.globalAlpha = alpha
      const top = R((it.w * share) / 2)
      // It opens a little on its way down, one pixel after the other.
      for (let n = 0; n < it.spread; n++) {
        const from = R((it.h * n) / it.spread)
        const to = R((it.h * (n + 1)) / it.spread)
        ctx.fillRect(x - top - n, y - it.h + from, 2 * (top + n), to - from)
      }
    }
    ctx.globalAlpha = 0.8
    for (let n = 0; n < it.motes; n++) {
      const fall = (n * 97 + t * (7 + (n % 4) * 3)) % it.h
      const aside = ((n * 53) % it.w) - it.w / 2 + 4 * Math.sin(t * 0.5 + n * 2)
      ctx.fillRect(R(x + aside), R(y - it.h + fall), 1, n % 3 ? 1 : 2)
    }
    ctx.restore()
    for (let u = it.w; u < it.h; u += 76) emit(ctx, x, y - it.h + u, it.w * 0.9, it.glow, 0.3)
    emit(ctx, x, y - 12, it.w * 0.8, it.glow, 0.45)
  },
}

/** Its foot is on the ground under the shaft. `w` and `h` in pixels. */
export const shine = ({ w = 70, h = 220, color = '#8fd8e0', glow = 0x57a8c0, motes = 12, ...more }) => ({
  kind,
  w,
  h,
  color,
  glow,
  motes,
  spread: 8,
  free: true,
  ...more,
})
