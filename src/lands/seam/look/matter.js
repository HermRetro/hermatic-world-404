import { drift, speck, tint } from '../../kit/paint/raster.js'
import { left, top } from '../place.js'
import { deep, gravel, ink, mix, paper, plaster, spines, water, wetDeep, wood } from './tones.js'

// What the ground is made of on both sides. Rock here is old paper, pressed: it lies in leaves.
const tones = (list) => Uint32Array.from(list, (one) => tint(one))
const within = (depths, n) => {
  const i = depths.findIndex((d) => n < d)
  return i < 0 ? depths.length : i
}

/** Rock with a rim to walk on and layer upon layer of paper in its inside. */
export function pressed({ rim, depths = [2, 5, 10, 17, 26], side, leaf, fold, dark }) {
  const skin = tones([...rim, dark])
  const edge = tones([...side, dark])
  const [leaves, folds, bottom] = [leaf, fold, dark].map((one) => tint(one))
  return {
    soft: true,
    deep: dark,
    tone(x, y, up, down, across) {
      const wave = 1.3 * Math.sin(x * 0.21) + 1.1 * Math.sin(x * 0.47 + 2) + 1.5 * Math.sin(x * 0.071)
      if (up < 28) {
        const lip = up < 2 ? up : up + wave + (up > 6 ? speck(x, 3) * 6 : 0)
        const n = within(depths, lip)
        if (n < depths.length) return skin[n]
      }
      const wall = Math.min(
        down + wave * 0.8,
        across + 2 * Math.sin(y * 0.13) + 1.4 * Math.sin(y * 0.41),
      )
      const n = within([2, 6, 13], wall)
      if (n < 3) return edge[n]
      // Leaves of paper: long flat lines that swell a little and break off.
      const level = y + 7 * drift(x * 0.011, y * 0.02, 4) + 2 * Math.sin(x * 0.013)
      const row = Math.floor(level / 9)
      const v = level - row * 9
      const there = drift(x * 0.021, row * 1.7, 8)
      if (v < 1 && there > 0.42) return there > 0.68 ? folds : leaves
      if (v < 2 && there > 0.8) return leaves
      return bottom
    },
  }
}

/** One matter, and another one inside some places of the land: `[[matter, c0, r0, c1, r1], ...]`. */
export function placed(usual, places) {
  const boxes = places.map(([one, c0, r0, c1, r1]) => [
    one,
    left + c0 * 16,
    top + r0 * 16,
    left + c1 * 16 + 16,
    top + r1 * 16 + 16,
  ])
  const at = (x, y) => boxes.find(([, a, b, c, e]) => x >= a && x < c && y >= b && y < e)?.[0] ?? usual
  return { ...usual, tone: (x, y, ...gaps) => at(x, y).tone(x, y, ...gaps) }
}

const spineTones = spines.map((one) =>
  [one, mix(one, wood.dark, 0.45), mix(one, paper.face, 0.3)].map((c) => tint(c)),
)
/** Which book stands at a place of a shelf: a number for it, and how far in from its left side. */
function bookAt(x, shelf, salt) {
  const cell = Math.floor(x / 11)
  const u = x - cell * 11
  const cut = 3 + Math.floor(speck(cell, shelf, salt) * 5)
  return u < cut ? [cell * 2, u, cut] : [cell * 2 + 1, u - cut, 11 - cut]
}

/** A bookcase one can stand on. Where it is only one square thick it is a board. */
export function bookcase() {
  const [rim, gold, light, face, shade, dark] = tones([
    wood.rim,
    wood.gold,
    wood.light,
    wood.face,
    wood.shade,
    wood.dark,
  ])
  return {
    soft: false,
    deep,
    tone(x, y, up, down, across) {
      if (up < 1) return rim
      if (up < 3) return gold
      const thin = up + down < 19
      if (thin || up < 7) {
        if (down < 2) return dark
        if (up === 3) return light
        if (thin && x % 48 === 0) return dark
        return drift(x * 0.07, y * 0.5, 5) > 0.62 ? shade : face
      }
      if (across < 4) return across === 0 ? light : across === 3 ? dark : face
      // The bottom board, where one can look under it.
      if (down < 5) return down < 1 ? dark : down === 4 ? light : face
      const v = (((y - 4) % 20) + 20) % 20
      const shelf = Math.floor((y - 4) / 20)
      if (v > 16) return v === 17 ? light : v === 18 ? face : dark
      const [book, u, wide] = bookAt(x, shelf, 3)
      const tall = 9 + Math.floor(speck(book, shelf, 6) * 6)
      if (v < 17 - tall) return dark
      const [a, b, c] = spineTones[Math.floor(speck(book, shelf, 9) * spineTones.length)]
      if (u === wide - 1) return b
      if (v === 17 - tall) return c
      if (v === 12 && speck(book, shelf, 2) > 0.5) return gold
      return u === 0 && wide > 3 ? c : a
    },
  }
}

