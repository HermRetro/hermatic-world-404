import { workroom } from '../look/workshop.js'
import { clock } from '../parts/clock.js'
import { timed } from '../parts/timed.js'
import { broken } from './times.js'

// What the mountain went through, and what gave way because of it. Everything here is whole before its moment
// and gone after it.
const slab = (id, corner, until, map = ['====='], draw) => timed({ id, corner, until, map, draw })

export const workshopRows = [
  '==............-------   ',
  '==...................   ',
  '==.c.................   ',
  '==...............----   ',
  '==...................   ',
  '==...................   ',
  '==............-------   ',
  '==...................   ',
  '==...................   ',
  '==============-------===',
]

/** The storey between the supper and the stump. Its east wall are the nine stones. */
const workshop = timed({
  id: 'workshop',
  corner: [26, 36],
  until: broken.workshop,
  back: 'workshop',
  draw: workroom,
  things: { c: clock({ lift: 0 }) },
  map: workshopRows,
})

/** The wine door. It fell shut half a second before the beginning, and opens only from inside, for good. */
const cellarDoor = timed({
  id: 'cellar-door',
  corner: [22, 71],
  from: -0.5,
  unless: 'cellar',
  crumbs: false,
  map: ['%%', '%%', '%%'],
})

// The wall goes on above it: until it breaks there is no edge that could catch the light.
const jointed = (it, { d }) =>
  d('#b8926f', Math.round(it.x - it.w / 2), Math.round(it.y - it.h), it.w, 3)

const whole = ['=====', '=====']
export const breaks = [
  slab('belfry-roof', [35, 13], broken.roof),
  slab('belfry-floor', [35, 24], broken.belfry, whole),
  slab('supper-roof', [35, 26], broken.supperRoof),
  slab('supper-floor', [35, 35], broken.supper),
  workshop,
  slab('stump-roof', [35, 46], broken.stumpRoof),
  slab('stump-floor', [35, 56], broken.stumpFloor),
  slab('breach', [48, 62], broken.breach, ['====', '====', '====', '===='], jointed),
  slab('ground', [35, 66], broken.ground, whole),
  cellarDoor,
]
