import { look as burrows } from '../../../src/lands/burrows/look.js'
import { backing } from '../../../src/lands/kit/paint/matter.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { socket } from '../../../src/lands/kit/parts/sockets/socket.js'
import { piece, spotOf, runClock, setClock } from '../../../src/lands/kit/parts/pieces/index.js'

export const look = {
  ...burrows,
  backs: {
    works: backing({ tones: ['#1d1730', '#271d38', '#312340', '#3c2a47'] }),
    warm: backing({ tones: ['#3a2236', '#4b2a3d', '#5a3142', '#6d3945'] }),
  },
}

/** Straight lines between the places something is at, by time: `[[0, col, row], [4, col, row]]`. */
const along = (keys) => (it, w, t) => {
  const n = Math.max(0, keys.findIndex(([at]) => at > t) - 1)
  const [from, to] = t >= keys.at(-1)[0] ? [keys.at(-1), keys.at(-1)] : [keys[n], keys[n + 1]]
  const u = to === from ? 0 : (t - from[0]) / (to[0] - from[0])
  return spotOf(it, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u)
}

const belfry = piece({
  id: 'belfry',
  chains: [1, 22],
  front: [
    '                        ',
    ...Array(6).fill('========   ======   ===='),
    ...Array(4).fill('  =====   ======   ==   '),
    ...Array(2).fill('                        '),
  ],
  corner: [3, 3],
  driven: true,
  back: 'warm',
  map: [
    '========================',
    '=...|......h....s......=',
    '=...|..................=',
    '=...|..................=',
    '=...|..................=',
    '=...|...........--------',
    '=...|..................=',
    '........................',
    '........................',
    '........................',
    '.....c......v...........',
    '========================',
    '========================',
  ],
  things: {
    c: crate({ id: 'crate' }),
    h: lamp({ id: 'light', hang: true }),
    s: socket({ id: 'plug', ring: true, hang: true }),
    v: lever({ id: 'lever', sets: 'pulled' }),
  },
  path: along([
    [0, 3, 3],
    [4, 3, 6],
    [8, 40, 6],
    [12, 50, 23],
  ]),
})

const supper = piece({
  id: 'supper',
  chains: [0, 23],
  corner: [3, 24],
  driven: true,
  back: 'warm',
  map: [
    '========================',
    '=......................=',
    '=......................=',
    '=......................=',
    '=......................=',
    '=......................=',
    '........................',
    '........................',
    '....l...................',
    '========================',
  ],
  things: { l: lantern({ id: 'lantern' }) },
  path: along([
    [0, 3, 24],
    [4, 3, 20],
    [8, 3, 20],
    [12, 6, 26],
  ]),
})

// Thirteen carriages on one ring; a lap is 260 squares long, and four fit into the hall.
const lap = 13 * 20 * 16
const ring = Array.from({ length: 13 }, (_, n) =>
  piece({
    id: 'carriage-' + n,
    corner: [20 * n, 46],
    driven: true,
    blocked: 'through',
    window: [1, 41, 78, 17],
    back: 'warm',
    map: [
      '====================',
      '=..................=',
      '=....h.............=',
      '....................',
      '....................',
      '....................',
      n % 3 ? '..........--........' : '..b.................',
      '====================',
      '  ==            ==  ',
    ],
    things: { h: lamp({ id: 'berth-' + n, hang: true }), b: crate({ id: 'box-' + n }) },
    path: (it, w, t) => {
      const at = (((20 * n * 16 - t * 120) % lap) + lap) % lap
      // The one that has left at the tail comes in again at the front.
      return spotOf(it, at / 16 - 40, 46)
    },
  }),
)

const hill = piece({
  id: 'hill',
  corner: [6, 53],
  window: [6, 62, 24, 16],
  map: [
    ...Array(6).fill('........................'),
    '.........................'.slice(1),
    '....####................',
    '...#######..............',
    '#############...........',
    '################........',
    '##############..........',
    '######........#.........',
    '####...............#####',
    '####...........#########',
    '####......##############',
    '########################',
    '########################',
    '##########..............',
    '########................',
    '######..................',
    '######..................',
    '######......s...........',
    '########################',
    '########################',
  ],
  things: {
    s: piece({
      id: 'slab',
      map: ['=====', '====='],
      path: (it, w) => [it.x0 + 40 * Math.sin(w.time), it.y0],
    }),
  },
})

export default {
  id: 'pieces',
  at: [20000, 6404],
  look,
  rooms: [
    {
      at: [0, 0],
      name: 'The Falling Tower',
      back: 'works',
      map: [
        '#'.repeat(80),
        ...Array(35).fill('#' + '.'.repeat(78) + '#'),
        ...Array(4).fill('='.repeat(80)),
      ].join('\n'),
    },
    {
      at: [0, 2],
      name: 'The Ring',
      back: 'works',
      map: [
        '#'.repeat(80),
        ...Array(14).fill('#' + '.'.repeat(78) + '#'),
        '#' + '-'.repeat(78) + '#',
        ...Array(2).fill('#' + '.'.repeat(78) + '#'),
        ...Array(2).fill('='.repeat(80)),
      ].join('\n'),
    },
    {
      at: [0, 3],
      name: 'The Hill in the Frame',
      back: 'works',
      map: [
        ...Array(2).fill('#'.repeat(80)),
        ...Array(16).fill('======' + '.'.repeat(24) + '='.repeat(50)),
        ...Array(2).fill('='.repeat(80)),
      ].join('\n'),
    },
  ],
  things: [belfry, supper, ...ring, hill].flat(),
  start(land, w) {
    land.state.t = land.kept?.t ?? 0
    land.state.tower = ['belfry', 'supper'].map((name) => land.things.find((it) => it.name === name))
    land.state.ring = land.things.filter((it) => it.name.startsWith('carriage-'))
    land.state.round = 0
    setClock(w, land.state.tower, land.state.t)
    setClock(w, land.state.ring, 0)
  },
  // Time goes as fast as `go` says, forwards or backwards.
  step(land, w, dt) {
    const { state } = land
    const to = Math.max(0, Math.min(12, state.t + (state.go ?? 0) * dt))
    if (to !== state.t) state.t = runClock(w, state.tower, state.t, to)
    state.round = runClock(w, state.ring, state.round, state.round + (state.speed ?? 1) * dt)
  },
}
