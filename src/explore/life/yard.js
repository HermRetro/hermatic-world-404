// Local coordinates are relative to the working door. All of the banks,
// pilings and outbuildings stop at the same contour as the player's feet.
import { blend } from '../scenery/palettes.js'
import { lineOf } from './craft.js'

const { abs, round, max, min } = Math

// Pigments are shared by fittings and doors. Weather the exterior in
// reflected light from this district, leaving the latch and walk edge alone.
const finishes = new WeakMap()
export function outside(c, sky) {
  if (finishes.has(sky)) return finishes.get(sky)
  const cold = ['moonlit-heights', 'waterworks', 'rainwell', 'drowned', 'mines', 'observatory'].includes(
    sky.id,
  )
  const wash = (color, a) => blend(color, sky.mid, a)
  const wall = {
    ...c,
    ink: blend(c.ink, sky.near, 0.24),
    shade: wash(c.shade, cold ? 0.49 : 0.19),
    wood: wash(c.wood, cold ? 0.44 : 0.22),
    grain: blend(c.grain, sky.far, cold ? 0.42 : 0.24),
    cloth: blend(c.cloth, sky.haze, 0.21),
    red: wash(c.red, cold ? 0.46 : 0.25),
    iron: blend(c.iron, sky.near, 0.28),
    steel: blend(c.steel, sky.far, 0.34),
    pine: wash(c.pine, 0.23),
    sage: blend(c.sage, sky.far, 0.29),
    // The far sides of walls and attached structures sit between planes.
    recess: blend(sky.near, sky.mid, 0.3),
    stone: blend(sky.mid, c.iron, 0.38),
    edge: blend(sky.far, c.steel, 0.29),
    drift: blend(sky.rim, sky.far, 0.26),
    snow: blend(sky.rim, sky.haze, 0.22),
    mortar: blend(sky.near, c.ink, 0.46),
  }
  finishes.set(sky, wall)
  return wall
}

// A return recedes away from the lit face. The slant is deliberately
// different from the bright, continuous walkable trim on balconies.
function wing(b, c, ground, start, end, top, fall, kind) {
  const { d } = b
  const dir = Math.sign(end - start),
    length = abs(end - start)
  const iron = kind === 'metal'
  const base = iron ? c.iron : c.shade
  const wall = blend(c.recess, base, 0.38)
  const topcoat = blend(iron ? c.steel : c.wood, c.recess, 0.53)
  for (let i = 0; i <= length; i++) {
    const x = start + dir * i,
      y = round(top + (fall * i) / length),
      z = ground(x)
    if (z <= y) continue
    d(c.mortar, x, y, 1, z - y + 1)
    if (i > length - 4) continue
    d(i % (iron ? 17 : 8) < 2 ? c.recess : wall, x, y + 3, 1, max(1, z - y - 3))
    if (i < length - 6 && z - y > 20) {
      d(c.mortar, x, y + 4, 1, 11)
      d(topcoat, x, y + 2, 1, 5)
      if (i % 13 < 8) d(c.stone, x, y + 2)
      if (z - y > 45 && i > length * 0.44 && i < length * 0.81) {
        d(c.mortar, x, y + 20, 1, 16)
        if (i % 8 < 6) d(iron ? c.stone : topcoat, x, y + 22, 1, 10)
      }
    }
  }
}

export function fence(b, c, ground, a, z, h, rope = false) {
  const count = max(1, round(abs(z - a) / 34))
  let last = a
  for (let i = 0; i <= count; i++) {
    const x = round(a + ((z - a) * i) / count)
    const y = ground(x) - h
    if (i) {
      for (const v of [3, round(0.54 * h)]) {
        if (rope) lineOf(b, c.mortar, last, ground(last) - h + v, x, y + v, 6, 2)
        else
          for (let k = min(last, x); k <= max(last, x); k++) {
            const top = ground(k) - h + v
            b.d(c.mortar, k, top, 1, 5)
            b.d(c.shade, k, top + 1, 1, 2)
          }
      }
    }
    b.d(c.mortar, x - 3, y, 6, h + 2)
    b.d(rope ? c.stone : c.shade, x - 2, y + 1, 2, h)
    b.d(rope ? c.edge : c.wood, x - 3, y, 5, 2)
    last = x
  }
}

// The downpipe turns back into the bank below the inlet. Keep bands
// and the shaded underside on the same run, including the elbows.
function drain(b, c, ground, x, z, y, r) {
  const { d, line, disk } = b
  const dir = Math.sign(z - x)
  for (const [col, w, u] of [
    [c.mortar, r + 3, 0],
    [c.stone, r, 0],
    [c.iron, r - 2, 1],
    [c.edge, 1, -r * 0.58],
  ]) {
    line(col, x - w, y - w + u, z - w, y - w + u, 2 * w + 1)
    disk(col, z, y + u, w)
    const at = z + u * dir
    d(col, at - w, y + u, 2 * w + 1, ground(z) - y - u + 4)
  }
  for (let h = y + 12; h < ground(z) - 5; h += 31) {
    d(c.mortar, z - r - 4, h, r * 2 + 9, 7)
    d(c.stone, z - r - 2, h, r * 2 + 5, 4)
    d(c.edge, z - r - 1, h, r)
  }
}

