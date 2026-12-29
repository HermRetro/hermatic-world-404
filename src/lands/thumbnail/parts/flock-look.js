import { ink, cream } from '../../../art/brush.js'

// What a sheep, a gnome, a cushion and a kettle look like from very far away: a pale block with a dark one
// before it, that goes up and down. Only one dot of each is of another colour.
const tones = ['#e6d8b4', '#d9c8a4', '#c7b493']
const face = '#5d4a55'

export function dot(it, b, w, t) {
  const { n, dir } = it
  const x = Math.round(it.x)
  const y = Math.round(it.y)
  const step = !w.reduced && it.goes ? Math.floor(it.gait / 16) % 2 : 0
  const hop = step * 4
  const tapped = !w.reduced && w.time - it.tapped < 0.2 ? 4 : 0
  const top = y - 32 - hop
  b.d(ink, x - 14, top + tapped - 1, 28, 33 - tapped)
  b.d(tones[1], x - 13, top + tapped, 26, 31 - tapped)
  b.d(cream, x - 13, top + tapped, 26, 3)
  b.d(tones[0], x - 13, top + tapped + 3, 26, 4)
  b.d(tones[2], x - 13, y - 8 - hop, 26, 7)
  b.d(it.spot, x - dir * 8 - 4, top + 8 + tapped, 8, 8)
  // Lifted it leaves the dark of its own shadow under it.
  if (hop) b.d(ink + '88', x - 16, y - 4, 32, 4)
  const chews = !w.reduced && !it.goes && Math.floor(t * 1.7 + n * 0.6) % 4
  const low = it.goes ? -24 : chews ? -12 - (chews % 2) * 4 : -20
  const front = dir > 0 ? x + 4 : x - 16
  b.d(ink, front - 1, y + low - hop - 1, 14, 14)
  b.d(face, front, y + low - hop, 12, 12)
  b.d('#84614f', front, y + low - hop, 12, 2)
  b.d(cream, front + (dir > 0 ? 8 : 2), y + low - hop + 4, 2, 2)
  if (it.tapped > w.time - 1) {
    const rise = w.reduced ? 4 : Math.round((w.time - it.tapped) * 8)
    for (let i = 0; i < it.n + 1; i++) b.d(it.spot, x - 2 * it.n + i * 4, top - 4 - rise, 3, 3)
  }
}
