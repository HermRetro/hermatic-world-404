import { clamp } from '@hermretro/hermatic-engine/core/math'
import { colOf } from '../kit/tiles.js'

// The beat is the music here, and whatever somebody has set going again plays along with it.
//
// What does the lead follows the gate, the bass the lift. The hour brings the figure that runs when she runs, the warm
// boiler the pulse of the pipes, and once the two on the musical box have danced there is a second voice. When the
// last wheel jams, only the low tock goes missing.
const levels = {
  lead: ['gate', 0.55, 0.85],
  floor: ['lift', 0.6, 0.9],
  run: ['hour', 0.35, 0.9],
  second: ['ballroom', 0, 0.75],
}

// In the Long Quiet one layer goes every twenty squares, the busiest first, and the beat is the last of them.
const leaves = { run: 102, second: 112, floor: 122, lead: 142, beat: 162 }
const lowest = 964
const still = (part, col) => 1 - clamp((col - leaves[part]) / 14, 0, 1)

/** @param {any} w @param {any} land */
export function music(w, land) {
  return { ...roomMusic(w, land), tock: w.on(land, 'beat') ? 0 : 1 }
}

function roomMusic(w, land) {
  const { x, y } = w.hero
  const on = (name) => w.on(land, name)
  const mix = { beat: 1 }
  for (const [part, [name, before, after]] of Object.entries(levels))
    mix[part] = on(name) ? after : before
  if (on('heat')) mix.floor += 0.1
  // In the bob one hears the stove, and the clock through the wall.
  if (land.state.inBob)
    return { mix: { lead: 0, second: 0, floor: 0.15, beat: 0.4, run: 0 }, room: 'wall' }
  // Up in the snow only what comes through the floor.
  const col = colOf(x) - land.col0
  if (col >= 160 && y < 40) return { mix: { ...mix, floor: 0, run: 0, beat: 0.35 }, room: 'far' }
  if (y >= lowest && col >= leaves.run) {
    for (const part of Object.keys(leaves)) mix[part] *= still(part, col)
    return { mix, room: col > 122 ? 'far' : 'hall' }
  }
  if (on('evening')) return { mix: { lead: 1, second: 1, floor: 1, beat: 0.5, run: 0.6 }, room: 'hall' }
  const inCase = col >= 82 && col < 156 && y > -200 && y < 964
  return { mix, room: inCase ? 'hall' : 'near' }
}
