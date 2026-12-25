import { left, top } from './squares.js'

// Dark only where no evening gets in. It goes by where she stands, not by the room, since most rooms here are half
// sky. Columns and rows of the land, both ends included.
const places = [
  { from: [47, 37], to: [56, 79], deep: 0.6 },
  { from: [48, 10], to: [55, 19], deep: 0.45 },
  { from: [18, 75], to: [27, 77], deep: 0.6 },
  { from: [24, 1], to: [37, 9], deep: 0.5 },
  { from: [96, 40], to: [103, 42], deep: 0.6 },
  { from: [106, 62], to: [118, 73], deep: 0.35 },
]

export function dark(w, h) {
  const c = (h.x - left) / 16
  const r = (h.y - 8 - top) / 16
  return (
    places.find(({ from, to }) => c >= from[0] && c < to[0] + 1 && r >= from[1] && r < to[1] + 1)
      ?.deep ?? 0
  )
}
