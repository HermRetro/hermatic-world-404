import { drift, speck } from '../lands/kit/paint/raster.js'
import { trailing } from '../lands/kit/behind/marks.js'
import { bark } from './scenery/boughs.js'
import { blend } from './scenery/palettes.js'

const ink = '#101327'
const { round, min, max, abs } = Math

// The same material continues from the low road onto the higher walks.
// The lit lip never moves. Keep nine pixels of depth for the seats of
// bridge supports and the lintels of passages beneath the road.
export function decking(b, p, a, z, top, masonry, raised, from = a, to = z) {
  const { d } = b
  const trim = blend(p.mid, p.rim, 0.45)
  const face = blend(p.near, p.rim, 0.26)
  const id = p.id
  if (p.country === 'forest' || id === 'root') {
    const depth = (x) =>
      raised ? 10 : 12 + 7 * drift(x / 34, 51) + 8 * max(0, 1 - min(x - a, z - x) / 45)
    bark(b, p, max(a, from), min(z, to) - 1, top, depth, a)
    return
  }
  const frozen = id === 'frost' || id === 'moonlit-heights'
  const mineral = frozen || id === 'mines' || id === 'crystal-caverns' || id === 'rainwell'
  const iron = id === 'clockwork' || id === 'waterworks' || id === 'deadair'
  const marsh = id === 'marsh' || id === 'sunset-lake' || id === 'shore'
  // Trailing leaves reach into adjacent strips.
  for (let x = max(a, from - 4); x < min(z, to + 4); x++) {
    const y = top(x)
    const i = x - a
    d(ink, x, y, 1, 9)
    d(p.rim, x, y, 1, 2)
    if (mineral) {
      // Broken facets continue down from one continuous cap. Short
      // teeth in the ceiling never intrude on the lower road.
      const u = drift(x / 29, 5, p.seed)
      const pitch = frozen ? 13 : 23
      const tooth = abs(((i % pitch) * 2) / pitch - 1)
      const h = raised
        ? 9
        : 11 +
          round(7 * u + (id === 'rainwell' ? 14 * drift(Math.floor(i / 15), 6) : tooth * (4 + u * 12)))
      d(ink, x, y + 3, 1, h - 3)
      d(p.near, x, y + 2, 1, h - 5)
      d(i % pitch < pitch * 0.5 ? face : p.mid, x, y + 2, 1, (h - 4) * (0.43 + tooth * 0.45))
      d(trim, x, y + 2, 1, 2 + 3 * u)
      if (frozen) {
        d(p.rim, x, y + 1, 1, 2 + 2 * u)
        d(p.light, x, y)
      } else if (id !== 'rainwell' && i % pitch === 0) d(trim, x, y + 2, 1, h - 5)
    } else if (id === 'blank' || id === 'edge' || id === 'seam') {
      // Stitched leather bindings in the library and overlapping dog-ears in the blank.
      const k = i % 34
      d(face, x, y + 2, 1, 5)
      d(trim, x, y + 2)
      if (id !== 'seam') {
        d(p.mid, x, y + 5)
        if (k < 8) {
          d(ink, x, y + 2, 1, 7 - k)
          d(trim, x, y + 2, 1, max(1, 6 - k))
        }
      } else if (k < 2 || k === 5) d(k === 0 ? ink : trim, x, y + 2, 1, 5)
    } else if (id === 'frames') {
      d(p.mid, x, y + 2)
      if (!raised && i % 12 < 6) d(trim, x, y + 4, 1, 3)
      if (!raised) d(p.mid, x, y + 8)
    } else if (id === 'unfinished') {
      d(face, x, y + 2, 1, 5)
      if (i % 5 === 0) d(trim, x, y + 2, 1, i % 20 === 0 ? 6 : 3)
    } else if (id === 'thumbnail') {
      const size = max(4, 16 - 2 * Math.floor(i / 96))
      const h = raised ? 7 : size
      const t = speck(Math.floor(i / size), a)
      d(ink, x, y + 2, 1, h)
      if (i % size) d(t < 0.28 ? p.near : t < 0.7 ? face : p.mid, x, y + 2, 1, h - 2)
      d(trim, x, y + 2)
    } else if (iron) {
      const k = i % 33
      d(face, x, y + 2, 1, 5)
      d(trim, x, y + 2)
      d(p.mid, x, y + 6)
      if (k < 7) {
        d(ink, x, y + 2, 1, 7)
        if (k > 0 && k < 6) d(p.mid, x, y + 2, 1, 6)
        if (k === 2 || k === 3) d(trim, x, y + 4, 1, 2)
      } else if (id === 'clockwork' && k % 6 < 3) d(p.mid, x, y + 7, 1, 3)
    } else {
      const gap = i % (masonry ? 16 : 11) === 0
      if (gap) d(trim, x, y + 1)
      else {
        d(trim, x, y + 2, 1, 2)
        d(face, x, y + 4, 1, 2)
      }
      if (marsh && x % 23 === 0 && speck(x, 7) > 0.67)
        trailing(b, x, y + 7, 5 + speck(x, 71) * 18, ink, face)
    }
  }
}

export function overWater(w, x) {
  if (w.support && w.support !== w.site.floor) return false
  // A foundation ends on the lintel if there is a room below it.
  if (
    w.site.walks.some((deck) => {
      const span = deck.bay ?? deck
      return deck.below && x >= span.left && x <= span.right
    })
  )
    return false
  return w.site.spans.some(([a, z]) => x >= w.site.left + a && x < w.site.left + z)
}

// Telescoping piston rods and the flanged pipe risers share a steel shoe.
// Clamp the base and every band to the height of its own tread.
export function riser(b, p, w, base) {
  const { left, right } = w
  const y = round(w.top)
  const { d } = b
  const x = round((left + right) / 2)
  const pipe = p.id === 'waterworks'
  const end = min(base(x - 9), base(x + 9))
  const trim = blend(p.mid, p.rim, 0.33)
  const shadow = blend(p.near, ink, 0.49)
  const shoe = (v, r) => {
    d(ink, x - r, v, 2 * r + 1, 7)
    d(p.mid, x - r + 1, v + 1, 2 * r - 1, 3)
    d(trim, x - r + 3, v + 1, 4, 2)
    d(shadow, x + r - 4, v + 1, 3, 3)
  }
  for (let i = -9; i <= 9; i++) {
    const u = x + i
    const foot = base(u)
    const start = abs(i) < 5 || pipe ? y + 5 : y + round((end - y) * 0.47)
    d(ink, u, start, 1, foot - start)
    if (abs(i) < 8) d(i === -5 ? trim : i < -2 ? p.mid : shadow, u, start, 1, foot - start)
    if (!pipe && abs(i) < 5) d(abs(i) === 4 ? ink : i < -1 ? trim : p.mid, u, y + 5, 1, (end - y) * 0.47)
    if (overWater(w, u)) d(abs(i) === 5 ? p.near : ink, u, foot + 8, 1, w.site.depth - foot)
  }
  shoe(y + 6, round((right - left) * 0.36))
  if (end - y > 36) shoe(pipe ? y + 18 : y + round((end - y) * 0.47), 12)
  shoe(end - 8, 12)
}
