import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { smooth, trailing } from '../../lands/kit/behind/marks.js'
import { drift, speck } from '../../lands/kit/paint/raster.js'
import { blend } from './palettes.js'
import { enclosed } from './sky.js'

const { round, sin, min } = Math
export const level = 192
export const span = 864
const half = span / 2
const bankTop = 142
const depth = 392

// The painted districts are cache windows onto the same terrain. The profile,
// colour and water's edge depend on position along the road. No feature has
// to stand in front of a tile boundary for the two halves to meet.
function geology(p, west, east) {
  return (i, x) => {
    const [a, b, u] = i < 0 ? [west, p, i + half] : [p, east, i - half]
    const edge = a === b ? 0 : smooth(0.5 + u / 440)
    const tone = (key) => (edge === 0 ? a[key] : edge === 1 ? b[key] : blend(a[key], b[key], edge))
    const weight = (test) => Number(test(a)) * (1 - edge) + Number(test(b)) * edge
    const bank = (speck(a.seed, b.seed) - 0.5) * 145
    const width = 107 + speck(b.seed, a.seed) * 101
    const shore = smooth(0.5 + (u - bank + 26 * (drift(x * 0.029, 7) - 0.5)) / (width * 2))
    const lake = a.water === b.water ? Number(a.water) : a.water ? 1 - shore : shore
    return { tone, weight, lake }
  }
}

export function landforms(p, west, east, origin, from, to, row, skylight = null) {
  const field = geology(p, west, east)
  const width = to - from
  const ceiling = enclosed(p) || enclosed(west) || enclosed(east)
  const dry = !p.water || !west.water || !east.water
  const rock = ceiling ? canvas(width, 215) : null
  const floor = dry ? canvas(width, depth - bankTop) : null
  const roof = rock && brush(rock.getContext('2d'), p.seed + 674)
  const ground = floor && brush(floor.getContext('2d'), p.seed + 746)
  const water = []
  let start = null
  for (let i = from; i < to; i++) {
    const x = origin + i
    const u = i - from
    const { tone, weight, lake } = field(i, x)
    // Keep the water continuous under the bank. A single irregular, oblique
    // contour exposes more of the reflection as the shore recedes.
    if (lake > 0 && start === null) start = u
    if (!lake && start !== null) {
      water.push([start, u])
      start = null
    }
    if (roof) {
      const cover = weight(enclosed) * (skylight ? 1 - skylight(i) : 1)
      if (cover > 0) {
        const near = tone('near')
        const y = round(
          101 +
            sin(x * 0.024) * 7 +
            4 * sin(x * 0.067) +
            8 * drift(x * 0.09, row, 38) +
            speck(x, 81) * 4 -
            119 * (1 - cover) ** 1.7,
        )
        if (y > 0) {
          const lip = round(20 + 8 * sin(x * 0.026) + drift(x * 0.023, row, 41) * 17)
          if (y > lip) roof.d(near, u, lip, 1, y - lip)
          if (y > lip && speck(x, row, 63) < 0.038)
            trailing(roof, u, y - 5, 8 + speck(x, 13) * 39, near, tone('mid'))
        }
      }
    }
    if (!ground || lake >= 1) continue
    const { d } = ground
    const mid = tone('mid'),
      near = tone('near')
    const cloud = weight((p) => p.country === 'clouds')
    const ridge = blend(near, mid, 0.48)
    const contour =
      165 + 20 * drift(x * 0.006, row, 38) + 6 * drift(x * 0.034, row, 83) + sin(x * 0.02) * 3
    const y = round(min(190, contour) + cloud * 37 + 224 * lake ** 2.55)
    const lip = round(
      205 +
        16 * drift(x * 0.012, row, 42) +
        6 * drift(x * 0.048, row, 8) +
        sin(x * 0.019) * 8 +
        195 * lake ** 1.85,
    )
    if (y < depth) {
      d(ridge, u, y - bankTop, 1, depth - y)
      if (lake > 0.28 && y >= level - 2 && speck(x, row, 9) > 0.43) {
        d(mid, u, y - bankTop, 1, 3)
        if (speck(x, 74) > 0.7) d(tone('haze') + '80', u, y - bankTop - 1, 2)
      }
    }
    if (lip < depth) d(near, u, lip - bankTop, 1, depth - lip)
  }
  if (start !== null) water.push([start, width])
  return { rock, floor, water, offset: from + half }
}

export function bank(ctx, tile, x, y, roofY) {
  if (tile.floor) ctx.drawImage(tile.floor, x + tile.offset, y + bankTop)
  if (tile.rock) ctx.drawImage(tile.rock, x + tile.offset, roofY - 88)
}
