import { airs, fog, hills, passing, somebody } from '../kit/behind/index.js'
import { air, leftOf, size, topOf } from '../kit/tiles.js'
import {
  cuckoos,
  everyWindow,
  lid,
  oiler,
  otherBob,
  shyHouse,
  takenLamp,
  tram,
} from './look/behind/case.js'
import { chains, rolls } from './look/behind/close.js'
import { leaper, snowman } from './look/behind/cold.js'
import { falling, limping, lost, menders } from './look/behind/tooth.js'
import { glow, range, rods } from './look/far.js'

// What lies behind the land, who lives there, and what passes between her and us.
const far = { body: '#5b3a35', shade: '#4c302f', rim: '#a06c42', lamp: '#ffcc87' }
const mid = { body: '#3b2629', shade: '#2f1f25', rim: '#7d5138', lamp: '#ffb978' }
const near = { body: '#241822', shade: '#1c131c', rim: '#46302e', lamp: '#ffb978' }

const haze = glow({
  tones: ['#2a1c26', '#33212a', '#41292d', '#533530', '#694432', '#835836', '#9d6f3f', '#b4894f'],
})
const wheels = range({
  tones: far,
  size: 6,
  start: [120, -96],
  chain: [
    [24, 0],
    [16, -38],
    [32, 14],
    [12, -64],
    [20, 40],
    [16, -30],
  ],
  long: 1440,
  seed: 1,
  worn: 0,
})
const town = range({
  tones: mid,
  size: 6.5,
  start: [60, -20],
  chain: [
    [20, 0],
    [12, -52],
    [28, 34],
    [16, -20],
    [24, 30],
    [12, -70],
  ],
  long: 1760,
  lamps: 0.55,
  seed: 4,
})
const hung = rods({ tones: near })

// The same country, seen from the floor of the Case and from the floor of the Face.
const [below, above] = [900, 292]
const country = (floor, rooms, name, bright = 60) => [
  { name: 'glow' + name, depth: 0.94, y: floor - bright, rooms, art: haze },
  { name: 'wheels' + name, depth: 0.84, y: floor - 40, rooms, art: wheels, lost, beat: limping },
  { name: 'town' + name, depth: 0.68, y: floor + 10, rooms, art: town },
  { name: 'rods' + name, depth: 0.42, y: floor, rooms, art: hung },
]

// Outside it is winter on Moonlit Heights.
const snow = {
  body: '#6f86a8',
  shade: '#5a7096',
  rim: '#e4f1ea',
  back: '#8fa5c0',
  lamp: '#ffcc87',
  mist: '#a9bdd0',
}
const nearer = {
  body: '#3c5072',
  shade: '#324463',
  rim: '#cfe0e6',
  back: '#6f86a8',
  lamp: '#ffcc87',
  mist: '#7f96b0',
}
const slopes = hills({ air: snow, high: 20, trees: 0.1, peaks: 1, seed: 12 })
const woods = hills({ air: nearer, high: 26, trees: 0.7, seed: 31 })
const drifts = fog({ color: '#dfeaf0', high: 50, thick: 0.25, seed: 3 })
const winter = (floor, rooms, name) => [
  { name: 'slopes' + name, depth: 0.93, y: floor - 60, rooms, art: slopes },
  { name: 'drifts' + name, depth: 0.86, y: floor - 30, rooms, drift: 3, art: drifts },
  { name: 'woods' + name, depth: 0.76, y: floor - 6, rooms, art: woods },
]

// Under the Long Quiet lies the same country once more, and there it stands. Nobody has light any more but one.
const cold = { body: '#3d4b6b', shade: '#313d5b', rim: '#8fa3c4', lamp: '#26304b' }
const colder = { body: '#26304b', shade: '#1e2740', rim: '#5a6c90', lamp: '#1a2136' }
const morning = glow({
  tones: ['#1c2140', '#262e52', '#353f66', '#48567d', '#5f7194', '#7b8fab', '#9db0c0', '#c3d0d3'],
  every: 34,
})
const stopped = range({
  tones: cold,
  size: 5,
  start: [90, -60],
  chain: [
    [28, 0],
    [16, -30],
    [36, 8],
    [12, -58],
    [24, 36],
  ],
  long: 1500,
  seed: 7,
})
const dark = range({
  tones: colder,
  size: 5,
  start: [420, 30],
  chain: [
    [16, 0],
    [24, 12],
    [12, -50],
  ],
  long: 1900,
  lamps: 0,
  seed: 9,
})
const silent = (rooms) => [
  { name: 'morning', depth: 0.94, y: 1040, rooms, art: morning },
  { name: 'stopped', depth: 0.86, y: 1150, rooms, pace: Infinity, art: stopped },
  { name: 'dark', depth: 0.7, y: 1200, rooms, pace: Infinity, art: dark },
]