/** Oak with drawers: desks, tables, cabinets. */
export function oak() {
  const [rim, gold, light, face, shade, dark, brass] = tones([
    wood.rim,
    wood.gold,
    wood.light,
    '#8a5545',
    '#5d3a40',
    wood.dark,
    paper.light,
  ])
  return {
    soft: false,
    deep,
    tone(x, y, up, down, across) {
      if (up < 1) return rim
      if (up < 4) return up === 3 ? dark : gold
      if (down < 2 || across < 1) return dark
      if (across < 4) return across === 1 ? light : face
      const v = (((y - 4) % 16) + 16) % 16
      const u = ((x % 32) + 32) % 32
      if (v < 2 || u < 1) return v === 0 || u === 0 ? dark : light
      if (v > 6 && v < 10 && u > 13 && u < 19) return v === 7 ? brass : v === 8 ? gold : dark
      return drift(x * 0.06, y * 0.42, 7) > 0.6 ? shade : face
    },
  }
}

/** The slope of a roof seen from the inside: boards on beams. */
export function rafters() {
  const [rim, light, face, shade, dark] = tones(['#c57351', '#73463f', '#54363f', '#432c3a', '#2a1c2e'])
  return {
    soft: false,
    deep,
    tone(x, y, up, down, across) {
      if (down < 2) return rim
      if (down < 5 || across < 3) return down === 4 ? dark : light
      const beam = ((x % 80) + 80) % 80
      if (beam < 12) return beam === 0 || beam === 11 ? dark : beam < 3 ? light : face
      if ((((y - 4) % 12) + 12) % 12 === 0) return dark
      return drift(x * 0.05, y * 0.4, 9) > 0.55 ? shade : face
    },
  }
}

/** Panes in brass, for the case in which the thin book is on display. */
export function glass() {
  const [brass, light, pane, glint, dark] = tones([wood.gold, wood.rim, '#2b4458', '#5f93a0', wood.dark])
  return {
    soft: false,
    deep,
    tone(x, y, up, down, across) {
      if (up < 1) return light
      if (up < 3 || down < 2 || across < 2) return brass
      if (up === 3 || across === 2) return dark
      const n = (((x + y) % 40) + 40) % 40
      return n < 3 || n === 6 ? glint : pane
    },
  }
}

/** Dressed stone, warm in the dry. */
export function ashlar({ rim, face, light, shade, joint, dark }) {
  const [a, b, f, l, s, j, d] = tones([rim[0], rim[1], face, light, shade, joint, dark])
  return {
    soft: false,
    deep: dark,
    tone(x, y, up, down, across) {
      if (up < 1) return a
      if (up < 3) return b
      const inside = Math.min(up, down, across)
      const row = Math.floor((y - 4) / 16)
      const v = (((y - 4) % 16) + 16) % 16
      const u = (((x + (row % 2) * 16) % 32) + 32) % 32
      const which = speck(Math.floor((x + (row % 2) * 16) / 32), row, 11)
      if (inside > 20 + which * 26) return d
      if (v === 15 || u === 31) return j
      if (v === 0) return inside > 14 ? s : l
      if (u === 0) return s
      return which > 0.72 || drift(x * 0.09, y * 0.12, 13) > 0.7 ? s : f
    },
  }
}

/** Books and loose leaves in a heap, softened by their own weight. */
export function returned() {
  const lit = spines.map((one) => tint(mix(one, paper.face, 0.15)))
  const low = spines.map((one) => tint(mix(one, deep, 0.45)))
  const [rim, page, shade, line, dark] = tones([paper.light, paper.face, paper.shade, '#5d4148', deep])
  return {
    soft: true,
    deep,
    tone(x, y, up, down, across) {
      if (up < 2) return up ? page : rim
      const inside = Math.min(up, down, across)
      if (inside > 40) return dark
      const tilt = Math.floor(6 * Math.sin(x * 0.023))
      const row = Math.floor((y + tilt) / 7)
      const v = y + tilt - row * 7
      const cell = Math.floor((x + row * 13) / 26)
      const u = x + row * 13 - cell * 26
      const n = Math.floor(speck(cell, row, 17) * spines.length)
      if (v === 0) return line
      if (u < 4) return v < 6 ? (inside > 22 ? shade : page) : line
      if (inside > 26) return v < 3 ? low[n] : dark
      return v === 1 ? lit[n] : inside > 13 ? low[n] : lit[n]
    },
  }
}

