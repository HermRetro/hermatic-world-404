import * as far from '../kit/behind/index.js'
import { airs, giants, sea } from './look/distance.js'

// Behind the land: the sky of the hour, a band of gold low down that is always there, and trees behind trees.
// What stirs in them comes later. `y` is the row a layer is made for, about the middle of the land.
const middle = -1010

export const layers = [
  { name: 'gold', depth: 0.92, y: middle + 260, art: far.fog({ color: '#ffb468', high: 130, down: 200, thick: 0.2, seed: 3 }) },
  { name: 'haze', depth: 0.9, y: middle + 180, art: sea({ air: airs.haze, seed: 11, big: 20, high: 9 }) },
  { name: 'crowns', depth: 0.83, y: middle + 260, art: sea({ air: airs.sea, seed: 5, big: 44, high: 15 }) },
  { name: 'trees', depth: 0.68, y: middle, art: giants({ air: airs.far, seed: 21, many: 7, girth: 13, tops: 96, down: 420, homes: 0.7, big: 46 }) },
  { name: 'trunks', depth: 0.42, y: middle, art: giants({ air: airs.near, seed: 8, many: 4, girth: 27, tops: 60, down: 640, homes: 0.15, big: 84 }) },
] // prettier-ignore
