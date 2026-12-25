import { fittings, growth } from '../kit/paint/fittings.js'
import { afterglow } from './look/afterglow.js'
import { curls, eye, fringe, margin as redLine, posts, rail, strings, torn } from './look/dress.js'
import { brass, crumpled, hatched, pads, sheets, wooden } from './look/paper.js'
import { cellar, drawers, fronts, hall, margin, pencil, quiet, wandering } from './look/walls.js'

// Deep blue and close to the paper. The ground is what paper is when there is enough of it, the walls are what has
// been drawn on it, and warm is only wood, brass and whatever has had ink.
export const look = {
  // The hours of the day do not reach in here: a desk lamp stands behind everything.
  air: false,
  // Over the batten it is as dark as behind the paper, for whoever flies up there.
  beyond: { top: 480 },
  life: afterglow,
  materials: {
    1: sheets(),
    2: wooden(),
    3: pads(),
    4: crumpled(),
    5: hatched(),
    6: brass,
  },
  back: hall(),
  backs: {
    margin: margin(),
    quiet: quiet(),
    ink: drawers(),
    dog: wandering(),
    pencil: pencil(),
    street: fronts(),
    cellar: cellar(),
  },
  passes: [
    torn(),
    redLine,
    rail,
    posts(),
    eye(),
    fittings({
      plank: ['#c57351', '#9f514b', '#6d3945'],
      rim: '#ffcc87',
      cord: '#c9d4dc',
      prop: ['#6d3945', '#c57351'],
    }),
    growth({ spikes: 0, roots: 0, stones: 0, floor: fringe, roof: curls }),
    strings(),
  ],
}
