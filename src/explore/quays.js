import { drift, speck } from '../lands/kit/paint/raster.js'
import { blend } from './scenery/palettes.js'

const { min, max, round, sin } = Math
const dark = '#101327'

// The roof of the opening carries the upper road. The water continues
// beyond the end of the jetty, even though the collision line stops there.
export const clearance = 286
const shoulder = 52

// The recess under the bridge has a second row of arches, set back
// behind the steps. Descending reveals daylight through the lower bays.
function arcade(b, p, w, water, timber, iron) {
  const { d } = b
  const ink = blend(dark, p.mid, 0.46)
  const shade = blend(ink, p.sky, 0.26)
  const edge = blend(ink, p.rim, 0.2)
  const pitch = timber ? 288 : iron ? 172 : 226
  const ceiling = water - (timber ? 200 : 207)
  const width = pitch / 2 - (timber ? 15 : 10)
  return (x, top, inland) => {
    if (inland < 326 || x <= w.left || x >= w.right) return
    const i = (inland - 326) % pitch
    const dx = Math.abs(i - pitch / 2)
    const radius = min(dx / width, 1)
    const bracket = timber ? max(0, radius - 0.46) * width : 62 * (1 - Math.sqrt(1 - radius * radius))
    const end = round(ceiling + bracket)
    const start = top + 8
    if (dx >= width) {
      const foot = round(w.surface(x)) + 5
      d(ink, x, start, 1, foot - start)
      if (dx > width + 3) d(shade, x, start, 1, foot - start)
      if (i === 2) d(edge, x, start, 1, foot - start)
      if (timber) d(ink, x, end + 14, 1, 6)
      return
    }
    d(shade, x, start, 1, end - start)
    d(ink, x, start, 1, (ceiling - start) * 0.52)
    if (timber) {
      // A heavy sill and diagonal knee braces carry the boards.
      d(ink, x, ceiling - 26, 1, 12)
      d(edge, x, ceiling - 16, 1)
      const brace = ceiling - 21 - dx * 0.68
      if (brace > start + 5) d(ink, x, brace, 1, 7)
    }
    if (i % (iron ? 18 : 32) < 2) d(ink, x, start, 1, ceiling - start - 12)
    d(ink, x, end - 12, 1, 12)
    d(edge, x, end - 3, 1, 3)
    if (i % 21) d(shade, x, end - 10, 1, 5)
  }
}

export function quayside(b, p, w, depth, from = w.bay.left, to = w.bay.right + 1) {
  const { ctx, d, line } = b
  const { left, right, x: bow, exit, bridges } = w.bay
  const water = round(w.surface(bow)) + 13
  const floor = (x) => round(w.surface(x))
  const shadow = blend(dark, p.near, 0.56)
  const grain = blend(p.mid, p.rim, 0.39)
  const face = blend(p.near, p.rim, 0.2)
  const timber = p.id === 'sunset-lake' || p.id === 'coast'
  const iron = p.id === 'waterworks' || p.id === 'overflow'
  const pitch = timber ? 11 : iron ? 18 : 24
  const archway = arcade(b, p, w, water, timber, iron)

  for (let x = max(from, left); x <= min(to - 1, right); x++) {
    const top = round(w.support.surface(x))
    const edge = min(x - left, right - x)
    const shape = 31 * drift(x * 0.026, 2, p.seed) + 8 * drift(x * 0.13, 3, p.seed)
    let gap = shoulder
    for (const [a, z] of bridges) gap = min(gap, max(0, a - x, x - z + 1))
    const recess = gap / shoulder
    const arch = 76 * max(0, 1 - edge / 184) ** 2
    // The lodge sits on a deep headland. Cut the cove into its base,
    // leaving solid ground all the way to the first bridge abutment.
    const extent = min(1, max(0, (436 - (x - bow)) / 150), max(0, (x - bow + 184) / 180))
    const bank = p.id === 'sunset-lake' ? 132 * extent * extent * (3 - 2 * extent) : 0
    const rock = max(top + 10, water - clearance + bank) + shape + arch
    const lip = top + 10 + round((rock - top - 10) * recess * (2 - recess))
    const inland = (bow - x) * exit
    ctx.clearRect(x, top + 8, 1, depth - top)
    if (bridges.length) archway(x, top, inland)
    d(dark, x, top + 7, 1, lip - top - 5)
    if (gap) {
      const band = min(lip - top - 8, round(5 + 12 * drift(x * 0.017, 4, p.seed)))
      d(dark, x, top, 1, 8)
      d(p.rim, x, top, 1, 2)
      d(face, x, top + 2, 1, 2 + 4 * speck(x, p.seed))
      d(shadow, x, lip - band, 1, band + 3)
      if (x % 19 === 0) d(face, x, lip - 2, 1, 6 * speck(x, p.seed))
    }
    // Where the walking deck meets the bank, the footing grows thicker
    // and becomes rock. The open side has no second deck.
    if (inland < 36) continue
    const y = floor(x)
    // Erosion exposes an increasingly steep apron of stone between
    // the foot of the steps and the last piles in the shallows.
    const slope = max(0, (356 - inland) / 96)
    const ledge = y + round((172 + shape) * slope ** 1.65 + min(1, slope * 4) * shape)
    if (ledge < depth) {
      d(dark, x, ledge, 1, depth - ledge)
      d(shadow, x, ledge, 1, 18 + shape)
      if (ledge > y + 9) d(face, x, ledge, 1, 2 + speck(x, p.seed) * 3)
    }
    const seam = inland % pitch
    d(dark, x, y, 1, 10)
    d(seam === 0 ? grain : p.rim, x, y, 1, 2)
    if (seam) {
      d(grain, x, y + 2, 1, 2)
      d(face, x, y + 4, 1, 3)
    }
  }

  // A single row of piles. Light on the wet part breaks into strokes
  // below the surface instead of running to the bottom of the picture.
  for (let i = 44; i < 374; i += timber ? 77 : iron ? 88 : 104) {
    const x = bow - i * exit
    const y = floor(x)
    const foot = max(y + 21, water + 12)
    const r = timber ? 3 : iron ? 4 : 9
    d(dark, x - r, y + 7, 2 * r + 1, foot - y - 7)
    d(face, x - r + 1, y + 8, r, foot - y - 11)
    if (i > 44) {
      for (const side of [-1, 1]) line(dark, x, y + 21, x + side * 17, floor(x + side * 17) + 8, 3)
    }
    for (let j = 0; j < 11; j++) {
      const n = ((i + 3) * j) % 11
      d(shadow + 'b9', x - r + sin(i + n) * 3, foot + n * 2, 1 + r + (n % 4))
    }
    if (i > 44 && !iron && i < 290) {
      d(dark, x - 2, y - 9, 5, 13)
      d(grain, x - 1, y - 8, 2, 9)
      d(p.rim, x - 2, y - 9, 5, 2)
    }
  }

  // The shore continues upward beyond the walking ends. Let the two
  // buttresses follow the material of the exposed bank.
  for (const edge of [left, right]) {
    const y = round(w.support.surface(edge)) + 9
    const dir = edge === left ? 1 : -1
    for (let v = y; v < depth; v++) {
      const n = round(10 + 24 * drift(v * 0.039, edge, p.seed) + 3 * sin(v * 0.19))
      d(dark, dir < 0 ? edge + 1 : edge, v, dir * (n + 1))
      d(shadow, edge + dir * n, v, dir * (3 + 4 * drift(v * 0.08, p.seed, edge)))
      if (v % 22 === 0) d(face, edge + dir * n, v, dir * 2)
    }
  }
}
