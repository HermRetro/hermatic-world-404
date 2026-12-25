import { look as burrows } from '../../../src/lands/burrows/look.js'
import * as far from '../../../src/lands/kit/behind/index.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { socket } from '../../../src/lands/kit/parts/sockets/socket.js'
import { square } from '../../../src/lands/kit/parts/squares/square.js'
import { tint } from '../../../src/lands/kit/paint/raster.js'
import { alive } from '../../../src/lands/kit/screen/alive.js'
import { fogfield, mosaic, snow } from '../../../src/lands/kit/screen/effects.js'
import { small } from '../../../src/lands/kit/parts/views/small.js'
import { fireflies } from '../../../src/lands/kit/parts/creatures/swarm.js'

// The hardest rooms for whatever lies over the whole picture. Below them lies a way without an end: three
// halls that look the same, and whoever leaves the middle one is in the middle one again.
export const [left, top] = [68000, 6404]
export const period = 1280

const same = `
################################################################################
################################################################################
................................................................................
....................::::::::::::::::::::::::::::::::::::::::....................
....................::::::::::::::::::::::::::::::::::::::::....................
....................::::::::::::::::::::::::::::::::::::::::....................
....................::::::::::::::::::::::::::::::::::::::::....................
....................::::::::::::::::::::::::::::::::::::::::....................
....................::::::::::::::::::::::::::::::::::::::::....................
....................::::::::::::::::::::::::::::::::::::::::....................
....................::::::::::::::::::::::::::::::::::::::::....................
....................::::::::::::::::::::::::::::::::::::::::....................
................................................................................
................................................______..........................
...............................####.............................................
............s...........c.....######........l..q......................k.........
################################################################################
################################################################################
################################################################################
################################################################################
`
const names = ['The Same', 'The Same Again', 'The Same Once More']
const halls = names.map((name, i) => ({
  at: [i * 2, 2],
  name,
  map: same,
  things: {
    s: socket({ gives: 'power' }),
    l: lamp({ look: 'storm' }),
    k: fireflies(),
    // What can be carried off lies in one hall only.
    c: i === 1 ? crate({ id: 'crate' }) : [],
    q: i === 1 ? square({ id: 'follower', tame: true }) : [],
  },
}))

// Somebody who lives in the noise and trots to and fro.
const fur = alive(26, 20, ({ d }) => {
  d('#000', 3, 6, 17, 7)
  d('#000', 17, 1, 7, 8)
  d('#000', 23, 4, 3, 3)
  d('#000', 1, 3, 3, 5)
  for (const x of [4, 8, 14, 18]) d('#000', x, 13, 2, 7)
})
const dog = {
  kind: {
    step(it, w) {
      if (!w.reduced) it.x = it.homeX + 90 * Math.sin(w.time * 0.7)
      it.dir = Math.cos(w.time * 0.7) < 0 ? -1 : 1
    },
    paint: (it, { ctx }) => fur(ctx, it.x, it.y, it.dir),
  },
}
// A sign that stays readable in the coarsest hall.
const plate = {
  kind: {
    paint(it, { d }) {
      const x = Math.round(it.x)
      d('#11172f', x - 13, it.y - 40, 26, 18)
      d('#ffcc87', x - 12, it.y - 39, 24, 16)
      d('#6d3945', x - 8, it.y - 35, 16, 2)
      d('#6d3945', x - 8, it.y - 31, 11, 2)
      d('#11172f', x - 2, it.y - 22, 4, 22)
      d('#9f514b', x - 1, it.y - 22, 2, 22)
    },
  },
}

const floor = top + 60 * 16
const layers = [
  { name: 'sky', rooms: names, depth: 0.88, y: floor - 60, art: far.hollow({ air: far.airs.dusk.far }) },
  {
    name: 'halls',
    rooms: names,
    depth: 0.6,
    y: floor - 60,
    art: far.cavern({ air: far.airs.dusk.mid, pillars: 4, seed: 3 }),
  },
]

// Another place, written down.
const elsewhere = `
::::::::::::::::::::
::::::::::::::::::::
::::::::##::::::::::
:::::::####:::::~~~~
######.....#####~~~~
######.....#####~~~~
######.....#########
####################
`

const coarse = {
  at: [0, 0],
  name: 'The Coarse Hall',
  map: `
########################################
########################################
####........############.......#########
###..........##########..........#######
##............########.............#####
##..................................####
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#..........................-----.......#
#......................................#
#......................................#
...............l..........b.............
........................t...............
########......==========................
##################......################
########################################
########################################
  `,
  things: {
    l: lamp({ look: 'storm' }),
    b: { ...plate, id: 'clear' },
    t: crate({ id: 'heavy' }),
    z: [],
  },
}

