import { cream, ink } from '../../../art/brush.js'

/** The leather of all the cases on board: lit edge, light, face, shade. */
export const leathers = [
  ['#d4825f', '#a85c50', '#7c4650', '#4b2a3d'],
  ['#a08090', '#7a4260', '#563050', '#321d3a'],
  ['#e0b070', '#a5743c', '#7c5040', '#4b2a3d'],
  ['#7fa0a0', '#4a6a72', '#34495c', '#202a44'],
  ['#d08a70', '#a45658', '#7a3a4c', '#43253a'],
]

/** A case, `x` its middle and `y` its foot. `open` (0 to 1) is how far the lid is up. */
export function trunk({ d, disk }, x, y, w, h, tone, { open = 0, rope = false } = {}) {
  const [edge, light, face, shade] = leathers[tone % leathers.length]
  const left = Math.round(x - w / 2)
  const top = Math.round(y - h)
  const lid = Math.round(h * 0.42)
  const up = Math.round(open * 9)
  d(ink, left - 1, top - 1 + (up ? lid : 0), w + 2, h + 2 - (up ? lid : 0))
  d(face, left, top + lid, w, h - lid)
  d(light, left, top + lid + 1, w, 3)
  if (up) d('#1a1028', left + 2, top + lid - 2, w - 4, 3)
  // The lid swings on its back edge: seen from the front it only rises.
  d(ink, left - 1, top - 1 - up, w + 2, lid + 2)
  d(light, left, top - up, w, lid)
  d(edge, left, top - up, w, 1)
  d(shade, left, top + lid - 1 - up, w, 1)
  const strap = Math.round(w / 4)
  for (const u of [left + strap - 1, left + w - strap - 1]) {
    d(shade, u, top - up, 3, lid)
    d(shade, u, top + lid, 3, h - lid)
    d('#ffcc87', u, top + lid - 2 - up, 3, 3)
  }
  if (!rope) return
  // Rope round it both ways, and a knot with two ends one can take hold of.
  for (const v of [top + Math.round(h * 0.3), top + Math.round(h * 0.72)]) {
    d(ink, left - 1, v - 1, w + 2, 4)
    d('#e8c99a', left - 1, v, w + 2, 2)
  }
  d(ink, x - 2, top - 2, 5, h + 3)
  d('#e8c99a', x - 1, top - 1, 3, h + 1)
  disk(ink, x, top + Math.round(h / 2), 5)
  disk('#e8c99a', x, top + Math.round(h / 2), 4)
  d(cream, x - 2, top + Math.round(h / 2) - 2, 3, 1)
}
