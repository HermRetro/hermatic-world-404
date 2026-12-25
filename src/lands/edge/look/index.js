import { fittings, growth } from '../../kit/paint/fittings.js'
import { beams } from './beams.js'
import { bones, taken } from './bones.js'
import { buried } from './buried.js'
import { materials } from './chalk.js'
import { arches, dusk, faces, frames, meadow, mouths, roots, snow, sunk, treads } from './edges.js'
import { blue } from './evening.js'
import { clocks, guestRoom, nests, outlines } from './lived.js'
import { unfinished } from './relics.js'
import { boarded, bare, walls } from './walls.js'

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
  stones: 0,
})
const jambs = frames({ dark: '#524d6d', face: '#7c5a68', light: '#c9a08f', rim: '#ead0b4' })
const inGround = buried({ pale: '#a294aa', dark: '#5c5273', free: taken })
const inWalls = buried({
  pale: '#6f6589',
  dark: '#322c49',
  often: 0.55,
  wall: true,
  free: (s) => !bare(s),
})
const lived = [outlines, clocks, guestRoom, nests]
const passes = [
  mouths,
  inWalls,
  inGround,
  bones,
  unfinished,
  ...lived,
  faces,
  edges,
  treads(wood),
  beams,
  sunk,
  dusk,
  snow,
]

export const look = {
  materials,
  back: walls,
  dark: blue,
  // From the tip of the Horn one sees further up than the land goes, and in a fall further down.
  beyond: { top: 480, bottom: 320 },
  water: { skin: '#fff6ea', glint: '#cfbcc2', shallow: '#cfbcc2', deep: '#a998ab' },
  passes,
  pages: { then: { passes: [arches, ...passes] } },
}

/** Ori's house, which is a piece of its own and has to look the same wherever it goes. */
export const hut = { materials, back: boarded, passes: [jambs, edges, wood] }
