import { block, corner } from '../lattice.js'
import { speck } from '../../kit/paint/raster.js'
import { airAt, mix } from './tones.js'

// The distance, as somebody saw it who had very few dots. Sky, sun and hills lie on the block lines of the
// land itself: when she walks, the hills go by underneath the dots, and a dot that is half hill and half sky
// has the colour between them.
const clamp = (n) => Math.max(0, Math.min(1, n))

// Past the edge of the land its dots thin out, and the ordinary evening is behind them.
const thins = 13
function there(col, row, size, land) {
  const x = corner[0] + col * size
  const edge = Math.min(x - land.left, land.right - x - size) / block
  if (edge >= thins) return true
  const [c, r] = [Math.floor((col * size) / block), Math.floor((row * size) / block)]
  return speck(c, r, 77) * 0.55 + speck(c, 0, 78) * 0.45 < (edge + 1.5) / thins
}

/** Goes through the dots in sight: `each(x, y, col, row)`, x and y in the pixels of the layer. */
function dots(s, size, each) {
  const [left, top] = [s.left + s.dx, s.top + s.dy]
  const c0 = Math.floor((left - corner[0]) / size)
  const c1 = Math.floor((s.right + s.dx - 1 - corner[0]) / size)
  const r0 = Math.floor((top - corner[1]) / size)
  const r1 = Math.floor((s.bottom + s.dy - 1 - corner[1]) / size)
  for (let c = c0; c <= c1; c++) each(corner[0] + c * size - s.dx, c, r0, r1)
}
const rowTop = (s, row, size) => corner[1] + row * size - s.dy

// Nothing of it is painted ahead: all of it depends on where the dots lie.
const bare = { period: 32, up: 1, down: 1, over: null, under: null, seed: 0, *paint() {} }

const covers = (from, size, a, b) => clamp((Math.min(from + size, b) - Math.max(from, a)) / size)

/** Sky in whole dots: bands, a square sun or moon with its corners cut, clouds that drift, stars. */
export function sky() {
  return {
    ...bare,
    ground: () => 0,
    live({ d }, s) {
      const { w } = s
      const land = w.lands.get('thumbnail')
      const hour = w.hour()
      const air = airAt(hour)
      const wide = s.right - s.left
      const tall = s.bottom - s.top
      // It goes from east to west, that is from right to left, and the moon follows it.
      const day = air.night ? ((hour + 24 - 20.5) % 24) / 9.5 : (hour - 5.5) / 14.6
      const sx = s.left + wide * (0.98 - 0.86 * clamp(day))
      const sy = s.foot - 34 - Math.sin(Math.PI * clamp(day)) * tall * 0.62
      const half = air.night ? 32 : 62
      dots(s, block, (x, col, r0, r1) => {
        for (let row = r0; row <= r1; row++) {
          if (!there(col, row, block, land)) continue
          const y = rowTop(s, row, block)
          const far = Math.hypot(x + 16 - sx, (y + 16 - sy) * 1.2)
          const up = (s.foot - y - 16) / 46 - (air.night ? 0 : 1.6 * clamp(1 - far / 330))
          // Between two bands every second dot belongs to the next one.
          const n = Math.floor(up + ((col + row) & 1 ? 0.24 : -0.24))
          let tone = air.sky[Math.max(0, Math.min(air.sky.length - 1, n))]
          const at = Math.floor((x - s.t * 5) / block)
          const cloud = speck(at >> 2, row, 5) * 0.7 + speck(at, row, 6) * 0.3
          if (n > 0 && cloud > 0.74) tone = mix(tone, air.sky[Math.max(0, n - 2)], 0.45)
          if (air.night && n > 1 && speck(col, row, 9) > 0.965) tone = mix(tone, '#d6f0e0', 0.5)
          const [u, v] = [covers(x, block, sx - half, sx + half), covers(y, block, sy - half, sy + half)]
          const cut = Math.abs(x + 16 - sx) > half - 18 && Math.abs(y + 16 - sy) > half - 18
          const disc = u * v * (cut ? 0.3 : 1)
          if (disc) tone = mix(tone, air.disc, disc)
          d(tone, x, y, block, block)
        }
      })
    },
  }
}

/**
 * A range of hills in dots of `size`. `name` is its colours in `airAt`, `waves` its line as `[length, height]`,
 * `trees` how many dots of wood stand on it, `lamps` where a light burns on it, in the pixels of the layer.
 */
export function range({ name, size, waves, trees = 0, lamps = [], seed = 0 }) {
  const line = (x) =>
    waves.reduce(
      (sum, [long, high], n) => sum + high * Math.sin((x / long) * 2 * Math.PI + seed + n * 2),
      0,
    )
  return {
    ...bare,
    ground: line,
    live({ d }, s) {
      const { w } = s
      const land = w.lands.get('thumbnail')
      const [body, edge] = airAt(w.hour())[name]
      dots(s, size, (x, col, r0, r1) => {
        const mid = x + size / 2
        // A tree belongs to the hill, not to the dot that happens to show it.
        const wood = Math.floor(mid / size)
        const tree = trees && speck(wood >> 1, seed, 3) < trees ? speck(wood, seed, 4) * 2.4 * size : 0
        const top = s.foot + line(mid) - tree
        for (let row = r1; row >= r0; row--) {
          const y = rowTop(s, row, size)
          const share = covers(y, size, top, Infinity)
          if (!share) break
          if (!there(col, row, size, land)) continue
          const deep = y - top
          let tone = deep < size * 0.6 && !tree ? edge : mix(edge, body, 0.6 + deep / (size * 5))
          if (!tree && speck(wood, Math.round((y - top) / size), seed + 6) > 0.86)
            tone = mix(tone, edge, 0.35)
          if (share < 1) {
            s.ctx.globalAlpha = Math.ceil(share * 4) / 4
            d(tone, x, y, size, size)
            s.ctx.globalAlpha = 1
          } else d(tone, x, y, size, size)
        }
      })
      for (const at of lamps) {
        const col = Math.floor((at + s.dx - corner[0]) / 16)
        const row = Math.floor((s.foot + line(at) + s.dy - corner[1]) / 16)
        const [x, y] = [corner[0] + col * 16 - s.dx, corner[1] + row * 16 - s.dy]
        d(edge, x + 16, y - 16, 48, 16)
        d(body, x, y - 48, 16, 48)
        d('#fff3bb', x, y - 64, 16, 16)
        s.shine(x + 8, y - 56, 46, 0xffd986, 0.7)
      }
    },
  }
}
