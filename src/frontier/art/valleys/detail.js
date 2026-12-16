import { ink, plum, rose, peach, cream } from '../../../brush.js'

// Stepped pools of light baked into the scenery, including the falloff on nearby wood.
export function halo({ ctx, disk }, x, y, r, color = peach) {
  const alpha = ctx.globalAlpha
  ctx.globalAlpha = alpha * 0.055
  for (let i = 1; i <= 6; i++) disk(color, x, y, (r * i) / 6)
  ctx.globalAlpha = alpha
}

export function casement(b, x, y, lit) {
  const { d } = b
  d(ink, x - 6, y - 8, 13, 17)
  d(rose, x - 5, y - 7, 11, 14)
  d(lit ? '#ffad65' : plum, x - 4, y - 6, 9, 12)
  d(lit ? cream : '#585375', x - 4, y - 6, 9, 7)
  d('#613346', x - 4, y - 2, 9)
  d('#613346', x, y - 6, 1, 12)
  d(rose, x - 7, y + 7, 15)
  if (lit) halo(b, x, y, 24)
}

// Ridgeline extends to the right, leaving a triangular gable on the left.
export function roof({ d, rnd }, x, y, half, rise, ridge, snow) {
  for (let i = 0; i <= rise; i++) {
    const w = Math.round((half * i) / rise)
    d(ink, x - w - 2, y + i, 2 * w + ridge + 5, 4)
    d(i % 5 ? '#764052' : '#512f47', x - w, y + i, w * 2 + 1)
    d(i % 5 ? '#9f4e50' : '#743349', x + w, y + i, ridge)
    if (i % 5 === 1)
      for (let j = 3; j < ridge - 5; j += 9)
        d(rnd() < 0.5 ? rose : '#bd5d50', x + w + j, y + i, 4 + rnd() * 3)
    d(snow ? '#b9d5ed' : peach, x - w - 1, y + i, 2)
    d(snow ? '#91abd3' : rose, x + w, y + i, 2)
  }
  d(snow ? '#deeffb' : peach, x - 1, y, ridge + 2, 2)
}

// A trunk or root follows a hand-placed series of [centre, height, radius] knots.
// Trace the grain continuously through bends instead of restarting it at each joint.
export function bark({ d, rnd }, knots, palette) {
  const [dark, body, edge, light] = palette
  for (let j = 1; j < knots.length; j++) {
    const [a, top, r] = knots[j - 1],
      [b, end, s] = knots[j]
    for (let y = top; y < end; y++) {
      const u = (y - top) / (end - top)
      const x = a + (b - a) * u + Math.sin(y * 0.14)
      const w = Math.round(r + (s - r) * u)
      d(dark, x - w - 1, y, w * 2 + 3)
      d(body, x - w + 1, y, w * 1.5)
      d(edge, x - w + 1, y, Math.max(1, w * 0.34))
      if (rnd() < 0.65) d(light, x - w, y, 1 + rnd())
      if (w < 6) continue
      for (let k = -1; k <= 1; k++) {
        const bend = Math.sin(y * 0.06 + k * 3 + knots[0][0] * 0.01)
        if (bend > -0.7) d(k ? dark : edge, x + w * k * 0.48 + bend * 2, y, 1 + bend)
      }
    }
  }
}
