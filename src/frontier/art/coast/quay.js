import { ink, peach } from '../../../art/brush.js'
import { shape } from './details.js'

// The ridges share a waterline. Only the exposed headlands carry trees.
export function headlands(b, f, level, islands) {
  const far = f.night ? '#343b62' : '#8c566f'
  const mid = f.night ? '#242d50' : '#53415f'
  for (const [x, h, w, near] of islands) {
    const c = near ? mid : far
    for (let j = -w; j <= w; j += 3) {
      const slope = 0.67 + 0.12 * Math.sin(j / 23) + 0.08 * Math.sin(j / 9)
      const height = Math.round(h * Math.sqrt(1 - (j / w) ** 2) * slope)
      b.d(c, x + j, level - height, 3, height)
      if (height > 6) {
        const tree = 4 + b.rnd() * 13
        b.d(c, x + j, level - height - tree, 1, tree + 1)
        b.d(c, x + j - 1, level - height - tree * 0.68, 3, tree)
        b.d(c, x + j - 2, level - height - tree * 0.38, 5, tree)
      }
    }
  }
}

// A broken ledge with grass rooting in the cracks on its sheltered side.
export function outcrop(b, f, x, w, h) {
  const { d, rnd } = b
  for (let i = -w; i <= w; i++) {
    const rise = Math.sqrt(1 - (i / w) ** 2)
    const foot = Math.round(f.ground(x + i))
    const y = Math.round(foot - (h + 4 * Math.sin(i / 9) + rnd() * 2) * rise)
    d('#202440', x + i, y, 1, foot - y + 2)
    const lip = Math.min(foot - y, 3 + rise * 6 + Math.sin(i / 8) * 2)
    d('#55435d', x + i, y, 1, lip)
    d('#936070', x + i, y, 1, Math.min(2, lip))
    if (foot - y > 16 && rnd() < 0.18) {
      d('#332f4e', x + i, y + lip + 2, 2, rnd() * (foot - y - lip))
    }
    if (rnd() > 0.11 || i > w * 0.4 || lip < 3) continue
    for (let j = 0; j < 6; j++) {
      const length = 4 + rnd() * 14
      b.line(j % 2 ? '#447173' : '#274760', x + i, y + 1, x + i + rnd() * 11 - 3, y - length, 2)
    }
    d(f.season === 'winter' ? '#b6dae6' : peach, x + i, y, 3)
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
