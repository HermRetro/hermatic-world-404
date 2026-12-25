import { emit } from '../../../lighting/lights.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { at } from '../../kit/place.js'
import { speck } from '../../kit/paint/raster.js'
import { afterglow, listening } from './passing.js'

// Thin ore in the wall. A sound that goes by leaves it shining for a moment, so she sees her own steps run
// ahead of her through the dark, and what else makes a noise down there.
const [wide, tall] = [104, 60]
const inks = {
  violet: { dull: '#41306e', dim: '#694aa0', lit: '#d9b8f2', glow: 0x8f62b8 },
  cyan: { dull: '#17415c', dim: '#2f7f97', lit: '#b6f2f5', glow: 0x4fb8c9 },
  rose: { dull: '#5a3260', dim: '#a8628f', lit: '#ffd9e6', glow: 0xe8a2c8 },
}

// It wanders along, forks, and ends in single grains. The same number always gives the same vein.
function drawn(ink, thick, seed) {
  const image = canvas(wide, tall)
  const ctx = image.getContext('2d')
  const chance = (n) => speck(n, seed, 77)
  const branch = (x, y, way, long, salt) => {
    let v = y
    let lean = (chance(salt) - 0.5) * 0.7
    for (let n = 0; n < long; n++) {
      if (n % 9 === 0) lean = (chance(salt + n) - 0.5) * 1.5
      v = Math.max(4, Math.min(tall - 5, v + lean))
      const [u, w] = [x + way * n, long - n]
      // Broken here and there, and thin towards its end.
      if (chance(salt + 500 + (n >> 2)) < (w < 14 ? 0.5 : 0.14)) continue
      ctx.fillStyle = ink
      ctx.fillRect(Math.round(u), Math.round(v), 1, w > long * 0.45 ? thick : 1)
      if (long > 24 && n > 8 && chance(salt + 900 + n) > 0.955)
        branch(u, v, way, long * 0.45, salt + n * 13)
    }
  }
  const from = 34 + chance(1) * 34
  const level = tall * (0.35 + 0.3 * chance(2))
  branch(from, level, 1, wide - from - 3, 10)
  branch(from, level, -1, from - 3, 2000)
  return image
}
const made = new Map()
function vein(tone, seed) {
  const key = tone + seed
  if (!made.has(key)) {
    const { dull, dim, lit } = inks[tone]
    made.set(key, [drawn(dull, 2, seed), drawn(dim, 2, seed), drawn(lit, 2, seed)])
  }
  return made.get(key)
}

const kind = {
  ...listening,
  layer: -8,
  light(it, w) {
    const glow = afterglow(it, w, 1.6)
    return glow ? { x: it.x, y: it.y - tall / 2, radius: 60 * glow } : null
  },
  paint(it, b, w) {
    const [left, top] = [Math.round(it.x - wide / 2), Math.round(it.y - tall)]
    const [dull, dim, lit] = vein(it.tone, it.seed)
    const glow = afterglow(it, w, 1.6)
    const sung = w.on(null, 'mines/heart')
    b.ctx.drawImage(glow > 0.4 ? lit : glow || sung ? dim : dull, left, top)
    const rest = sung ? 0.4 : it.rest
    const power = Math.max(rest, glow)
    if (!power) return
    for (const u of [0.22, 0.5, 0.78])
      emit(b.ctx, left + wide * u, top + tall / 2, 46, inks[it.tone].glow, power * 0.8)
  },
}

/**
 * One vein, 104 by 60 pixels, its square under its middle. `rest` is how bright it is when all is quiet.
 * @param {{ tone?: string, seed?: number, rest?: number, [more: string]: any }} options
 */
export const ore = ({ tone = 'violet', seed = 1, rest = 0, ...more } = {}) => ({
  kind,
  tone,
  seed,
  rest,
  w: wide,
  h: tall,
  free: true,
  ...more,
})

const names = Object.keys(inks)
/** Veins along a way, `step` squares apart, in all three colours, now higher and now lower. `but` are left out. */
export function veins(from, to, row, { step = 7, rest = 0.16, but = [] } = {}) {
  const list = []
  for (let col = from, n = 0; col <= to; col += step, n++) {
    if (but.includes(col)) continue
    const pick = speck(col, row, 5)
    list.push(
      at(
        col,
        row,
        ore({
          tone: names[Math.floor(pick * names.length)],
          seed: 1 + Math.floor(speck(col, row, 6) * 9),
          rest: n % 2 ? rest : 0,
          dy: Math.round((speck(col, row, 7) - 0.5) * 16),
          id: `vein-${row}-${col}`,
        }),
      ),
    )
  }
  return list
}
