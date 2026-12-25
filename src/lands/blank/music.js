// What is heard. The song of the harbour loses one player after the other along the planks, and from the first
// step on the white there is none at all: every stroke she draws or walks is a plucked note, as high as the
// place it has on the sheet, so whatever she drew is a tune, and walking back over it plays it the other way
// round. Behind the sheet the same strokes sound from far away and lower.
import { across, colOfX, down, fold } from './look/places.js'
import { everywhere } from './parts/everywhere.js'
import { level } from './parts/line/strokes.js'

const clamp = (value) => Math.max(0, Math.min(1, value))
/** Where the planks end, on both sides, and where the way to the harbour begins. */
const planks = { front: 170, back: 30, gate: 199 }
/** The hole of the Nought, where one can sit, and how long before somebody hums in it. */
const hole = { wide: 40, top: 28, bottom: 37, after: 5 }
const bench = { left: 71, right: 78, row: 57 }

const inHole = (h) =>
  [across(177.5), across(22.5)].some((x) => Math.abs(h.x - x) < hole.wide) &&
  h.y > down(hole.top) &&
  h.y < down(hole.bottom)

/** The music by place, asked every frame. */
export function music(w, land) {
  const h = w.hero
  if (!h || h.old) return { mix: { lead: 0.5, second: 0.4 }, room: 'far' }
  if (land.state.idle > hole.after && inHole(h))
    return { tune: 'evergreen', whole: 1, mix: { lead: 0, second: 1 }, rate: 0.8 }
  const col = colOfX(h.x)
  if (col >= planks.front) {
    // First the accordion goes, then the strings.
    const way = (col - planks.front) / (planks.gate - planks.front)
    return { mix: { lead: clamp(2.6 * way - 1.4), second: clamp(2.2 * way - 0.2) } }
  }
  if (col >= colOfX(fold)) return { mix: 0 }
  if (col > bench.left && col < bench.right && h.y < down(bench.row)) return { mix: 0 }
  // Under the words, and in the dark on the way there, somebody plays very far off.
  const far = col < planks.back
  return { room: 'far', rate: 0.75, mix: { lead: far ? 0.5 : 0, second: far ? 0.6 : 0.45 } }
}

/** So many rows are one step of the scale, and the floor is this step. */
const [rows, lowest] = [3, -3]
const noteOf = (row) => Math.round((56 - row) / rows) + lowest

// One voice for every second stroke of a slope and every third on the level, or it would be a harp.
const strings = {
  always: true,
  start: (it) => Object.assign(it, { col: null }),
  step(it, w) {
    const { on } = it.land.state.foot ?? {}
    const h = w.hero
    if (!on || !h || it.col === on.col) {
      if (!on) it.col = null
      return
    }
    it.col = on.col
    if (on.col % (on.kind === level ? 3 : 2)) return
    const front = h.x >= fold
    const note = noteOf(on.row)
    if (front) w.noise('pluck', h.x, h.y, { note, volume: 0.32 })
    else w.noise('behind:glass-note', h.x, h.y, { note: note - 5, volume: 0.5 })
  },
}

export const plucked = { kind: strings, ...everywhere, id: 'strings' }
