import { tint, speck, drift } from './raster.js'

// A material says how ground looks from its open edges inwards. Every edge has
// its own run of tones, from the rim to the dark in the middle.
const run = (tones, depths) => {
  const line = new Uint32Array(64)
  const last = depths.at(-1)
  for (let i = 0; i < line.length; i++) {
    const n = depths.findIndex((d) => i < d)
    line[i] = n < 0 ? 0 : tint(tones[n])
  }
  return { line, last }
}

const wave = (x, a, b, c) =>
  a * Math.sin(x * 0.24) + b * Math.sin(x * 0.51 + 2) + c * Math.sin(x * 0.083)

/**
 * Earth or rock. The floor carries light, walls and roofs only an outline.
 * Rims may be grass, moss, snow or bare stone: they are only colours here, and
 * what grows on them is planted later.
 */
export function earth({
  floor = ['#ffcc87', '#bf7161', '#555073', '#3a3656'],
  floorDepths = [2, 4, 10, 17],
  roof = ['#a25e56', '#533951', '#302743'],
  roofDepths = [2, 7, 15],
  side = ['#654257', '#3a3455', '#262746'],
  sideDepths = [2, 7, 12],
  deep = '#11172f',
  joint = '#3a3656',
  every = 12,
  fleck = '#fff3bb',
  stones = ['#11172f', '#242644', '#3a3656', '#555073'],
} = {}) {
  const top = run(floor, floorDepths)
  const under = run(roof, roofDepths)
  const edge = run(side, sideDepths)
  const dark = tint(deep)
  const seam = tint(joint)
  const spot = tint(fleck)
  return {
    soft: true,
    deep,
    stones,
    tone(x, y, up, down, across) {
      const lip = up + wave(x, 1.2, 1, 1.4) - 1 + (up > 5 ? speck(x, 3) * 5 : speck(x, 4) * 0.9)
      if (lip < top.last) {
        if (up === 0 && x % 19 === 0) return spot
        const n = Math.max(0, Math.round(lip))
        if (up > 4 && up < 11 && ((x % every) + every) % every === 0) return seam
        return top.line[n] || dark
      }
      const hang = down + wave(x + 40, 1.3, 1, 1.8)
      if (hang < under.last) return under.line[Math.max(0, Math.round(hang))] || dark
      const wall = across + 2 * Math.sin(y * 0.13) + 1.6 * Math.sin(y * 0.39 + x * 0.02)
      if (wall < edge.last) return edge.line[Math.max(0, Math.round(wall))] || dark
      return dark
    },
  }
}

/** Courses of cut stone or brick, lit from above, with a worn face here and there. */
export function masonry({
  face = '#463148',
  light = '#714052',
  rim = '#ad6059',
  mortar = '#191934',
  worn = '#30243c',
  cap = ['#ffcc87', '#bf7161'],
  deep = '#151532',
  course = 8,
  brick = 16,
  fade = 34,
} = {}) {
  const c = [face, light, rim, mortar, worn, deep].map((one) => tint(one))
  const lid = cap.map((one) => tint(one))
  return {
    soft: false,
    deep,
    tone(x, y, up, down, across) {
      if (up < 2) return lid[Math.min(up, lid.length - 1)]
      const inside = Math.min(up, down, across)
      const row = Math.floor((y - 4) / course)
      const v = (((y - 4) % course) + course) % course
      const shift = row % 2 ? brick >> 1 : 0
      const u = (((x + shift) % brick) + brick) % brick
      if (v === course - 1 || u === brick - 1) return c[3]
      const which = speck(Math.floor((x + shift) / brick), row, 7)
      // Deep inside a wall the pattern sinks into the dark.
      if (inside > fade * (0.6 + 0.8 * which)) return c[5]
      if (which < 0.16) return c[4]
      if (v === 0 && which > 0.3) return inside > fade * 0.5 ? c[1] : c[2]
      if (u < 4 && which > 0.6) return c[1]
      return inside > fade * 0.6 ? c[4] : c[0]
    },
  }
}

/** Planks laid along their length, with nail heads and a grain. */
export function timber({
  face = '#6d3945',
  light = '#9f514b',
  rim = '#ffcc87',
  gap = '#2a1c33',
  dark = '#4b2a3d',
  nail = '#ffcc87',
  deep = '#1b1730',
  board = 8,
  fade = 60,
} = {}) {
  const c = [face, light, rim, gap, dark, nail, deep].map((one) => tint(one))
  return {
    soft: false,
    deep,
    tone(x, y, up, down, across) {
      const row = Math.floor((y - 4) / board)
      const v = (((y - 4) % board) + board) % board
      const shift = Math.floor(speck(row, 1, 5) * 48)
      const u = (((x + shift) % 48) + 48) % 48
      if (Math.min(up, down, across) > fade) return c[6]
      if (v === board - 1 || u === 47) return c[3]
      if (up === 0) return c[2]
      if ((u === 2 || u === 44) && v === 3) return c[5]
      if (v === 0) return c[1]
      if (drift(x * 0.09, row * 5 + v * 0.6, 9) > 0.66) return c[4]
      return c[0]
    },
  }
}

/** Riveted plate. */
export function plate({
  face = '#3c4a66',
  light = '#5b7590',
  rim = '#a9d3d8',
  seam = '#1a2140',
  dark = '#2c3654',
  deep = '#151c38',
  across: span = 32,
  fade = 48,
} = {}) {
  const c = [face, light, rim, seam, dark, deep].map((one) => tint(one))
  return {
    soft: false,
    deep,
    tone(x, y, up, down, side) {
      if (up === 0) return c[2]
      if (Math.min(up, down, side) > fade) return c[5]
      const u = ((x % span) + span) % span
      const v = (((y - 4) % 16) + 16) % 16
      if (u === 0 || v === 15) return c[3]
      if (u === 1 || v === 0) return c[1]
      if ((u === 4 || u === span - 4) && (v === 4 || v === 11)) return c[2]
      if (up < 3) return c[1]
      return drift(x * 0.05, y * 0.4, 3) > 0.7 ? c[4] : c[0]
    },
  }
}

/** The wall behind an open space: a few close tones in soft shapes. */
export function backing({
  tones = ['#141a36', '#191f3e', '#202a4c', '#253458'],
  reach = 34,
  grain = 1,
  pattern = null,
} = {}) {
  const c = tones.map((one) => tint(one))
  return {
    pattern,
    tone(x, y, gap) {
      const n = drift(x * 0.017, y * 0.023, 21) * 0.62 + drift(x * 0.051, y * 0.063, 22) * 0.38
      const open = Math.min(1, gap / reach)
      const level = open * 0.62 + (n - 0.5) * 1.15 * grain + 0.12
      const i = Math.floor(level * c.length)
      return c[i < 0 ? 0 : i >= c.length ? c.length - 1 : i]
    },
  }
}
