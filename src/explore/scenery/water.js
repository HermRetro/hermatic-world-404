import { brush } from '../../art/brush.js'

const { round, sin } = Math

export function water(ctx, p, image, y, t, scroll = 0) {
  const { width: W, height: H } = image
  const b = brush(ctx, p.seed)
  const { d, rnd } = b
  d(p.mid, 0, y, W, H - y)
  // A reflection comes from the layers just drawn, so a lamp moving across
  // the water leaves a travelling reflection even when the player is still.
  ctx.globalAlpha = 0.69
  for (let v = 0; v < H - y; v += 2) {
    const u = round(sin(t * 1.7 + v * 0.71) * Math.min(8, 1 + v * 0.11) + sin(t + v * 0.26) * 2)
    const sample = Math.max(0, y - 3 - v)
    ctx.drawImage(image, 0, sample, W, 2, u, y + v, W, 2)
  }
  ctx.globalAlpha = 1
  d(p.haze + '74', 0, y, W)
  for (let i = 0; i < 9; i++) d(p.near + '31', 0, y + 9 * i, W, H - y)
  for (let n = 0; n < W * 0.32; n++) {
    const z = rnd()
    const v = z * z * 92
    // Reflections already travel with their source. Carry the surface
    // highlights with the bank too, wrapping just outside the frame.
    const span = W + 24
    const u = rnd() * span + sin(n * 1.4 + t * 0.85) * 5 - scroll * (1 + z * 0.32)
    const x = (((u % span) + span) % span) - 22
    d(n % 3 === 0 ? p.light + '87' : p.mid + '8e', x, y + 2 + v, 2 + rnd() * 16)
  }
}