// What a dead channel needs: rock lighter than the air, with a bright edge on every open side.
const chalk = {
  soft: false,
  deep: '#8d9cc4',
  tone: (x, y, up, down, across) => tint(Math.min(up, down, across) < 1 ? '#fff3bb' : '#8d9cc4'),
}

const flurry = {
  at: [1, 0],
  name: 'The Snowed Hall',
  map: `
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
%%%%........%%%%%%%%%%%%.......%%%%%%%%%%%%%%%%%%%........%%%%%%%%%%%%.......%%%
%%%..........%%%%%%%%%%..........%%%%%%%%%%%%%%%...........%%%%%%%%%%..........%
%%............%%%%%%%%.............%%%%%%%%%%%..............%%%%%%%%...........%
%%..................................%%%%%%%%%..................................%
%..............................................................................%
%..............................................................................%
%..............................................................................%
%......................................----....................................%
%..............................................................................%
%..........................-----...............-----...........................%
%..............................................................................%
................................................................................
................................................................................
............d........................................d..........................
%%%%%%%%......==========................%%%%%%%%%%%%%.........%%%%%%%%%%%%%%%%%%
%%%%%%%%%%%%%%%%%%......%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
  `,
  things: { d: { ...dog } },
}

const over = ([from, to], rows = 20) => ({
  area: { left: left + from * 16, top, right: left + to * 16, bottom: top + rows * 16 },
})
// What a test or a picture wants to see otherwise goes in here.
export const wants = { mosaic: {}, snow: {}, fog: {} }
function screen({ land, g }) {
  const { hero } = g
  const still = Math.abs(hero.vx) < 5 && !!hero.ground
  const clear = [land.things.find((it) => it.name === 'clear')]
  return [
    mosaic({ coarsest: 32, her: 0, clear, ...over([0, 40]), ...wants.mosaic }),
    snow({
      cut: 0.24,
      drift: [6, 14],
      hush: still,
      clear: [{ x: left + 100 * 16, y: top + 12 * 16, r: 46 }],
      ...over([40, 120]),
      ...wants.snow,
    }),
    fogfield({
      surface: top + 21 * 16,
      ...over([120, 200], 40),
      ...wants.fog,
    }),
  ]
}

// A stair out of the fog, a tall stone in it and lamps along the way.
const clouded = {
  at: [3, 0],
  name: 'The Foggy Stair',
  map: Array.from({ length: 40 }, (_, r) =>
    Array.from({ length: 80 }, (_, c) => {
      const step = c > 34 && c < 60 ? 34 - Math.min(18, Math.floor((c - 34) * 0.75)) : c >= 60 ? 16 : 34
      if (r === 0 || (c === 79 && r > 8)) return '#'
      if (r === step - 1 && c === 10) return 'l'
      if (r === step - 1 && c === 24) return 'n'
      if (r === step - 1 && c === 66) return 'l'
      return r >= step || (c === 18 && r > 31) ? '#' : '.'
    }).join(''),
  ).join('\n'),
  things: { l: lamp({ look: 'storm' }), n: lamp({ look: 'storm' }) },
}

// Small pictures of places: of this room itself, of the stair, of a land nobody has loaded and of the hall
// where a gate opens.
const pictures = {
  at: [5, 0],
  name: 'The Little Pictures',
  map: `
########################################
########################################
##....................................##
#......................................#
#......................................#
#......................................#
#..................q...................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
........................................
........................................
...o.......p.......r.......s............
########################################
########################################
########################################
########################################
  `,
  things: {
    o: small({ at: [200, 0, 40, 20], scale: 2 }),
    p: small({ at: [120, 0, 80, 40], scale: 0.5, frame: 'brass', mount: 'wall', dy: -40 }),
    q: small({ at: [120, 0, 80, 40], scale: 1, frame: 'wood', mount: 'cord', cord: 60, dy: 26 }),
    r: small({ land: 'burrows', map: elsewhere, at: [0, 0, 40, 20], frame: 'glass' }),
    s: small({ at: [40, 0, 24, 16], scale: 4, frame: 'none' }),
  },
}

export default far.withBackdrop(
  {
    id: 'screen',
    at: [left, top],
    look: { ...burrows, materials: { ...burrows.materials, 3: chalk }, repeats: period, screen },
    rooms: [coarse, flurry, clouded, pictures, ...halls],
    // `endless` is for the tests, which want to choose the moment themselves.
    endless: true,
    step(land, w) {
      const { x, y } = w.hero
      if (!land.def.endless || y < top + 640) return
      if (x > left + 2 * period) w.shift(-period)
      else if (x < left + period) w.shift(period)
    },
  },
  { layers },
)