/** Cast plaster, painted once and worn. A seam from the mould runs down it. */
export function cast() {
  const [dark, shade, face, light] = tones(plaster)
  const inner = tint('#2c3450')
  const lost = left + 191 * 16
  return {
    soft: false,
    deep: wetDeep,
    tone(x, y, up, down, across) {
      if (up < 2) return light
      if (across < 2) return up < 6 ? light : face
      if (down < 2) return dark
      const u = ((x % 48) + 48) % 48
      const inside = Math.min(up, down, across)
      // Its last wall is lost in the rock it was set into.
      if (x > lost && across > 26 + 20 * drift(x * 0.06, y * 0.05, 24))
        return rocks.wet.tone(x, y, 99, 99, 99)
      if (u === 20) return inside > 24 ? shade : light
      if (u === 21) return shade
      const v = (((y - 4) % 16) + 16) % 16
      const row = Math.floor((y - 4) / 16)
      const w = (((x + (row % 2) * 12) % 24) + 24) % 24
      const worn = drift(x * 0.045, y * 0.05, 23)
      // The mason's joints were only painted on, and most of the paint has gone.
      if ((v === 15 || w === 23) && worn > 0.44) return worn > 0.62 ? dark : shade
      if (inside > 30) return worn > 0.6 ? dark : inner
      if (inside > 14) return worn > 0.5 ? shade : dark
      return worn > 0.36 ? face : shade
    },
  }
}

/** Pebbles, round and too pink. */
export function pebbles({ dim = 0 } = {}) {
  const [dark, low, mid, light, rim] = tones(gravel.map((one) => mix(one, wetDeep, dim)))
  const rock = tint(wetDeep)
  const cell = 8
  return {
    soft: true,
    deep: wetDeep,
    tone(x, y, up, down, across) {
      const inside = Math.min(up, down + 8, across)
      const fade = inside + 9 * drift(x * 0.05, y * 0.05, 31)
      if (fade > 46) return rock
      let best = 99
      let bx = 0
      let by = 0
      let who = 0
      const c = Math.floor(x / cell)
      const r = Math.floor(y / cell)
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const px = (c + i + 0.2 + 0.6 * speck(c + i, r + j, 41)) * cell
          const py = (r + j + 0.2 + 0.6 * speck(c + i, r + j, 42)) * cell
          const away = (x - px) * (x - px) + (y - py) * (y - py) * 1.5
          if (away >= best) continue
          best = away
          bx = x - px
          by = y - py
          who = speck(c + i, r + j, 43)
        }
      if (best > 17) return fade > 26 ? rock : dark
      const lit = bx + 1.4 * by
      if (fade > 34) return lit < 0 ? dark : rock
      if (fade > 20) return lit < -2 ? low : dark
      if (lit < -3.4) return up < 9 ? rim : light
      if (lit < 1.5) return who > 0.66 ? light : who < 0.2 ? low : mid
      return low
    },
  }
}

/** Grey filter foam, full of holes. */
export function foam() {
  const [rim, light, face, shade, hole] = tones(['#d5dcc8', '#a9b5a6', '#7b8790', '#56627a', '#2c3450'])
  return {
    soft: true,
    deep: '#3a4560',
    tone(x, y, up, down, across) {
      const inside = Math.min(up, down, across)
      if (up < 2) return rim
      const pores = drift(x * 0.26, y * 0.3, 51)
      if (pores > 0.76 && inside > 2) return hole
      if (pores > 0.7 && inside > 1) return shade
      if (inside < 3) return light
      return pores < 0.24 ? light : inside > 18 ? shade : face
    },
  }
}

/** A sea chest: boards and bands of brass. */
export function coffer() {
  const [rim, brass, face, light, dark] = tones(['#e6ddb8', '#c79a5e', '#5d4a50', '#7d6660', ink])
  return {
    soft: false,
    deep: wetDeep,
    tone(x, y, up, down, across) {
      if (up < 2) return rim
      if (down < 2 || across < 1) return dark
      if (across < 4 || (up > 18 && up < 22)) return up === 21 ? dark : brass
      const u = ((x % 40) + 40) % 40
      if (u > 17 && u < 22) return u === 21 ? dark : brass
      return (y - 4) % 8 === 7 ? dark : drift(x * 0.08, y * 0.4, 61) > 0.6 ? light : face
    },
  }
}

export const rocks = {
  dry: pressed({
    rim: ['#ffcc87', '#c57351', '#7d4a45', '#4a2f42', '#2e2038'],
    side: ['#9f514b', '#4a2f42', '#2a1d38'],
    leaf: '#2a2140',
    fold: '#3b2c4a',
    dark: deep,
  }),
  wet: pressed({
    rim: [water[6], water[5], water[3], '#1d4a5e', '#17304c'],
    side: [water[4], '#1d4a5e', '#16294a'],
    leaf: '#1a2a4c',
    fold: '#24406a',
    dark: wetDeep,
  }),
}
