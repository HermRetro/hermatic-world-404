import { backing } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'

// The walls behind the rooms. They stay darker than anything one can stand on.
const inks = (list) => list.map((one) => tint(one))
const mod = (n, m) => ((n % m) + m) % m

/** Behind the caves: the same beds of dust as in the rock, washed out by the light. */
export function cave(tones = ['#2a2440', '#352d49', '#423852', '#51455c']) {
  const plain = backing({ tones, reach: 46 })
  const line = tint(tones[1])
  const last = tint(tones[3])
  return {
    tone(x, y, gap) {
      const own = plain.tone(x, y, gap)
      const h = y + 7 * Math.sin(x * 0.0061) + 4 * Math.sin(x * 0.017 + 2)
      return own === last && mod(h, 26) < 2 && drift(x * 0.02, Math.floor(h / 26), 5) > 0.5 ? line : own
    },
  }
}

/** Another wall in every place: `which(x, y)` says the one. */
export const around = (which) => ({ tone: (x, y, gap) => which(x, y).tone(x, y, gap) })

/** Rough stone, as the lowest storey and the cellar under it were built. */
export function blockwork(tones = ['#5b4650', '#4f3c4a', '#3d2f42', '#69525a']) {
  const [face, dark, joint, light] = inks(tones)
  return {
    tone(x, y, gap) {
      if (gap < 4) return joint
      const row = Math.floor((y - 4) / 16)
      const u = mod(x + (row % 2 ? 16 : 0), 32)
      const v = mod(y - 4, 16)
      const which = speck(Math.floor((x + (row % 2 ? 16 : 0)) / 32), row, 61)
      if (v === 15 || u === 31) return joint
      if (v === 0 && which > 0.5) return light
      return which < 0.3 || gap < 9 ? dark : face
    },
  }
}

// In a piece the first row of its map begins here.
const first = 4 + 4 * 16

/** Pale plaster with a dado of boards, at the top of the tower. */
export function plastered() {
  const [face, dark, board, gapped, rail] = inks(['#7a5f62', '#6d5359', '#5a4350', '#463344', '#9b7a6c'])
  return {
    tone(x, y, gap) {
      const v = y - first
      if (v > 8 * 16) {
        if (v < 8 * 16 + 3) return rail
        return mod(x, 11) === 0 || gap < 3 ? gapped : board
      }
      return gap < 5 || drift(x * 0.03, y * 0.04, 8) > 0.68 ? dark : face
    },
  }
}

/** Striped paper, plum and a little paler, over panels: the dining room. */
export function papered() {
  const [one, two, motif, panel, frame, rail] = inks([
    '#643a4a',
    '#5a3142',
    '#8a5257',
    '#4a2b3e',
    '#3b2336',
    '#a86f5c',
  ])
  return {
    tone(x, y, gap) {
      const v = y - first
      if (v > 6.5 * 16) {
        if (v < 6.5 * 16 + 3) return rail
        const [a, c] = [mod(x, 32), v - 6.5 * 16]
        return a < 2 || c < 6 || c > 36 ? frame : panel
      }
      if (gap < 4) return frame
      const [a, c] = [mod(x, 24), mod(v + (mod(Math.floor(x / 24), 2) ? 12 : 0), 24)]
      // A small bell in every other field.
      if (
        (c === 8 && a > 4 && a < 7) ||
        (c > 8 && c < 13 && a > 3 && a < 8) ||
        (c === 13 && a > 2 && a < 9)
      )
        return motif
      return a < 12 ? one : two
    },
  }
}

/** A board with hooks and the outlines of tools that are not there. */
export function pegged() {
  const [face, dark, hole, shape, frame] = inks(['#6b5558', '#5e4a52', '#43344a', '#7b6460', '#3a2c40'])
  return {
    tone(x, y, gap) {
      const v = y - first
      if (gap < 4) return frame
      if (v > 7 * 16) return mod(x, 40) < 2 || mod(v, 24) < 2 ? frame : dark
      if (mod(x, 8) === 4 && mod(v, 8) === 4) return hole
      const [i, j] = [Math.floor(x / 40), Math.floor(v / 40)]
      if (speck(i, j, 6) > 0.45) {
        const [a, c] = [mod(x, 40) - 20, mod(v, 40) - 18]
        const wheel = a * a + c * c
        if (
          speck(i, j, 7) > 0.5
            ? wheel < 110 && wheel > 40
            : Math.abs(a) < 2 + (c < -8 ? 5 : 0) && c > -14 && c < 14
        )
          return shape
      }
      return face
    },
  }
}
