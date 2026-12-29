import { across, block, corner, down } from '../lattice.js'
import { backOf, coarse, coarse1 } from '../rooms/index.js'
import { wallDots } from './pictures.js'
import { speck, tint } from '../../kit/paint/raster.js'
import { bandAt, kindOf } from './inside.js'
import { mix } from './tones.js'

// The hill as nobody has lit it: every block a wash of the average colour of what is really there. So a dot
// that does not fit into its row is always something: a bottle, a boot, an old wall.

// From the open inwards: [lit from above, the face to the west, the face to the east, one in, two in, three in],
// and the stripe one walks on.
const matters = {
  '#': {
    top: ['#a9a25a', '#9c9853', '#b3a75f'],
    west: '#8d7d4c',
    east: '#4c5a3c',
    in: ['#6d7146', '#4b573d', '#33443a'],
    rim: '#e2d587',
  },
  '&': {
    top: ['#a97a5b', '#9a6c56', '#b0805a'],
    west: '#6b4d58',
    east: '#77575a',
    in: ['#5d4a55', '#46394f', '#332f49'],
    rim: '#ffcc87',
  },
  '@': {
    top: ['#4f8f97', '#46838f', '#5b9c9d'],
    west: '#2a5670',
    east: '#2f6076',
    in: ['#285069', '#1f3f5c', '#19324f'],
    rim: '#b9ece0',
  },
  '=': {
    top: ['#6fb6bd', '#7fc3c4', '#e0a583'],
    west: '#4c9cab',
    east: '#2f7f97',
    in: ['#2f7f97', '#24607f', '#1c4a6b'],
    rim: '#f2fbef',
  },
  '%': {
    top: ['#c57351', '#b9674d', '#cf7f58'],
    west: '#9f514b',
    east: '#8c4748',
    in: ['#7d3f47', '#5d3042', '#41283f'],
    rim: '#ffcc87',
  },
}
matters['+'] = { ...matters['%'], top: ['#d9b184'], rim: '#fff3bb' }

const solid = (sign) => sign in matters

/** Colours of all blocks of one of the two coarse maps, with a lighter edge above and to the left. */
function painting(map, shift) {
  const at = (col, row) =>
    map[Math.max(0, Math.min(down - 1, row)) * 2][Math.max(0, Math.min(across * 2 - 1, col * 2 + shift))]
  const open = (col, row) => !solid(at(col, row))
  // How many blocks it is to the open air, corners counting as sides.
  const deep = (col, row) => {
    for (let n = 1; n < 4; n++)
      for (let r = -n; r <= n; r++)
        for (let c = -n; c <= n; c++)
          if (Math.max(Math.abs(c), Math.abs(r)) === n && open(col + c, row + r)) return n - 1
    return 3
  }
  const face = new Uint32Array(across * down)
  const light = new Uint32Array(across * down)
  const rim = new Uint32Array(across * down)
  const lower = new Uint32Array(across * down)
  for (let row = 0; row < down; row++)
    for (let col = 0; col < across; col++) {
      const i = row * across + col
      const sign = at(col, row)
      if (!solid(sign)) continue
      const own = matters[sign]
      const n = deep(col, row)
      const chance = speck(col, row, 11)
      let tone
      if (open(col, row - 1)) tone = own.top[Math.floor(chance * own.top.length)]
      else if (open(col - 1, row)) tone = own.west
      else if (open(col + 1, row)) tone = own.east
      else {
        const kind = kindOf(col, row, n)
        const band = bandAt(corner[0] + col * block + 16, corner[1] + row * block + 16, sign)
        tone = n < 3 ? mix(own.in[n], band, n * 0.3) : band
        if (kind) tone = mix(tone, kind.average, 0.75)
        else tone = mix(tone, own.in[Math.min(n, 2)], chance * 0.35)
      }
      face[i] = tint(tone)
      light[i] = tint(mix(tone, own.rim, 0.15))
      lower[i] = tint(mix(tone, '#241f3d', 0.26))
      rim[i] = tint(own.rim)
    }
  return { face, light, rim, lower }
}

const lazily = (make) => {
  let made
  return () => (made ??= make())
}
const paintings = [lazily(() => painting(coarse, 0)), lazily(() => painting(coarse1, 1))]

/** The rock of a coarse page. */
export function dots(shift) {
  const left = corner[0] + shift * 16
  return {
    soft: false,
    deep: '#11172f',
    tone(x, y, up) {
      const { face, light, rim, lower } = paintings[shift]()
      const [col, row] = [Math.floor((x - left) / block), Math.floor((y - corner[1]) / block)]
      const i = row * across + col
      const [u, v] = [x - left - col * block, y - corner[1] - row * block]
      if (up < 2) return rim[i]
      const tooth = ((u >> 2) + col * 3 + row) % 8
      if (up < 8 + (tooth === 3 ? 4 : 0)) return up < 4 || tooth % 4 === 2 ? light[i] : face[i]
      if (up < 14 + (tooth % 3) * 4) return (tooth === 1 || tooth === 6) && up > 11 ? light[i] : face[i]
      if (up < 35) return lower[i]
      const mark = ((u >> 2) * 7 + (v >> 2) * 13 + i * 11) % 53
      if (mark === 3 || mark === 7) return light[i]
      return v === 0 || u === 0 ? light[i] : face[i]
    },
  }
}

/**
 * The walls behind the open in a coarse page: four near tones in whole blocks, no lines at all, and here and
 * there a picture, see `pictures.js`. `walls` are all walls by name; which one it is depends on the block
 * and not on the room, so that they meet on a block line.
 */
export function haze(walls, shift) {
  const own = Object.fromEntries(
    Object.entries(walls).map(([name, tones]) => [
      name,
      { inks: tones.map((one) => tint(one)), dotAt: wallDots(name) },
    ]),
  )
  const left = corner[0] + shift * 16
  return {
    tone(x, y, gap) {
      const [col, row] = [Math.floor((x - left) / block), Math.floor((y - corner[1]) / block)]
      const { inks, dotAt } = own[backOf(col, row)]
      const dot = dotAt(col, row, gap)
      if (dot) return tint(dot)
      const [u, v] = [x - left - col * block, y - corner[1] - row * block]
      // The gap in the middle of the block, whichever of its pixels is asked.
      const near = gap + Math.max(16 - u, u - 16, 16 - v, v - 16, 0) < 34 ? 0 : 1
      const soft = speck(col >> 1, row >> 1, 21) * 0.6 + speck(col, row, 22) * 0.6
      return inks[Math.min(inks.length - 1, near + Math.floor(soft * (inks.length - 1)))]
    },
  }
}
