import { ink, plum, rose, peach, cream } from '../../../art/brush.js'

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
    // Blend the incoming and outgoing directions at each fork.
    const [prev, before] = knots[j - 2] ?? knots[j - 1]
    const [next, after] = knots[j + 1] ?? knots[j]
    const rise = ((b - prev) * (end - top)) / (end - before)
    const fall = ((next - a) * (end - top)) / (after - top)
    for (let y = top; y < end; y++) {
      const u = (y - top) / (end - top)
      const x =
        a +
        (b - a) * u * u * (3 - 2 * u) +
        u * (1 - u) * ((1 - u) * rise - u * fall) +
        Math.sin(y * 0.14)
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

// Broken, overlapping tufts of leaves. Vary the sunlit edge along the crown,
// keeping the deep tones underneath to separate the branches from the sky.
export function foliage({ d, disk, rnd }, x, y, radius, colors) {
  const [under, shade, leaf, sun] = colors
  disk(under, x, y, radius, radius * 0.41)
  const step = Math.max(4, Math.round(radius / 4))
  for (let i = -radius; i <= radius; i += step) {
    const u = x + i
    const v = y + (i * i) / (radius * 4) - radius * 0.24 + rnd() * 5
    const r = step * (0.75 + rnd() * 0.73)
    disk(under, u, v + r * 0.5, r, r * 0.78)
    disk(shade, u, v, r, r * 0.76)
    disk(leaf, u - 1, v - r * 0.46, r * 0.87, r * 0.47)
    for (let j = 0; j < r * 1.6; j++) {
      const a = u + (rnd() - 0.58) * r * 1.64
      const b = v + (rnd() - 0.62) * 1.54 * r
      d(b > v ? shade : j % 4 ? leaf : sun, a, b, 1 + rnd() * 3, 1 + rnd())
      if (j % 3 === 0) d(b > v ? leaf : sun, a + 2, b - 1, 2)
    }
  }
}

// Masonry follows the local slope below a level sill.
export function footing({ d }, ground, left, right, y) {
  for (let x = left; x <= right; x++) {
    const depth = Math.round(ground(x) - y)
    if (depth < 0) continue
    d(ink, x, y, 1, depth + 1)
    for (let h = 1; h <= depth; h += 4) {
      if ((x + h) % 10) d(h === 1 ? '#765068' : plum, x, y + h, 1, 3)
    }
    d(rose, x, y)
  }
}
