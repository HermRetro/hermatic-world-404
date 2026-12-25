import { earth, masonry, timber } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'

// What the burrows are made of. Rust and plum, lit from above in peach: warm in every room.

/**
 * Long strands side by side, every one of them round: a groove, a lit side, a side in shadow. `wide` is how
 * thick one is, `sway` how far they swing, and past `deep` pixels from the air all of it goes dark.
 */
function strands([deep, dark, base, mid, light, rim], { wide = 11, sway = 6, long = 0.021, fade = 0 }) {
  const c = [deep, dark, base, mid, light, rim].map((one) => tint(one))
  return {
    soft: true,
    deep,
    stones: null,
    tone(x, y, up, down, across) {
      if (up < 2) return c[up ? 4 : 5]
      const u = x + sway * Math.sin(y * long) + sway * 0.35 * Math.sin(y * long * 3.1 + x * 0.02)
      const n = Math.floor(u / wide)
      const v = u / wide - n
      const own = drift(n * 0.9, y * 0.018, 11)
      // One in five is a groove for a while, and the next one lies over it.
      const groove = speck(n, Math.floor((y + n * 31) / 90), 3) < 0.2
      let tone =
        v < 0.12 ? 0 : v < 0.3 ? (own > 0.5 ? 4 : 3) : v < 0.62 ? (own > 0.42 ? 3 : 2) : v < 0.85 ? 2 : 1
      if (groove && tone > 1) tone--
      if (down < 7) tone -= 1
      if (fade && up > fade) tone -= 1 + (up > fade * 1.9 ? 1 : 0)
      if (across < 2) tone = 1
      return c[Math.max(0, tone)]
    },
  }
}

const root = strands(['#2b1a33', '#3d2439', '#54303f', '#6d3b42', '#8d4c47', '#ffcc87'], {})
/**
 * Earth in layers: what was a garden once, then a street, then a garden again. They lie in long waves, close
 * enough in tone that only somebody who looks sees them. From row 60 on it is cooler.
 */
function soil(options) {
  const rock = earth({ ...options, stones: null })
  const dark = tint(options.deep)
  const layers = [
    ['#22132b', '#271630', '#1e1027', '#2a1932'],
    ['#1f132d', '#241834', '#1b1028', '#281b37'],
  ].map((tones) => tones.map((one) => tint(one)))
  const crumbs = tint('#38223f')
  return {
    ...rock,
    tone(x, y, up, down, across) {
      const tone = rock.tone(x, y, up, down, across)
      if (tone !== dark) return tone
      const v =
        y + 13 * Math.sin(x * 0.0113) + 6 * Math.sin(x * 0.031 + 1) + 34 * drift(x * 0.006, y * 0.004, 5)
      const n = Math.floor(v / 38)
      const into = v / 38 - n
      const cool = y > 644 + 16 * 60 + 40 * drift(x * 0.01, 2, 6) ? 1 : 0
      // Between two of them lie crumbs, for a while.
      if (into < 0.06 && drift(x * 0.02, n, 8) > 0.55 && speck(x >> 1, n, 9) < 0.5) return crumbs
      return layers[cool][Math.floor(speck(n, 3, 12) * 4)]
    },
  }
}

// He has never cut it.
const beard = strands(['#33233f', '#54303f', '#7b4442', '#a65d4a', '#d08a5c', '#fff3bb'], {
  wide: 6,
  sway: 16,
  long: 0.034,
  fade: 40,
})
const skin = earth({
  floor: ['#fff3bb', '#ed965b', '#d08256', '#c57351', '#b0624e', '#9f514b'],
  floorDepths: [2, 6, 13, 24, 38, 56],
  roof: ['#9f514b', '#7a3f49', '#5a2f4c'],
  side: ['#8d4a4a'],
  sideDepths: [1],
  deep: '#8d4a4a',
  joint: '#c57351',
  every: 400,
  stones: null,
})

// Under all the rooms the same stuff is somebody's face, and to the right of his ear it is a beard.
const [face, chin] = [644 + 16 * 80, -3280 + 16 * 19]
const bark = {
  ...root,
  tone(x, y, up, down, across) {
    if (y < face) return root.tone(x, y, up, down, across)
    const edge = chin + 9 * Math.sin(y * 0.06) + 4 * Math.sin(y * 0.19)
    return (x < edge ? skin : beard).tone(x, y, up, down, across)
  },
}

/**
 * A blanket so old that moss grows on it. Under the moss one sees what it was: patches, sewn by hand, some of
 * them darned.
 */
