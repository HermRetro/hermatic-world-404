import { speck, tint } from '../../kit/paint/raster.js'
import { wood } from './tones.js'

// Floors somebody has laid over the rock, and what the ground looks like under the furniture.
const list = (tones) => tones.map((one) => tint(one))
const mod = (n, m) => ((n % m) + m) % m

/** Parquet on joists, over any rock. */
export function parquet(rock) {
  const [rim, gold, light, face, shade, dark] = list([
    wood.rim,
    wood.gold,
    wood.light,
    '#8a5545',
    '#5d3a40',
    wood.dark,
  ])
  return {
    ...rock,
    tone(x, y, up, down, across) {
      if (up > 21 || down < 14) return rock.tone(x, y, up, down, across)
      if (up < 1) return rim
      if (up < 3) return gold
      const plank = Math.floor(x / 28)
      if (up < 9) {
        if (mod(x, 28) === 0) return dark
        if (up === 8) return shade
        return speck(plank, 4, 7) > 0.6 ? (up < 5 ? light : face) : up < 4 ? light : face
      }
      if (up < 11) return dark
      // The ends of the joists, and the dark between them.
      const u = mod(x, 56)
      if (u > 12 || up > 19) return up > 15 ? rock.tone(x, y, up, down, across) : dark
      return u === 0 || u === 12 || up === 19 ? dark : up === 11 || u === 1 ? face : shade
    },
  }
}

/** Flags of stone, each at a slightly different height as if nobody had looked for long. */
export function flags(rock, tones = ['#c57351', '#8a6060', '#5f4250', '#4b3446', '#241a35']) {
  const [rim, light, face, shade, dark] = list(tones)
  return {
    ...rock,
    tone(x, y, up, down, across) {
      const row = Math.floor(x / 41)
      const sunk = speck(row, 2, 19) > 0.6 ? 1 : 0
      const wide = 41
      if (up > 13 || down < 14) return rock.tone(x, y, up + 4, down, across)
      if (up < 1) return sunk ? light : rim
      const u = mod(x, wide)
      if (u === 0 || up > 11) return dark
      if (up < 3) return u < 3 ? light : speck(row, 5, 23) > 0.5 ? light : face
      if (u === wide - 1 || up > 9) return shade
      return speck(x >> 2, y >> 1, 29) > 0.86 ? shade : face
    },
  }
}

const css = new Map()
const colour = (n) => {
  let one = css.get(n)
  if (!one) {
    one =
      '#' +
      [n & 255, (n >> 8) & 255, (n >> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('')
    css.set(n, one)
  }
  return one
}

/**
 * The floor goes on under what stands on it. Without this the rock is dark there, as deep inside, and a table
 * seems to stand in a hole.
 */
export function under(b, s, k, { land, page: name }) {
  if (!(s.flags & k.solid)) return
  const { cols, rows, stuff, bits } = land.pages.get(name ?? 'now')
  const { materials } = land.look
  const [c, r] = [s.col - land.col0, s.row - land.row0]
  const at = (dr) => (r + dr < 0 || r + dr >= rows ? -1 : (r + dr) * cols + c)
  const soft = (i) => (materials[stuff[i]] ?? materials[1]).soft
  const own = (r * cols + c) | 0
  if (!soft(own)) return
  let deep = 0
  while (deep < 2 && at(-deep - 1) >= 0 && bits[at(-deep - 1)] & k.solid && soft(at(-deep - 1))) deep++
  // Only under a piece of furniture: wood, plaster or a chest with open space not far above it. Walls of stone
  // go down into the rock, and there is no floor under them.
  const stone = 3
  let n = deep + 1
  while (at(-n) >= 0 && bits[at(-n)] & k.solid && !soft(at(-n)) && stuff[at(-n)] !== stone) n++
  if (n === deep + 1 || n > deep + 12 || at(-n) < 0 || bits[at(-n)] & k.solid) return
  const { tone } = materials[stuff[own]] ?? materials[1]
  const x = s.x - 8
  for (let v = 0; v < 16; v++)
    for (let u = 0; u < 16;) {
      const one = tone(x + u, s.y + v, deep * 16 + v, 60, 60)
      let wide = 1
      while (u + wide < 16 && tone(x + u + wide, s.y + v, deep * 16 + v, 60, 60) === one) wide++
      b.d(colour(one), x + u, s.y + v, wide, 1)
      u += wide
    }
  // In its shade.
  if (!deep) b.d('#2a1c2e', x, s.y, 16, 3)
}
under.along = 1
under.across = 1
