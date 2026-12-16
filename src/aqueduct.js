import { sampleFooting } from '@hermretro/hermatic-engine/art'
import { floorAt } from './atlas.js'
import { ink, peach, plum } from './brush.js'

const spacing = 110
const first = 2420
const last = 3850
const capital = (x) => floorAt(x) - Math.round(91 + 28 * Math.sin(x)) - 12

// Draw the entire footing behind the hillside. The trail then cuts a precise
// silhouette through the lowest course, including its grass and snow.
function footing(x, radius) {
  return sampleFooting(x - radius, x + radius, floorAt).bottom
}

function arch(x, left, right, rise, width) {
  const u = x / width
  return Math.round(left + (right - left) * u - rise * Math.sqrt(4 * u * (1 - u)))
}

function vault({ d }, x) {
  const left = capital(x)
  const right = capital(x + spacing)
  // The outer curve straddles the shafts. The smaller opening leaves a
  // broad, solid springer resting on each cap, even on the steepest span.
  const inset = 14
  for (let i = 0; i <= spacing; i++) {
    const top = arch(i, left, right, 35, spacing)
    const bottom =
      i < inset
        ? left
        : i > spacing - inset
          ? right
          : arch(i - inset, left, right, 18, spacing - 2 * inset)
    const h = bottom - top + 1
    d(ink, x + i, top, 1, h)
    if (h > 4 && i % 11) d(plum, x + i, top, 1, h - 4)
    d('#a16673', x + i, top, 1, 4)
    d('#ffb377', x + i, top)
  }
}

function pier({ d, hanging }, x) {
  const top = capital(x)
  const base = footing(x, 15)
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
  const top = floorAt(x) - 36 - Math.round(Math.abs(Math.sin(x)) * 61)
  const height = footing(x, 9) - top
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

// Absolute coordinates and a shared paint order keep a cap or arch identical
// in both chunks. Every third span has fallen away in the Twilight Ruins.
export function paintPiers(b, left, right) {
  const start = Math.floor((left - 20) / spacing) * spacing
  for (let x = start; x < right; x += spacing)
    if (x >= first && x < last && x % (3 * spacing)) vault(b, x)
  for (let x = start; x < right + 20; x += spacing) {
    if (x >= first && x <= last) pier(b, x)
    if (x >= 8490) orrery(b, x)
  }
}
