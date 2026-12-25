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
// He has never cut it.
const beard = strands(['#33233f', '#54303f', '#7b4442', '#a65d4a', '#d08a5c', '#fff3bb'], {
  wide: 6,
  sway: 16,
  long: 0.034,
  fade: 26,
})
const skin = earth({
  floor: ['#fff3bb', '#ed965b', '#c57351', '#9f514b', '#7a3f49', '#5a2f4c', '#41234b'],
  floorDepths: [2, 6, 15, 27, 41, 58],
  roof: ['#9f514b', '#7a3f49', '#5a2f4c'],
  side: ['#c57351', '#9f514b', '#7a3f49'],
  deep: '#2b1a33',
  joint: '#9f514b',
  every: 40,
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
  1: earth({
    floor: ['#ffcc87', '#c57351', '#7a3f49', '#4a2742'],
    floorDepths: [2, 5, 11, 19],
    roof: ['#9f514b', '#5a2f4c', '#3a2040'],
    roofDepths: [2, 7, 15],
    side: ['#9f514b', '#5a2f4c', '#3a2040'],
    sideDepths: [2, 7, 13],
    deep: '#22132b',
    joint: '#4a2742',
    stones: ['#1a0f22', '#33203a', '#4a2f4a', '#6b4354'],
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
  4: earth({
    floor: ['#dcd58c', '#b3ab70', '#7d8a63', '#56685a', '#3d4a50'],
    floorDepths: [2, 5, 11, 19, 30],
    roof: ['#56685a', '#3d4a50', '#2b2f45'],
    side: ['#7d8a63', '#3d4a50', '#2b2f45'],
    deep: '#2b2f45',
    joint: '#56685a',
    every: 9,
    stones: ['#24273b', '#333c4a', '#3d4a50', '#56685a'],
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
