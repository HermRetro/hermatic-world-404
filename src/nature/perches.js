import { winch } from '../trails/regions/whispering-pines.js'
import { floorAt } from '../trails/atlas.js'
import { ink, peach } from '../art/brush.js'

// The low roof of the crypt, above the missing piece of stained glass.
export const cryptPerch = 3342

// The bridge already has a lamp post. The other kingfishers land on the trail.
export function perchFor(kind, x) {
  if (kind === 'bird') return { x, y: floorAt(x) - (x === 168 ? 44 : 0) }
  if (kind !== 'owl') return null
  if (x === winch.perch) return { x, y: floorAt(winch.x) - winch.height - 2, winch: true }
  const y = floorAt(x) - 54
  if (x === cryptPerch) return { x, y, stone: true }
  // Fit the snag to the whole slope once when the habitat is loaded.
  const roots = Array.from({ length: 9 }, (_, i) => floorAt(x - 20 + i))
  return { x, y, roots }
}

function corbel({ d }, x, y) {
  // Run a narrow buttress from the ledge down the right face of the pier.
  const base = floorAt(x - 6)
  d(ink, x - 11, y, 12, base - y)
  for (let v = y + 19; v < base; v += 8) {
    const h = Math.min(7, base - v)
    d('#74475a', x - 10, v, 9, h)
    d('#c47469', x - 10, v, 3, h)
    d('#e89975', x - 10, v, 7)
  }
  for (let i = 0; i < 3; i++) {
    const w = 21 - i * 5
    const v = y + 5 + i * 5
    d(ink, x - 10, v, w, 6)
    d('#74475a', x - 9, v, w - 3, 4)
    d('#de816d', x - 9, v, 3, 4)
    d('#f6a07a', x - 9, v, w - 6)
  }
  d(ink, x - 10, y, 25, 6)
  d('#ce7b62', x - 9, y + 1, 22, 3)
  d(peach, x - 9, y, 22, 2)
  d('#483954', x + 6, y + 1, 2, 2)
  d('#835367', x + 11, y + 6, 1, 7)
  d('#c47469', x + 10, y + 9, 2, 2)
}

export function owlPerch(b, perch) {
  const { x, y, roots, stone } = perch
  if (stone) return corbel(b, x, y)
  if (perch.winch) {
    // The beam has one brace even while the lift itself is loading.
    b.d(ink, x+4, y, 5, floorAt(x+6)-y+1)
    b.d('#573441', x+5, y, 3, floorAt(x+6)-y)
    b.d(ink,x-8,y,18,5)
    b.d('#99564e',x-7,y+1,16,3)
    return
  }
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
