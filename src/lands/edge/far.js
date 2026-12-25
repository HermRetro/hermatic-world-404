import { at } from '../kit/place.js'
import { holder } from './parts/holder.js'
import { rope } from './parts/ropes.js'
import { hung, layStones } from './parts/stones.js'
import { white } from './parts/white.js'

// What hangs, floats and waits in the White.
/** @type {[number, number]} */
const corner = [9680, -1180]

const walk = [
  [176, 46, 3],
  [181, 47, 3],
  [186, 47, 3],
  [191, 48, 3],
  [196, 48, 3],
  [201, 49, 2],
]

export const far = [
  white({ at: corner, cols: 240, rows: 100 }),
  at(175, 61, holder({})),
  rope({ id: 'bridge', at: corner, from: [96.6, 34], to: [150, 45], stones: hung }),
  rope({ id: 'walk', at: corner, from: [172.4, 45], to: [204, 49], stones: () => walk }),
  rope({ id: 'last-walk', at: corner, from: [215, 49], to: [220.5, 52], stones: () => [[217, 51, 2]] }),
]

/** Keeps the stones in the ground as many as he has hung. */
export function keepStones(land, w) {
  const { length } = hung(w, land)
  if (land.state.stones !== length && layStones(land, w)) land.state.stones = length
}
