import * as far from '../kit/behind/index.js'
import { bearers } from './behind/bearers.js'
import { breezes } from './behind/breezes.js'
import { coarse } from './behind/coarse.js'
import { drifters } from './behind/drifters.js'
import { earlySight } from './behind/earlysight.js'
import { faller } from './behind/faller.js'
import { ladderman } from './behind/ladderman.js'
import { burst } from './behind/swarm.js'
import { tablecloth } from './behind/tablecloth.js'
import { walker } from './behind/walker.js'
import { airs, giants, sea } from './look/distance.js'
import { flight } from './parts/flight.js'
import { xOf, yOf } from './squares.js'

// Behind the land: the sky of the hour, a band of gold low down that is always there, and trees behind trees.
// `y` is the row a layer is made for, about the middle of the land.
const middle = -1010

export const layers = [
  { name: 'gold', depth: 0.92, y: middle + 260, art: far.fog({ color: '#ffb468', high: 130, down: 200, thick: 0.2, seed: 3 }) },
  { name: 'haze', depth: 0.9, y: middle + 180, art: sea({ air: airs.haze, seed: 11, big: 20, high: 9 }) },
  // Nothing but whoever flies there.
  { name: 'high', depth: 0.86, y: middle },
  { name: 'crowns', depth: 0.83, y: middle + 260, art: sea({ air: airs.sea, seed: 5, big: 44, high: 15 }) },
  { name: 'trees', depth: 0.68, y: middle, art: giants({ air: airs.far, seed: 21, many: 7, girth: 13, tops: 96, down: 420, homes: 0.7, big: 46 }) },
  { name: 'trunks', depth: 0.42, y: middle, art: giants({ air: airs.near, seed: 8, many: 4, girth: 27, tops: 60, down: 640, homes: 0.15, big: 84 }) },
] // prettier-ignore

/** A part of the land in squares, as a rectangle in the world. */
const part = (from, to, first, last) => ({
  left: xOf(from),
  right: xOf(to + 1),
  top: yOf(first),
  bottom: yOf(last + 1),
})
const sky = part(0, 199, -30, 19)
const street = part(20, 185, 20, 37)
const fall = part(58, 93, 37, 74)
const west = part(16, 60, -6, 48)
const edge = part(0, 58, -6, 38)

// Where the nest that is no nest hangs over its two boards.
const falseNest = { x: xOf(28), y: yOf(12) }

export const actors = [
  flight({ id: 'great-flight', on: 'crowns', when: 'flown', rooms: { ...sky, top: -2200 } }),
  // The wind, a moment before it is here.
  breezes({ on: 'crowns', x: xOf(100) }),
  // Who lives over the crowns, now that the roofs are gone.
  drifters({ on: 'high', x: xOf(100), y: yOf(10), many: 5 }),
  coarse({ on: 'haze', x: xOf(-13), rooms: edge }),
  walker({ on: 'crowns', comes: { after: 7, chance: 0.5, rest: 280 } }),
  ladderman({ on: 'trees', x: xOf(68), y: yOf(40) }),
  // One looks up to it from the first fire and from the corner of the beekeeper.
  earlySight({ on: 'trees', x: xOf(192), y: yOf(45), rooms: part(158, 191, 44, 59) }),
  earlySight({ on: 'trees', x: xOf(99), y: yOf(17), rooms: part(106, 133, 28, 37) }),
  // Nine birds, and all of them know which nest has a floor missing.
  far.perchers({ on: 'crowns', x: xOf(33), many: 9, wide: 120, high: 58, foot: 150, hint: falseNest, air: airs.near }),
  far.windows({ on: 'trees', x: xOf(118), y: yOf(40), at: [[-26, -30], [-12, -30], [2, -30], [16, -30], [-19, -14], [9, -14]], air: airs.far, hint: { x: xOf(120), y: yOf(30) } }),
  faller({ on: 'trunks', rooms: fall }),
  tablecloth({ on: 'trunks', rooms: [street, west], comes: { when: (w, it) => w.on(it.land, 'curtain'), after: 4, chance: 0.5, rest: 170 } }),
  far.cursor({ on: 'crowns', hint: { x: xOf(174), y: yOf(28) }, rooms: part(150, 185, 20, 37), comes: { from: 4, once: true, after: 8, chance: 0.5, rest: 60 } }),
  // Sit on the bench of the Hill, and look down.
  far.lanternFar({ on: 'crowns', id: 'lantern:canopy', from: { x: xOf(84.5), y: yOf(13) }, hint: { x: xOf(88), y: yOf(13) }, air: airs.sea }),
] // prettier-ignore

export const front = [
  far.leaves({ rooms: street, way: -1, many: 11 }),
  far.leaves({ rooms: sky, way: 1, many: 11 }),
  bearers({ rooms: street, depth: -0.3 }),
  burst({ rooms: [street, sky, fall], depth: -0.35 }),
  far.spider({ x: xOf(110), y: yOf(62), long: 90 }),
]
