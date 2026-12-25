import { at } from '../../kit/place.js'
import { greatRoot, lastSeed, seedJar } from '../parts/bloom.js'

// Secret 16, behind the cabinet: a seed without a name. What it wants is scratched into the wall over its jar,
// and there is only one trunk like that.
export const flowering = [
  at(2, 31, seedJar({ holds: 'last-seed' })),
  at(2, 31, lastSeed({ id: 'last-seed', dy: -18, free: true })),
  at(80, 55, greatRoot({ id: 'bloom', takes: 'last-seed', sets: 'bloom', wide: 160, over: [70, 90, 20, 59], hall: [45, 117, 21, 56] })), // prettier-ignore
]