// Buttresses in the distance share their coursing with the building.
export function abutment(b, c, ground, start, end, top, thickness = 13) {
  const dir = Math.sign(end - start),
    length = abs(end - start)
  for (let i = 0; i <= length; i++) {
    const x = start + dir * i
    const y = top + round((ground(end) - top - 3) * (i / length) ** 0.66)
    const z = ground(x)
    for (let j = 0; y + j < z; j++) {
      const h = y + j
      b.d(
        j < 2
          ? c.stone
          : j < 6
            ? c.recess
            : h % thickness === 0 || (i + (h % 26 < 13 ? 5 : 17)) % 24 === 0
              ? c.mortar
              : c.recess,
        x,
        h,
      )
    }
  }
}

function lineSide(b, c, g, x, z, at, h) {
  const y = g(z) - h
  b.d(c.mortar, z - 3, y, 7, h + 2)
  b.d(c.stone, z - 1, y, 2, h)
  b.d(c.mortar, z - 9, y + 6, 19, 4)
  for (const j of [-6, 6]) {
    b.d(c.stone, z + j - 1, y, 3, 7)
    lineOf(b, c.mortar, x, at + j, z + j, y + 2, 16 + j, 2)
  }
}

// Set one shoulder of each building into its surroundings. Leave the
// other open where a neighbouring business or a lift already frames it.
export function approach(b, c, p, g) {
  const out = (x, z, y, h, kind = 'boards') => wing(b, c, g, x, z, y, h, kind)
  const rail = (a, z, h, rope = false) => fence(b, c, g, a, z, h, rope)
  const pier = (a, z, y) => abutment(b, c, g, a, z, y)
  const pipe = (x, z, y, r = 7) => drain(b, c, g, x, z, y, r)
  const wire = (x, z, y, h) => lineSide(b, c, g, x, z, y, h)
  switch (p.plan) {
    case 'kiln':
      rail(124, 200, 28)
      break
    case 'pond':
      rail(-124, -74, 29, true)
      rail(85, 133, 22, true)
      break
    case 'dye':
      out(103, 166, -97, 29)
      break
    case 'sail':
      rail(-180, -77, 32, true)
      break
    case 'lodge':
      out(99, 170, -111, 38)
      break
    case 'charcoal':
      out(-97, -169, -143, 51)
      pier(87, 176, -70)
      break
    case 'chimney':
      pier(80, 175, -64)
      break
    case 'moon':
      out(-91, -163, -94, 45)
      break
    case 'orbit':
      pier(93, 201, -123)
      pier(-96, -165, -91)
      break
    case 'tower':
      pier(-61, -155, -67)
      break
    case 'pilot':
      rail(-193, -105, 35, true)
      break
    case 'scrim':
      out(92, 166, -103, 39)
      break
    case 'fishtrap':
      rail(91, 176, 33, true)
      break
    case 'reed':
      rail(-186, -95, 28)
      break
    case 'garden':
      rail(73, 189, 32)
      break
    case 'wool':
      out(-102, -171, -105, 48)
      rail(114, 190, 29)
      break
    case 'terrarium':
      pier(-117, -184, -70)
      break
    case 'glassworks':
      out(-115, -183, -141, 56, 'metal')
      break
    case 'archive':
      pier(-69, -164, -114)
      break
    case 'mosaic':
      pier(-96, -190, -178)
      pier(99, 181, -159)
      break
    case 'sorting':
      wire(-61, -149, -142, 70)
      break
    case 'dispatch':
      rail(96, 172, 21, true)
      break
    case 'hangar':
      out(-92, -171, -154, 66, 'metal')
      break
    case 'gantry':
      rail(81, 173, 25)
      break
    case 'ticket':
      wire(101, 167, -177, 93)
      break
    case 'diner':
      out(-114, -189, -118, 25, 'metal')
      break
    case 'seed':
      out(117, 169, -89, 31)
      break
    case 'pit':
      pier(-82, -175, -159)
      break
    case 'bazaar':
      rail(-166, -106, 23)
      break
    case 'well':
      pipe(57, 134, -104, 10)
      break
    case 'pump':
      pipe(127, 181, -93, 10)
      pipe(-111, -159, -54)
      break
    case 'steam':
      pipe(-88, -154, -79)
      break
    case 'barrel':
      pipe(77, 157, -142, 6)
      break
    case 'assay':
      pier(-71, -158, -119)
      break
    case 'loft':
      wire(56, 145, -129, 77)
      break
    case 'foundry':
      pipe(-96, -153, -107, 11)
      pipe(83, 166, -63)
      break
    case 'winder':
      out(-86, -158, -108, 32, 'metal')
      break
    case 'keel':
      break // The sides of the hull are already buried in the silt.
    case 'belfry':
      pier(71, 174, -118)
      pier(-82, -149, -73)
      break
    case 'cistern':
      pipe(93, 157, -129, 8)
      break
    case 'silk':
      out(112, 179, -86, 42)
      break
    case 'mycelium':
      break // Stems grow directly out of the exposed bank.
    case 'negative':
      out(83, 162, -104, 28, 'metal')
      break
    case 'cinema':
      out(-116, -186, -104, 15, 'metal')
      break
    case 'organ':
      pier(92, 175, -158)
      pier(-103, -165, -85)
      break
    case 'press':
      wire(104, 175, -180, 107)
      break
    case 'stacks':
    case 'fold':
    case 'binding':
    case 'rubber':
      break // Paper edges, below.
  }
}
