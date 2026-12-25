import { sampleFooting } from '@hermretro/hermatic-engine/art'
import { floorAt } from '../atlas.js'
import { ink, peach, plum } from '../../art/brush.js'

// Two level sections survive the collapse. The spring and chain sit inside
// the western arches. At the wheel the intake taps the last eastern shaft.
const sections = [
  [2740, 2855, 2978],
  [3544, 3630],
]
const meridian = 9020

function vault({ d }, x, end, top) {
  const span = end - x
  const radius = span / 2 - 14
  for (let i = 0; i <= span; i++) {
    const u = (i - span / 2) / radius
    const rise = Math.round(35 * Math.sqrt(Math.max(0, 1 - u * u)))
    const height = 49 - rise
    d(ink, x + i, top - 48, 1, height)
    if (i % 13) d(plum, x + i, top - 43, 1, height - 9)
    d('#9a5964', x + i, top - 47, 1, 4)
    d('#e5936c', x + i, top - 47)
    if (Math.abs(u) <= 1 && i % 9) d('#805068', x + i, top - rise - 5, 1, 3)
  }
}

function pier({ d, hanging }, x, top) {
  const base = sampleFooting(x - 15, x + 15, floorAt).bottom
  for (let y = top + 10; y < base; y += 11) {
    d('#1d213c', x - 15, y, 31, 11)
    d('#483954', x - 14, y + 1, 19, 10)
    d('#835367', x - 14, y + 1, 4, 9)
    d('#c47469', x - 14, y + 1, 10)
  }
  d(ink, x - 19, top, 39, 12)
  d('#955e67', x - 18, top + 1, 37, 4)
  d(peach, x - 18, top + 1, 30)
  hanging(x + 12, top + 7, 36)
}

function orrery({ d }, x) {
  const top = floorAt(x) - 64
  const height = sampleFooting(x - 9, x + 9, floorAt).bottom - top
  d(ink, x - 9, top, 19, height)
  d(plum, x - 7, top, 7, height)
  d('#9d728a', x - 8, top, 2, height)
  d(peach, x - 10, top, 21, 2)
  for (let i = 0; i < 64; i++) {
    const angle = (i * Math.PI) / 32
    d('#e59870', x + 13 * Math.cos(angle), top - 14 + 13 * Math.sin(angle), 2, 2)
  }
  d(ink, x - 2, top - 29, 4, 29)
  d('#ffdb97', x - 1, top - 16, 3, 4)
}

// Use the same datum and paint order on both sides of a strip boundary.
export function paintPiers(b, left, right) {
  for (const piers of sections) {
    if (piers.at(-1) + 19 < left || piers[0] - 19 >= right) continue
    const top = Math.min(...piers.map((x) => floorAt(x))) - 78
    for (let i = 1; i < piers.length; i++) vault(b, piers[i - 1], piers[i], top)
    for (const x of piers) pier(b, x, top)
  }
  if (left <= meridian + 14 && right > meridian - 13) orrery(b, meridian)
}
