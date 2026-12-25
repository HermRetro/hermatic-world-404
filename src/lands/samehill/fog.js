import { fogfield } from '../kit/screen/effects.js'
import { solid } from '../kit/tiles.js'

const x = (col) => -12240 + col * 16
const y = (row) => -316 + row * 16

/** The height at which the fog ends. Whoever lets it sink writes `land.state.sunk`, in pixels. */
export const surface = y(10)
export const tones = ['#586b92', '#7288a9', '#4b5d84']

/** Under the hill and in the soft way the air is clear. */
export const indoors = (h) => h.y > y(30) || (h.y > y(24) && h.x > x(126.5) && h.x < x(151))

const rows = 40
const lines = new WeakMap()

/** The height of the open ground, for every four pixels from the west end. */
function turf(land) {
  const { cols, bits, floors } = land.pages.get('now')
  const line = []
  for (let col = 0; col < cols; col++) {
    let row = 0
    while (row < rows && !(bits[row * cols + col] & solid)) row++
    for (let u = 2; u < 16; u += 4) line.push(floors.get(row * cols + col)?.[u] ?? y(row))
  }
  return line
}

// Fog lies on the ring and nowhere else: it begins at Last Post, and behind the hill she walks down out of
// it. It is thinner than fog can be, because the largest things here are only seen through it.
export function fogs({ land, w }) {
  if (!lines.has(land)) lines.set(land, turf(land))
  const line = lines.get(land)
  const { hero } = w
  return [
    fogfield({
      id: 'hill',
      tones,
      sight: 9,
      full: 17,
      thick: 0.8,
      drift: 4,
      edge: 96,
      // It lies in the grass, and the rock under it stays dark. Only from far away the whole hill drowns.
      foot: 30,
      ground: (u) =>
        line[Math.max(0, Math.min(line.length - 1, Math.floor((u - x(0)) / 4)))] +
        Math.max(0, Math.abs(u - hero.x) - 300),
      surface: surface + (land.state.sunk ?? 0),
      strength: indoors(hero) ? 0 : 1,
      area: { left: x(77), top: y(0), right: x(203), bottom: y(40) },
    }),
  ]
}
