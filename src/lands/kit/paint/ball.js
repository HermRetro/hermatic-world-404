import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { seam } from './flood.js'

// A ball of water has a skin all round that never quite comes to rest. Its few drawings are made once.
const count = 8
const pace = 5
const R = Math.round
const S = Math.sin

function draw(look, r, n) {
  const { skin, shallow, glint } = look.tones
  const wide = 2 * r + 6
  const image = canvas(wide, wide)
  const ctx = image.getContext('2d')
  const phase = (2 * Math.PI * n) / count
  const middle = wide / 2
  // Which layer a point belongs to, from the skin inwards.
  const layerAt = (x, y) => {
    const [u, v] = [x + 0.5 - middle, y + 0.5 - middle]
    const angle = Math.atan2(v, u)
    const deep = r + 0.8 * S(5 * angle + phase) + 0.6 * S(3 * angle - phase) - Math.hypot(u, v)
    if (deep < 0) return -1
    return deep < 1.1 ? 0 : deep < 3 ? 1 : deep < 9 ? 2 : deep < 24 ? 3 : 4
  }
  const alphas = [0.9, 0.4, 0.4, 0.47, 0.53]
  for (let y = 0; y < wide; y++)
    for (let x = 0; x < wide;) {
      const layer = layerAt(x, y)
      const from = x++
      while (x < wide && layerAt(x, y) === layer) x++
      if (layer < 0) continue
      ctx.globalAlpha = alphas[layer]
      ctx.fillStyle = layer ? shallow : skin
      ctx.fillRect(from, y, x - from, 1)
      if (layer !== 1) continue
      ctx.globalAlpha = 0.28
      ctx.fillStyle = skin
      ctx.fillRect(from, y, x - from, 1)
    }
  // Light that lies in it, near the skin on either side.
  ctx.globalAlpha = 0.6
  ctx.fillStyle = glint
  for (const [u, v, long] of [
    [-0.42, -0.62, 11],
    [0.2, -0.76, 7],
    [0.52, -0.42, 9],
    [-0.5, 0.6, 9],
    [0.1, 0.78, 8],
    [0.46, 0.5, 11],
  ])
    ctx.fillRect(R(middle + u * r + 2 * S(phase + u * 9)), R(middle + v * r), long, 1)
  return image
}

/** Paints a ball of water; `faces` is a list it keeps its drawings in. */
export function ball(ctx, look, { x, y, r }, t, faces, two) {
  const n = Math.floor(t * pace) % count
  const image = (faces[n] ??= draw(look, r, n))
  ctx.drawImage(image, R(x) - image.width / 2, R(y) - image.height / 2)
  if (two) seam(ctx, R(x) - r + 2, R(x) + r - 2, R(y), t)
}