function quilt(options) {
  const moss = earth({ ...options, stones: null })
  const dark = tint(options.deep)
  const patches = ['#2b2f45', '#30364a', '#352f48', '#2a3848'].map((one) => tint(one))
  const [stitch, hem] = ['#56685a', '#20243a'].map((one) => tint(one))
  const [wide, tall] = [62, 46]
  return {
    ...moss,
    tone(x, y, up, down, across) {
      const tone = moss.tone(x, y, up, down, across)
      if (tone !== dark) return tone
      // It lies in folds over him.
      const v = y + 7 * Math.sin(x * 0.021) + 3 * Math.sin(x * 0.053)
      const r = Math.floor(v / tall)
      const u = x + 5 * Math.sin(y * 0.03) + (r % 2 ? 23 : 0)
      const c = Math.floor(u / wide)
      const [a, b] = [Math.floor(u - c * wide), Math.floor(v - r * tall)]
      const edge = Math.min(a, wide - 1 - a, b, tall - 1 - b)
      if (edge === 0) return hem
      if (edge === 3) return (a + b) % 7 < 4 ? stitch : patches[0]
      const kind = Math.floor(speck(c, r, 41) * 7)
      const own = patches[kind % 4]
      const other = patches[(kind + 2) % 4]
      if (kind === 5) return a % 12 < 5 ? other : own
      if (kind === 6) return Math.abs((a % 16) - 8) + Math.abs((b % 16) - 8) < 4 ? other : own
      if (kind === 4) return (a >> 3) % 2 === (b >> 3) % 2 ? other : own
      return own
    },
  }
}

/** Knitting: rows of small hearts, a rib along every edge. */
function knitted() {
  const [gap, dark, rust, warm, cream] = ['#3b2434', '#694459', '#9f514b', '#c57351', '#fff3bb'].map(
    (one) => tint(one),
  )
  return {
    soft: true,
    deep: '#694459',
    stones: null,
    tone(x, y, up) {
      const row = Math.floor(y / 6)
      const u = ((x % 8) + 8) % 8
      const v = ((y % 6) + 6) % 6
      const arm = Math.abs(u - 3.5) - 0.5
      if (up < 1) return cream
      if (v < arm - 0.2 || v > arm + 3.4) return gap
      const band = ((row % 14) + 14) % 14
      if (up < 7) return v < arm + 1.5 ? cream : warm
      if (band === 3 || band === 5) return cream
      return band > 8 ? (v < arm + 1.5 ? warm : rust) : v < arm + 1.5 ? rust : dark
    },
  }
}

export const materials = {
  1: soil({
    floor: ['#ffcc87', '#c57351', '#7a3f49', '#4a2742'],
    floorDepths: [2, 5, 11, 19],
    roof: ['#9f514b', '#5a2f4c', '#3a2040'],
    roofDepths: [2, 7, 15],
    side: ['#9f514b', '#5a2f4c', '#3a2040'],
    sideDepths: [2, 7, 13],
    deep: '#22132b',
    joint: '#4a2742',
  }),
  2: masonry({
    face: '#6d3945',
    light: '#9f514b',
    rim: '#c57351',
    mortar: '#2b1a30',
    worn: '#452b3e',
    deep: '#24142c',
    fade: 40,
  }),
  3: timber({
    face: '#6d3945',
    light: '#9f514b',
    gap: '#2b1a30',
    dark: '#452b3e',
    deep: '#24142c',
  }),
  // His blanket.
  4: quilt({
    floor: ['#dcd58c', '#b3ab70', '#7d8a63', '#56685a', '#3d4a50'],
    floorDepths: [2, 5, 11, 19, 30],
    roof: ['#56685a', '#3d4a50', '#2b2f45'],
    side: ['#7d8a63', '#3d4a50', '#2b2f45'],
    deep: '#2b2f45',
    joint: '#56685a',
    every: 9,
  }),
  5: bark,
  6: knitted(),
}

/** Where it peeps out, what was built here before: swept brick with narrow joints. */
export const oldBrick = masonry({
  face: '#6d3945',
  light: '#8d4c47',
  rim: '#8d4c47',
  mortar: '#41234b',
  worn: '#5f3444',
  deep: '#2b1a33',
  course: 8,
  brick: 14,
})

/** The sheet of a bed that somebody has made. */
export const linen = earth({
  floor: ['#fff3bb', '#e0cfa8', '#b9a08c', '#8d6f74', '#694459'],
  floorDepths: [3, 9, 16, 26, 40],
  roof: ['#8d6f74', '#694459', '#54303f'],
  side: ['#b9a08c', '#8d6f74', '#694459'],
  deep: '#54303f',
  joint: '#b9a08c',
  every: 31,
  stones: null,
})
