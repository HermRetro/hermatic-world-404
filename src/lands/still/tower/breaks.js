import { workroom } from '../look/workshop.js'
import { clock } from '../parts/clock.js'
import { timed } from '../parts/timed.js'
import { broken } from './times.js'

// What the mountain went through, and what gave way because of it. Everything here is whole before its moment
// and gone after it.
const slab = (id, corner, until, map = ['=====']) => timed({ id, corner, until, map })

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

const whole = ['=====', '=====']
export const breaks = [
  slab('belfry-roof', [35, 13], broken.roof),
  slab('belfry-floor', [35, 24], broken.belfry, whole),
  slab('supper-roof', [35, 26], broken.supperRoof),
  slab('supper-floor', [35, 35], broken.supper),
  workshop,
  slab('stump-roof', [35, 46], broken.stumpRoof),
  slab('stump-floor', [35, 56], broken.stumpFloor),
  slab('breach', [48, 62], broken.breach, ['====', '====', '====', '====']),
  slab('ground', [35, 66], broken.ground, whole),
  cellarDoor,
]
