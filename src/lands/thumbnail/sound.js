import { at } from '../kit/place.js'
import { source } from '../sound/source.js'
import { across, block, corner } from './lattice.js'
import { lit } from './look/window.js'

// In the dark the hill clicks like a drawer full of counters, and its music box has lost three notes in four.
// Wherever a lamp burns there is grass underfoot, the notes are back, and something deep plays with them.
const clicks = Object.fromEntries([1, 2, 3, 4, 5, 6, 'boards'].map((what) => [what, 'square']))

export const sound = {
  steps: {
    1: 'grass',
    2: 'ice',
    3: 'stone',
    4: 'stone',
    5: 'stone',
    6: 'wood',
    boards: 'wood',
    pages: { coarse: clicks, coarse1: clicks },
  },
}

const lamplit = (w, land) => {
  const [col, row] = [w.hero.x - corner[0], w.hero.y - 12 - corner[1]].map((n) => Math.floor(n / block))
  return lit(col, row, land)
}

/** @param {any} w @param {any} land */
export const music = (w, land) =>
  lamplit(w, land)
    ? { whole: 1, mix: { second: 0.5, floor: 0.75, run: 0.7 } }
    : { whole: 0, mix: { second: 0, floor: 0, run: 0.35 } }

// The nearest wall that cannot close keeps time with its dotted edge.
function tick(it, w) {
  const beat = Math.floor(w.time * 2.5)
  if (beat === it.beat) return
  it.beat = beat
  const { places, sheet } = it.land
  let close = 196
  let point
  for (const squares of places)
    for (const i of squares.keys()) {
      const x = corner[0] + (i % sheet.cols) * 16 + 8
      const y = corner[1] + Math.floor(i / sheet.cols) * 16 + 8
      const distance = Math.hypot(w.hero.x - x, w.hero.y - y)
      if (distance >= close) continue
      close = distance
      point = { x, y }
    }
  if (point) w.noise('tick', point.x, point.y, { pitch: 0.42, volume: 0.28, range: 196 })
}

// The same draught at the jetty, the terrace and the lip of the chimney.
const draught = (pitch) => ({
  free: true,
  kind: {
    step(it, w) {
      w.hold('wind', { id: it.name, x: it.x, y: it.y, range: 480, pitch, gain: 0.23 })
    },
  },
})

// Blocks that turn are dealt out like cards, all of one lamp together.
const near = 420
const turning = {
  step(it, w) {
    tick(it, w)
    const { lastTurn, turned } = it.land.state.focus
    if (!lastTurn || lastTurn === it.heard || w.time - (it.heard ?? -1) < 0.3) return
    let [many, x, y] = [0, 0, 0]
    for (const [i, since] of turned) {
      if (since <= (it.heard ?? 0)) continue
      const [u, v] = [corner[0] + (i % across) * block, corner[1] + Math.floor(i / across) * block]
      if (Math.hypot(u - w.hero.x, v - w.hero.y) > near) continue
      many++
      x += u
      y += v
    }
    it.heard = lastTurn
    if (!many) return
    w.noise('cards', x / many, y / many, {
      volume: Math.min(0.55, 0.12 + many * 0.04),
      size: many > 8 ? 2 : 1.25,
    })
  },
}

/** What can be heard without being seen. */
export const heard = [
  at(120, 40, { kind: { ...turning, always: true }, w: 8, h: 8, free: true }),
  at(149, 55, source({ sound: 'fire', every: 1.9, volume: 0.35, range: 260 })),
  at(140, 48, source({ sound: 'glass', every: 11, volume: 0.16, range: 240, free: true })),
  at(146, 66, source({ sound: 'drip', every: 3.7, volume: 0.4, free: true })),
  at(132, 72, source({ sound: 'plip', every: 8.3, volume: 0.35, free: true })),
  at(216, 48, draught(0)),
  at(166, 28, draught(3)),
  at(99, 20, draught(6)),
  at(166, 25, source({ sound: 'flap', every: 5.3, volume: 0.25, range: 300, free: true })),
  at(178, 48, source({ sound: 'cloth', every: 14, volume: 0.2, range: 220, free: true })),
  at(233, 51, source({ sound: 'rope', every: 7.7, volume: 0.3, range: 260 })),
  at(32, 59, source({ sound: 'creak', every: 6.1, volume: 0.25, range: 260, free: true })),
]
