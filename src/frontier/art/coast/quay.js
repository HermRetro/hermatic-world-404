import { ink, rose, peach, red } from '../../../brush.js'
import { timber, brass, dark, shape } from './details.js'

export function cask({ d, disk }, x, y) {
  d(ink, x - 9, y - 16, 19, 16)
  d(timber, x - 8, y - 16, 16, 14)
  for (let i = -7; i < 7; i += 3) d(i < 0 ? red : '#7e4154', x + i, y - 16, 2, 15)
  for (const h of [5, 13]) {
    d(dark, x - 9, y - h, 19, 3)
    d('#85959c', x - 8, y - h, 9)
  }
  disk(ink, x, y - 16, 9, 3)
  disk(rose, x, y - 17, 7, 2)
  d(peach, x - 5, y - 18, 7)
  d(timber, x + 2, y - 17, 3, 2)
}

export function lifering({ disk, d }, x, y) {
  for (const [r, c] of [
    [10, ink],
    [9, brass],
    [8, '#d05a52'],
    [5, ink],
    [4, timber],
  ])
    disk(c, x, y, r)
  for (const i of [-1, 1]) {
    d(peach, x - 2, y + i * 7 - 1, 5, 3)
    d(peach, x + i * 7 - 1, y - 2, 3, 5)
  }
}

export function fish(b, x, y, color) {
  b.disk(ink, x, y, 8, 4)
  b.disk(color, x - 1, y - 1, 6, 3)
  shape(b, color, x, y, [4, -1, 10, -4, 10, 4])
  b.d('#badcd2', x - 5, y, 10)
  b.d(ink, x - 5, y - 2, 2, 2)
}

// Broken metallic reflections recede to a fine line at the horizon.
export function sea({ d, rnd }, f, level) {
  const colors = f.night
    ? ['#525883', '#40476d', '#32395e', '#222b4c', '#19213e']
    : ['#ce7971', '#946078', '#695171', '#414465', '#303557']
  for (const [i, c] of colors.entries()) {
    const y = level + [0, 4, 11, 21, 37][i]
    d(c, 0, y, f.W, f.H - y)
    for (let j = 0; j < f.W / 7; j++)
      d(colors[Math.max(0, i - 1)], rnd() * f.W, y + rnd() * (3 + i * 3), 2 + rnd() * 11)
  }
  for (let j = 0; j < f.W * 0.65; j++) {
    const depth = rnd() ** 2
    d(
      j % 4 ? '#18274556' : '#e79fa63d',
      rnd() * f.W,
      level + depth * (f.H - level),
      2 + depth * 17 + rnd() * 9,
    )
  }
  for (const axis of [256, 520, 862, 1173]) {
    for (let i = 0; i < (axis === 862 ? 210 : 83); i++) {
      const z = rnd()
      const x = axis + (rnd() - 0.5) * (30 + z * 107) + Math.sin(z * 16) * 5
      d(f.night ? '#b3cdea63' : '#ffd39388', x, level + z * (60 + (axis % 32)), 2 + z * 10)
    }
  }
}

export function shimmer(b, f, first, last, level) {
  const { t, ox, W, night } = f
  if (last < ox || first > ox + W) return
  const color = night ? '#dce4ff91' : '#ffd799a3'
  for (let i = 0; i < Math.min(92, (last - first) / 4); i++) {
    const x = first + ((i * 179) % (last - first)) - ox + Math.sin(i * 16 + t) * 3
    if (x < 0 || x > W || Math.sin(i * 37 + t * 1.7) < 0.1) continue
    const y = level + ((i * 29) % 47) + Math.sin(t * 2 + i)
    if (f.id === 'shore' && y > f.ground(x + ox) - 6) continue
    b.d(color, x, y, 2 + Math.round(Math.sin(t * 1.8 + i) * 2) + (i % 6))
  }
}
