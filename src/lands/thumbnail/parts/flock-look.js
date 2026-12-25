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
  b.d(tones[1], x - 16, top + tapped, 32, 32 - tapped)
  b.d(cream, x - 16, top + tapped, 32, 4)
  b.d(tones[0], x - 16, top + tapped + 4, 32, 4)
  b.d(tones[2], x - 16, y - 8 - hop, 32, 8)
  b.d(it.spot, x - dir * 8 - 4, top + 8 + tapped, 8, 8)
  // Lifted it leaves the dark of its own shadow under it.
  if (hop) b.d(ink + '88', x - 16, y - 4, 32, 4)
  const chews = !w.reduced && !it.goes && Math.floor(t * 1.7 + n * 0.6) % 4
  const low = it.goes ? -24 : chews ? -12 - (chews % 2) * 4 : -20
  const front = dir > 0 ? x + 8 : x - 24
  b.d(face, front, y + low - hop, 16, 12)
  b.d('#84614f', front, y + low - hop, 16, 2)
}
