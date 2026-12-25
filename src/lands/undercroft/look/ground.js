import { earth, masonry, timber } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { parts, scattered } from './house.js'

// What she walks on. All of it is lilac and grey with a pale edge; only wood is warm.
export const deep = '#16142c'

const mod = (a, n) => ((a % n) + n) % n
const tones = (list) => list.map((one) => tint(one))

// Under the streets lies what stood there before: whole houses in the earth, so dark that nobody looks for a
// way in. They thin out downwards, and in the lowest rows there are none.
const lost = scattered({ size: 208, share: 0.62, salt: 11 })
const [wall, shade, light, line, glass] = tones(['#1d1a36', '#1a1731', '#272244', '#121028', '#0f0d22'])
const sunk = { [parts.wall]: wall, [parts.shade]: shade, [parts.light]: light, [parts.line]: line }
sunk[parts.glass] = sunk[parts.lit] = glass
sunk[parts.roof] = shade
sunk[parts.tile] = line

function buried(material) {
  const dark = tint(deep)
  const { tone } = material
  return {
    ...material,
    tone(x, y, up, down, across) {
      const own = tone(x, y, up, down, across)
      if (own !== dark || Math.min(up, down, across) < 20) return own
      return sunk[lost(x, y)] ?? dark
    },
  }
}

const soil = buried(
  earth({
    floor: ['#f0dccb', '#b59aa8', '#86708c', '#5d4c6e', '#3f3353', '#2a2342'],
    floorDepths: [2, 4, 8, 14, 21, 30],
    roof: ['#6b5876', '#463859', '#2c2443', '#1f1a35'],
    roofDepths: [2, 7, 14, 22],
    side: ['#86708c', '#54456a', '#352b4c', '#221c38'],
    sideDepths: [2, 6, 13, 22],
    deep,
    joint: '#3f3353',
    every: 17,
    fleck: '#fff3bb',
    stones: ['#100e22', '#211c39', '#322a4b', '#463b60'],
  }),
)

// The streets of the town: round cobbles, one row on the other, and rubble of them where a street broke.
function cobbles({ built }) {
  const c = tones(['#1b1c38', '#34304f', '#514a68', '#6f6680', '#918799', '#cfc0c6', '#f4e3d2'])
  const dark = tint(deep)
  return {
    soft: !built,
    deep,
    stones: ['#100e22', '#211c39', '#34304f', '#514a68'],
    tone(x, y, up, down, across) {
      const inside = Math.min(up, down, across)
      const bend = built ? 0 : 4 * Math.sin(x * 0.05) + 3 * Math.sin(x * 0.13 + 1)
      const row = Math.floor((y - 4 + bend) / 8)
      const u = mod(x + mod(row, 2) * 6 + Math.floor(speck(row, 2, 4) * 4), 12)
      const v = mod(y - 4 + bend, 8)
      if (up === 0) return c[u === 0 || u === 11 ? 4 : 6]
      const which = speck(Math.floor((x + mod(row, 2) * 6) / 12), row, 8)
      if (inside > 14 + which * 22) return dark
      const corner = (u < 2 || u > 9) && (v < 2 || v > 5)
      if (v === 7 || u === 11 || corner) return c[0]
      const sunkIn = inside > 9 + which * 9 ? 1 : 0
      if (v < 2) return c[(up < 8 ? 5 : 4) - 2 * sunkIn]
      if (u < 3) return c[3 - sunkIn]
      return c[(which < 0.3 ? 1 : 2) - (sunkIn && which > 0.3 ? 1 : 0)]
    },
  }
}

// The head is one stone, polished by many hands. To the right of the ear its hair begins.
const hairline = 3560
function head() {
  const c = tones([
    '#fbeadb',
    '#cfc5d2',
    '#a9a0bd',
    '#857a9f',
    '#6c628a',
    '#544b72',
    '#3f3a5e',
    '#2a2544',
  ])
  const dark = tint(deep)
  return {
    soft: true,
    deep,
    tone(x, y, up, down, across) {
      if (up < 2) return c[up]
      const near = Math.min(up, across * 1.4)
      if (x > hairline + 6 * Math.sin(y * 0.07)) {
        // Strands, combed back and down.
        const s = y - (x - hairline) * 0.35 + 5 * Math.sin(x * 0.045) + 2 * Math.sin(x * 0.12)
        const n = mod(s, 9)
        if (near > 54 + n) return dark
        return n < 1.2 ? c[7] : n < 2.6 ? c[near < 16 ? 3 : 4] : c[near < 10 ? 5 : 6]
      }
      const soft = near + 9 * drift(x * 0.03, y * 0.04, 5)
      // It comes out of the dark: whoever looks at the hill sees only its skin.
      if (soft > 62) return dark
      return c[[9, 20, 30, 42, 54].filter((edge) => soft >= edge).length + 2]
    },
  }
}

/**
 * The stone over the ear of the head, as large as a mill wheel: turned grooves round its edge, and a cushion under
 * it. From inside the cave it is a ledge of old masonry. From the other end of the room it is half of a headphone.
 */
export const millstone = (() => {
  const c = tones([
    '#fbeadb',
    '#cfc5d2',
    '#a9a0bd',
    '#857a9f',
    '#6c628a',
    '#544b72',
    '#2a2544',
    '#3f6b70',
  ])
  return {
    deep,
    tone(x, y, up, down, across) {
      if (up === 0) return c[0]
      const inset = across + 0.35 * Math.min(up, 24 - up)
      if (up < 24 && inset < 1) return c[6]
      if (up < 3) return drift(x * 0.05, 1, 9) > 0.62 ? c[7] : c[1]
      if (up < 20)
        return c[
          up % 7 === 6 ? 5 : up % 7 === 0 ? 1 : speck(x >> 3, y >> 2, 4) < 0.08 ? 4 : across < 5 ? 2 : 3
        ]
      if (up < 24) return c[up === 23 ? 6 : 5]
      return c[mod(x, 9) < 1 || across < 1 ? 6 : 5]
    },
  }
})()

export const materials = {
  1: soil,
  // Plastered stone, the walls of all the houses.
  2: masonry({
    face: '#4a4368',
    light: '#675d85',
    rim: '#8d82a6',
    mortar: '#2a2544',
    worn: '#423b5f',
    cap: ['#fbe6d2', '#b8a6b8'],
    deep,
    course: 16,
    brick: 32,
    fade: 26,
  }),
  3: timber({
    face: '#74424c',
    light: '#a55d50',
    rim: '#ffd9a8',
    gap: '#2d1c38',
    dark: '#5a3546',
    nail: '#e69a63',
    deep: '#2b1c36',
    fade: 72,
  }),
  4: buried(cobbles({ built: false })),
  5: head(),
  6: cobbles({ built: true }),
}
