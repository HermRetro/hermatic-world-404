import { masonry, plate, timber } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'

// What people and puffins have built here: lime wash over stone, warm planks, tarred shingles and the glass
// house's frame.
export const lime = masonry({
  face: '#8d93ab',
  light: '#cfc6b4',
  rim: '#ead9b4',
  mortar: '#5d6787',
  worn: '#767e9c',
  cap: ['#fff3bb', '#ead9b4'],
  deep: '#4a5478',
  brick: 20,
  fade: 120,
})
export const planks = timber({
  face: '#9f514b',
  light: '#c57351',
  rim: '#ffcc87',
  gap: '#41234b',
  dark: '#7f434a',
  nail: '#ffcc87',
  deep: '#41234b',
})
export const frame = plate({
  face: '#2f7f97',
  light: '#6fa9bd',
  rim: '#dfe3da',
  seam: '#1c3560',
  dark: '#2b5b86',
  deep: '#1c3560',
  across: 24,
})

/** Shingles dipped in tar, row over row, each with a round end. */
function tarred() {
  const [gap, dark, face, light, rim] = ['#1f1836', '#33244a', '#4a2f56', '#6d3945', '#c57351'].map(
    (one) => tint(one),
  )
  return {
    soft: false,
    deep: '#33244a',
    tone(x, y, up, down, across) {
      if (up === 0) return rim
      if (up === 1) return light
      const row = Math.floor((y - 4) / 8)
      const v = (((y - 4) % 8) + 8) % 8
      const u = ((((x + (row % 2 ? 5 : 0)) % 10) + 10) % 10) - 4.5
      if (v === 7 || (v > 4 && Math.abs(u) > 11 - v * 1.3)) return gap
      if (Math.abs(u) > 4) return gap
      if (down < 1 || across < 1) return dark
      const own = speck(Math.floor((x + (row % 2 ? 5 : 0)) / 10), row, 81)
      return v === 0 && own > 0.3 ? light : own < 0.3 ? dark : face
    },
  }
}
export const shingles = tarred()

/** Boards behind a room, on end or lying, with a post every so often. */
export function boarded({ tones, gap, post = null, lying = false, wide = 11, every = 7 }) {
  const c = tones.map((one) => tint(one))
  const [seam, dark, lit] = [gap, post?.[0] ?? gap, post?.[1] ?? gap].map((one) => tint(one))
  return {
    tone(x, y, far) {
      const [along, across] = lying ? [y, x] : [x, y]
      const span = every * 16
      const p = ((x % span) + span) % span
      if (post && p < 9) return p === 0 || p === 8 ? seam : p < 3 ? lit : dark
      const n = Math.floor(along / wide)
      const u = along - n * wide
      const cut = 40 + Math.floor(speck(n, 3, 82) * 60)
      if (u === 0 || (across + n * 37) % cut === 0) return seam
      const light =
        Math.min(1, 0.35 + far / 60) * (0.35 + 0.65 * speck(n, Math.floor((across + n * 37) / cut), 83))
      const grain = drift(along * 0.4, across * 0.03, 84) * 0.25
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((light + grain) * c.length)))]
    },
  }
}

/** Washed stone behind a room. */
export function washed({ tones, gap }) {
  const c = tones.map((one) => tint(one))
  const seam = tint(gap)
  return {
    tone(x, y, far) {
      const row = Math.floor(y / 9)
      const shift = x + (row % 2) * 11 + Math.floor(speck(row, 2, 85) * 6)
      const v = y - row * 9
      const n = Math.floor(shift / 22)
      if (v === 0 || shift - n * 22 === 0) return seam
      const light =
        Math.min(1, 0.3 + far / 50) * (0.45 + 0.4 * speck(n, row, 86)) +
        0.25 * drift(x * 0.02, y * 0.02, 87)
      return c[Math.max(0, Math.min(c.length - 1, Math.floor(light * c.length)))]
    },
  }
}
