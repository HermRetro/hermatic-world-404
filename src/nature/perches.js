import { floorAt } from '../atlas.js'
import { ink, peach } from '../brush.js'

// The bridge already has a lamp post. The other kingfishers land on the trail.
export function perchFor(kind, x) {
  if (kind === 'bird') return { x, y: floorAt(x) - (x === 168 ? 44 : 0) }
  if (kind !== 'owl') return null
  const y = floorAt(x) - 54
  if (x === 3320) return { x, y, stone: true }
  // Fit the snag to the whole slope once when the habitat is loaded.
  const roots = Array.from({ length: 9 }, (_, i) => floorAt(x - 20 + i))
  return { x, y, roots }
}

function corbel({ d }, x, y) {
  // The three courses key into the right face of the ruined aqueduct.
  for (let i = 0; i < 3; i++) {
    const w = 21 - i * 5
    const v = y + 5 + i * 5
    d(ink, x - 10, v, w, 6)
    d('#483954', x - 9, v, w - 5, 4)
    d('#835367', x - 9, v, 3, 4)
    d('#a16673', x - 9, v, w - 8)
  }
  d(ink, x - 10, y, 25, 6)
  d('#955e67', x - 9, y + 1, 22, 3)
  d(peach, x - 9, y, 20)
  d('#483954', x + 6, y + 1, 2, 2)
  d('#835367', x + 11, y + 6, 1, 7)
  d('#c47469', x + 10, y + 9, 2, 2)
}

export function owlPerch(b, perch) {
  const { x, y, roots, stone } = perch
  if (stone) return corbel(b, x, y)
  const { d, line } = b
  const bark = '#673c48'
  const rim = x > 6200 ? '#b7d5e8' : '#d1845d'
  for (let i = 0; i < roots.length; i++) {
    const top = y - 12 + Math.abs(i - 4) + (i % 3)
    d(i === 1 ? '#a25d52' : i > 1 && i < 5 ? bark : ink, x - 20 + i, top, 1, roots[i] - top)
  }
  line(ink, x - 16, y + 17, x - 3, y + 2, 4)
  line(bark, x - 16, y + 16, x - 3, y + 2, 2)
  d(ink, x - 17, y, 28, 5)
  d(bark, x - 16, y + 1, 24, 2)
  d(rim, x - 13, y, 22)
  line(ink, x + 7, y + 1, x + 13, y - 5, 2)
  d(rim, x + 13, y - 6, 3, 2)
  d('#a25d52', x - 18, y + 25, 2, 7)
  d(ink, x - 16, y + 29, 2, 4)
}
