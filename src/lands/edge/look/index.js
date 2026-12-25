import { fittings, growth } from '../../kit/paint/fittings.js'
import { materials } from './chalk.js'
import { arches, dusk, faces, frames, meadow, mouths, roots, treads } from './edges.js'
import { boarded, walls } from './walls.js'

const wood = fittings({
  plank: ['#a67a78', '#8f6970', '#7c5a68'],
  rim: '#ead0b4',
  cord: '#c9a08f',
  thorns: ['#41395a', '#7c7290', '#ead9d3'],
  prop: ['#7c5a68', '#a67a78'],
})
const edges = growth({
  floor: meadow,
  roof: roots,
  spike: ['#524d6d', '#7c7290'],
  spikes: 0,
  roots: 0,
  stones: 0.03,
})
const jambs = frames({ dark: '#524d6d', face: '#7c5a68', light: '#c9a08f', rim: '#ead0b4' })
const passes = [mouths, faces, edges, treads(wood), dusk]

export const look = {
  materials,
  back: walls,
  water: { skin: '#fff6ea', glint: '#cfbcc2', shallow: '#a998ab', deep: '#7c7290' },
  passes,
  pages: { then: { passes: [arches, ...passes] } },
}

/** Ori's house, which is a piece of its own and has to look the same wherever it goes. */
export const hut = { materials, back: boarded, passes: [jambs, edges, wood] }