export const layers = [
  ...country(below, [[2, 2]], '', 220),
  ...country(above, [[2, 0], [0, 1]], ' above'), // prettier-ignore
  ...winter(580, [[0, 2]], ''),
  ...winter(-28, [[4, 0]], ' above'),
  ...silent([[3, 4], [4, 4], [5, 4]]), // prettier-ignore
]

// Places in the world for what belongs to a wheel of a range: the camera is there when it is in the middle.
const [rateOfWheels, rateOfTown] = [0.16, 0.32]
const axle = (art, n, floor, rate, turn = 1) => ({
  x: (art.wheels[n].x + turn * art.period) / rate,
  y: floor + art.wheels[n].y / rate,
})
const great = axle(wheels, 0, below - 40, rateOfWheels)
const oiled = axle(town, 4, below + 10, rateOfTown)
const inCase = [[2, 2]]

export const actors = [
  // From the Case.
  otherBob({ on: 'glow', x: 8100, y: 640 }),
  lid({ on: 'glow', x: 8240, y: 700, rooms: inCase, comes: { still: 16, rest: 300 } }),
  falling({
    id: 'tooth',
    on: 'wheels',
    ...great,
    rooms: inCase,
    comes: { rooms: inCase, when: 'hour', after: 6, once: true },
  }),
  menders({ on: 'wheels', x: great.x - 700, y: below - 40 }),
  passing({ on: 'wheels', paint: tram, wide: 60, pace: 15, sits: 'stops', large: false, rooms: inCase }),
  everyWindow(town, { on: 'town', rooms: inCase }),
  oiler({ on: 'town', ...oiled, r: town.wheels[4].r, teeth: town.wheels[4].teeth }),
  shyHouse({ on: 'town', x: 7990, y: below + 10 }),
  // Whoever took the lamp from Mott's hook walks when she walks. He does not like to be followed.
  somebody(
    /** @type {any} */ ({
      on: 'town',
      x: 7600,
      to: { x: 8330 },
      walks: 'with',
      sits: 'sits',
      carries: takenLamp,
      air: { ...airs.ember.near, rim: '#7d5138' },
    }),
  ),
  cuckoos({ on: 'rods', x: 8640, y: 512 }),
  // From the dial.
  passing({
    on: 'wheels above',
    paint: tram,
    wide: 60,
    way: -1,
    pace: 15,
    sits: 'stops',
    large: false,
    rooms: [[2, 0], [0, 1]], // prettier-ignore
  }),
  everyWindow(town, { on: 'town above', rooms: [[2, 0]] }),
  // Winter.
  snowman({ on: 'woods', x: 6744 }),
  snowman({ on: 'woods above', x: 8750 }),
  // Where nothing moves.
  leaper({ on: 'dark', x: 8960 }),
]

export const front = [
  rolls({ id: 'rolls-hall', y: 56, rooms: [[1, 1]], comes: { after: 14, chance: 0.7, rest: 160 } }),
  rolls({
    id: 'rolls-case',
    y: 1026,
    way: -1,
    rooms: inCase,
    comes: { after: 20, chance: 0.5, rest: 200 },
  }),
  chains({ x: 7050, y: 110, at: [-14, 12], rooms: [[1, 1]] }),
  chains({ x: 7480, y: 1130, at: [0], rooms: [[1, 4]] }),
]

// Rock is rounded off at its edges, and there what lies behind has to go on.
const more = 7

/**
 * Runs `paint` only in the open air of this land, with nothing but the sky under it. The old road runs over our
 * roofs and paints its woods and its earth all the way down behind them.
 */
export function ownAir(ctx, { land, ox, oy, W, H }, paint) {
  const { cols, rows, bits, owner } = land.sheet
  const c0 = Math.max(0, Math.floor((ox - land.left) / size) - 1)
  const c1 = Math.min(cols, Math.ceil((ox + W - land.left) / size) + 1)
  const r0 = Math.max(0, Math.floor((oy - land.top) / size) - 1)
  const r1 = Math.min(rows, Math.ceil((oy + H - land.top) / size) + 1)
  ctx.save()
  ctx.beginPath()
  for (let row = r0; row < r1; row++)
    for (let col = c0; col < c1; col++) {
      const from = col
      while (col < c1 && owner[row * cols + col] >= 0 && bits[row * cols + col] & air) col++
      if (col === from) continue
      ctx.rect(
        leftOf(land.col0 + from) - more,
        topOf(land.row0 + row) - more,
        (col - from) * size + 2 * more,
        size + 2 * more,
      )
    }
  ctx.clip()
  ctx.clearRect(ox, oy, W, H)
  paint()
  ctx.restore()
}
