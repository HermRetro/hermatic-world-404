import { drift, speck } from '../../lands/kit/paint/raster.js'
import { limb, trailing } from '../../lands/kit/behind/marks.js'
import { blend } from './palettes.js'
import { woodcut } from './woodcut.js'

const { round, sin, abs, min, max } = Math
export const overlap = 32
export const reach = 148

// Exposed roots bend around broken clods. Keep their starts within the
// bank, even in a shallow part of the arch.
function roots(b, p, x, y, shade) {
  const side = b.rnd() < 0.5 ? -1 : 1
  const end = min(reach - 9, y + 24 + 42 * b.rnd())
  const run = 17 + b.rnd() * 34
  const crook = [
    [x, y - 21, 14],
    [x + side * 7, y - 1, 9],
    [x + side * run, y + 11, 5],
    [x + side * (run + 5), end - 7, 3],
    [x + side * (run - 3), end, 1],
  ]
  limb(b, p.near, crook)
  limb(
    b,
    shade,
    crook.map(([x, y, w]) => [x - w * 0.58, y, w * 0.26]),
  )
  for (let i = 0; i < 4; i++) {
    const u = i / 4
    trailing(b, x + side * (7 + u * (run - 7)), y + 12 * u, 9 + 25 * b.rnd(), p.near, shade)
  }
}

// The same fracture runs behind the bridge and out past both banks.
// The faces are darker than the landing edges on the playable path.
export function overhang(p, width) {
  const span = width + 400
  const { b, finish } = woodcut(span, reach, p.seed + 707)
  const { d } = b
  const frost = p.id === 'frost' || p.id === 'moonlit-heights'
  const tree = p.id === 'canopy' || p.id === 'burrows'
  const shade = blend(p.near, p.far, 0.25)
  const seam = blend(shade, p.mid, 0.38)
  const vein = blend(p.far, p.mid, 0.57)
  const fault = (x) => {
    const rough = drift(x * 0.059, 5, p.seed)
    const slope = drift(x * 0.012, 42, p.seed)
    const shoulder = min(1, ((x - span * 0.5) / 241) ** 2)
    return round(35 + 30 * shoulder + 32 * slope + 10 * rough + 4 * speck(x, 172))
  }
  if (tree) for (let x = 48; x < span; x += round(75 + 86 * b.rnd())) roots(b, p, x, fault(x), shade)
  for (let x = 0; x < span; x++) {
    const rough = drift(x * 0.094, 8, p.seed)
    const ridge = drift(x * 0.018, 2, p.seed)
    const crest = round(3 + 17 * ridge + 9 * rough)
    const tip = fault(x)
    const breakAt = round(crest + (tip - crest) * (0.24 + 0.52 * rough))
    d(shade, x, crest, 1, tip - crest)
    d(p.near, x, breakAt, 1, tip - breakAt)
    if (tree) {
      const vein = round(19 * drift(x * 0.036, 11, p.seed))
      if (vein > 6) d(seam, x, crest, 1, vein - 4)
      if (rough > 0.52) d(shade, x, breakAt + 4, 1, 5 * ridge)
      if (speck(x, 81) > 0.966) trailing(b, x, tip - 6, 9 + 25 * speck(x, 8), p.near, p.mid)
    } else {
      const shard = abs((x % 73) / 73 - 0.42) * 0.63 + abs((x % 37) / 37 - 0.2) * 0.37
      const cut = round(8 + 27 * shard + 3 * sin(0.048 * x))
      const point = round(tip + (frost ? 45 : 23) * (shard - 0.23))
      const side = x % 73 < 37 ? seam : vein
      d(side, x, crest, 1, max(1, breakAt - crest - 8))
      d(shade, x, crest, 1, 3 + 12 * rough)
      d(p.near, x, point - cut, 1, cut)
      if (rough > 0.47) d(seam, x, point - cut, 1, round(cut * 0.55))
      if (frost && x % 19 === 0) d(p.rim, x, point - 1, 1, min(reach - point, 3 + speck(x, 32) * 17))
    }
  }
  return finish()
}
