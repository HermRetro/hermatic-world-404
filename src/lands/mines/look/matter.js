import { earth, plate, timber } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'

// What the mines are made of: black rock with a cold light along its edges, and in it whatever has rung here
// before. Around every nodule the stone has kept the rings, fainter from one to the next.
const deep = '#0a0e20'

const [cellX, cellY] = [148, 116]
const kept = ['#151a36', '#1c2246', '#251f45', '#34264f'].map((one) => tint(one))
const [pip, spark, bed] = ['#694aa0', '#8f62b8', '#121730'].map((one) => tint(one))

// The nodule whose rings reach this pixel, looked for in the few cells around it.
function rung(x, y, often) {
  const [col, row] = [Math.floor(x / cellX), Math.floor(y / cellY)]
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const [c, r] = [col + i, row + j]
      if (speck(c, r, 41) > often) continue
      const u = (c + 0.2 + 0.6 * speck(c, r, 42)) * cellX - x
      const v = ((r + 0.2 + 0.6 * speck(c, r, 43)) * cellY - y) * 1.25
      const far = Math.sqrt(u * u + v * v) + 3 * drift(x * 0.05, y * 0.05, 5)
      const reach = 26 + 46 * speck(c, r, 44)
      if (far > reach) continue
      if (far < 5) return far < 2.4 ? spark : pip
      // Dashes, as every ring here is made of them.
      const n = Math.floor(far / 9)
      const turn = Math.atan2(v, u) * (n + 1) * 1.6
      if (far % 9 > 1.6 || Math.sin(turn * 2 + n) < -0.35) return 0
      return kept[Math.max(0, 3 - Math.floor((far / reach) * 4))]
    }
  return 0
}

/** Rock that remembers. `often` is how many of the cells hold a nodule. */
function rock(options, often) {
  const crust = earth({ deep, stones: null, ...options })
  const inside = tint(deep)
  return {
    ...crust,
    tone(x, y, up, down, across) {
      const plain = crust.tone(x, y, up, down, across)
      if (plain !== inside) return plain
      const ring = rung(x, y, often)
      if (ring) return ring
      // Beds that dip to the east, each broken off somewhere.
      const line = y - x * 0.22 + 9 * Math.sin(x * 0.011)
      const n = Math.floor(line / 34)
      const along = drift(x * 0.02, n * 7, 9)
      return line - n * 34 < 1 && along > 0.55 ? bed : inside
    },
  }
}

// The heart: long smooth faces, leaning a little, under a black skin whose cracks are lit from inside.
const heart = {
  soft: false,
  deep: '#12132b',
  tone(x, y, up, down, across) {
    const u = x + y * 0.11
    const n = Math.floor(u / 37)
    const v = u - n * 37
    if (up < 2) return tint(up ? '#41306e' : '#8f62b8')
    if (across < 2) return tint('#41306e')
    if (v < 1.5) return tint('#2a1f48')
    return tint(v < 12 ? '#1a1838' : v > 30 ? '#0e1024' : '#141430')
  },
}

export const materials = {
  1: rock(
    {
      floor: ['#a9a2c0', '#605878', '#3a3656', '#262a4c', '#1a2140', '#11172f'],
      floorDepths: [2, 5, 9, 15, 23, 32],
      roof: ['#3a3656', '#262a4c', '#1a2140', '#11172f'],
      roofDepths: [2, 6, 13, 22],
      side: ['#605878', '#2d2c4e', '#1a2140', '#11172f'],
      sideDepths: [2, 6, 13, 22],
      joint: '#262a4c',
      every: 23,
      fleck: '#d9b8f2',
    },
    0.42,
  ),
  2: timber({
    face: '#5a3142',
    light: '#8a4650',
    rim: '#ffcc87',
    gap: '#1c1429',
    dark: '#472a3c',
    nail: '#c57351',
    deep,
    fade: 30,
  }),
  3: plate({
    face: '#3a3656',
    light: '#605878',
    rim: '#d6c6d2',
    seam: '#11172f',
    dark: '#2c2b4b',
    deep,
    across: 32,
    fade: 26,
  }),
  // Ore, wherever something that rings has stood for long.
  4: rock(
    {
      floor: ['#d9b8f2', '#8f62b8', '#694459', '#41306e', '#2a1f48', '#17162f'],
      floorDepths: [2, 5, 9, 17, 27, 38],
      roof: ['#694aa0', '#41306e', '#2a1f48', '#17162f'],
      roofDepths: [2, 7, 16, 26],
      side: ['#8f62b8', '#41306e', '#2a1f48', '#17162f'],
      sideDepths: [2, 7, 16, 26],
      joint: '#694aa0',
      every: 11,
      fleck: '#fff3bb',
    },
    0.85,
  ),
  // Felt moss, as thick as a mattress. No ring has ever got into it.
  5: earth({
    floor: ['#9cc4a4', '#6f9a86', '#4b776a', '#35605a', '#28494a', '#1f3a3a'],
    floorDepths: [3, 8, 15, 24, 35, 48],
    roof: ['#4b776a', '#2f5550', '#1f3a3a', '#16282f'],
    roofDepths: [5, 13, 24, 38],
    side: ['#6f9a86', '#35605a', '#1f3a3a', '#16282f'],
    sideDepths: [4, 12, 24, 38],
    deep: '#101c28',
    joint: '#28494a',
    every: 6,
    fleck: '#d5f2dc',
    stones: null,
  }),
  6: heart,
}
