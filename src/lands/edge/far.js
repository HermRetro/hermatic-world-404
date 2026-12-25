import { at } from '../kit/place.js'
import { crumbs } from './parts/crumbs.js'
import { holder } from './parts/holder.js'
import { rope } from './parts/ropes.js'
import { hung, layStones } from './parts/stones.js'
import { white } from './parts/white.js'

// What hangs, floats and waits in the White.
/** @type {[number, number]} */
const corner = [9680, -1180]

// Two squares of stone and two of air: the lamps of the old road, and those below, stand over the air.
const walk = [
  [177, 46, 2],
  [181, 47, 2],
  [185, 47, 2],
  [189, 48, 2],
  [193, 48, 2],
  [197, 49, 2],
  [201, 49, 2],
]

export const far = [
  white({ at: corner, cols: 240, rows: 100 }),
  at(175, 61, holder({})),
  rope({ id: 'bridge', at: corner, from: [96.6, 34], to: [150, 45], stones: hung }),
  rope({ id: 'walk', at: corner, from: [172.4, 45], to: [204, 49], stones: () => walk }),
  at(160, 45, crumbs({ id: 'crumbs', stones: (w, land) => [...hung(w, land), ...walk] })),
  rope({ id: 'last-walk', at: corner, from: [215, 49], to: [220.5, 52], stones: () => [[217, 51, 2]] }),
]

/** Keeps the stones in the ground as many as he has hung. */
export function keepStones(land, w) {
  const { length } = hung(w, land)
  if (land.state.stones !== length && layStones(land, w)) land.state.stones = length
}
