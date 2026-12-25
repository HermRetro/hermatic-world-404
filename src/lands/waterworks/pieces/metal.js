import { ink } from '../../../art/brush.js'

// How the big machines of the house are drawn: drums, pipes and bolts, lit from the left.
export const iron = { dark: '#1d2b41', body: '#2c3f56', light: '#42596f', rim: '#6d8799' }
export const brass = { dark: '#54303f', body: '#7a4348', light: '#a85c50', rim: '#ed965b' }
export const green = { dark: '#163a48', body: '#1f515a', light: '#2f6f70', rim: '#5fb7a2' }

/** An upright drum or pipe from its left upper corner. */
export function drum({ d }, x, y, w, h, c) {
  const [lit, shade] = [Math.max(2, Math.round(w * 0.16)), Math.max(2, Math.round(w * 0.24))]
  d(ink, x - 1, y, w + 2, h)
  d(c.body, x, y, w, h)
  d(c.light, x + 1, y, lit, h)
  d(c.rim, x + 2, y, 1, h)
  d(c.dark, x + w - shade, y, shade, h)
}

/** A pipe that lies. */
export function lying({ d }, x, y, w, h, c) {
  d(ink, x, y - 1, w, h + 2)
  d(c.body, x, y, w, h)
  d(c.light, x, y + 1, w, Math.max(1, Math.round(h * 0.2)))
  d(c.rim, x, y + 1, w, 1)
  d(c.dark, x, y + h - Math.round(h * 0.3), w, Math.round(h * 0.3))
}

/** Two flanges bolted to each other, round an upright pipe. */
export function flange({ d }, x, y, w, c, h = 6) {
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d(c.body, x, y, w, h)
  d(c.rim, x, y, w, 1)
  d(ink, x, y + h / 2, w, 1)
  d(c.dark, x + Math.round(w * 0.7), y + 1, Math.round(w * 0.3), h - 1)
  for (let u = 3; u < w - 2; u += 8) d(c.rim, x + u, y + 2, 2, 1)
}

/** A pressure gauge with its needle where `turn` says, -1 to 1. */
export function dial({ d, disk, line }, x, y, r, turn = -1) {
  disk(ink, x, y, r + 2)
  disk(brass.rim, x, y, r + 1)
  disk('#7d97a0', x, y, r - 1)
  disk('#b3c6c3', x, y, r - 2)
  for (const a of [-1, 0, 1]) d(ink, x + Math.round(a * (r - 3)), y - (a ? 0 : r - 3), 1, 1)
  line(
    ink,
    x,
    y,
    x + Math.round(Math.sin(turn * 2) * (r - 3)),
    y - Math.round(Math.cos(turn * 2) * (r - 3)),
  )
  d('#a45658', x, y, 1, 1)
}
