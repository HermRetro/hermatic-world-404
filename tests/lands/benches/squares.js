import { look as plain } from '../../../src/lands/burrows/look.js'
import { square } from '../../../src/lands/kit/parts/squares/square.js'
import { hole } from '../../../src/lands/kit/parts/squares/hole.js'
import { big } from '../../../src/lands/kit/parts/squares/big.js'
import { greatHole } from '../../../src/lands/kit/parts/squares/great-hole.js'
import { gold } from '../../../src/lands/kit/parts/squares/gold.js'
import { greats, squares } from '../../../src/lands/kit/parts/squares/list.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'

// All that is loose in the world on its shelves, then a yard for each habit, then the great ones.
const [left, top] = [64000, 6404]
const placeOf = (room, y) => [left + 640 * room, top + y]

const shelves = `
########################################
########################################
........................................
...a...b...c...d...e...f...g...h........
..---------------------------------.....
........................................
...i...j...k...l...m...n...o...p........
..---------------------------------.....
........................................
...q...r...s...t...u...v...w...x........
..---------------------------------.....
........................................
...y...z...1...2...3...4...5...6........
..---------------------------------.....
........................................
........................................
########################################
########################################
########################################
########################################
`
const signs = [...'abcdefghijklmnopqrstuvwxyz123456']
const names = Object.keys(squares)
const shelf = (n) => ({
  at: [n, 0],
  map: shelves,
  things: Object.fromEntries(
    signs.map((sign, i) => [
      sign,
      square({ art: names[n * 32 + i], id: 'shelf-' + names[n * 32 + i], roam: 0, trust: 'never' }),
    ]),
  ),
})

const wall = `
########################################
########################################
=......................................=
=..a.b.c.d.e.f.g.h.i.j.k.l.m.n.o.p.....=
=......................................=
=..q.r.s.t.u.v.w.x.y.z.1.2.3.4.5.6.....=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
........................................
........................................
########################################
########################################
########################################
########################################
`
// Holes in a wall, far from every square that would leap into them.
const holes = (n) => ({
  at: [2 + n, 0],
  map: wall,
  things: Object.fromEntries(
    signs.map((sign, i) => [sign, hole({ art: names[n * 32 + i], id: 'wall-' + names[n * 32 + i] })]),
  ),
})

const yard = `
########################################
########################################
#####...............########...........#
###..................######............#
##.....................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#................................=...=.#
#................................=.h.=.#
.................................=...=..
......a.......c...b.......d......=...=..
########################################
########################################
########################################
########################################
`
const swing = (w) => 40 * Math.sin(w.time * 0.6)
const yards = [
  {
    at: [0, 1],
    map: yard,
    things: {
      a: square({ art: 'marsh-2' }),
      b: square({ art: 'canopy-1', tame: true }),
      c: crate(),
      d: square({ art: 'sleeper-3', tame: true }),
      h: [hole({ art: 'marsh-2', solid: true }), hole({ art: 'burrows-1', dx: -80 })],
    },
  },
  {
    at: [1, 1],
    map: yard,
    things: {
      a: square({ art: 'samehill-1', runsOff: { way: 1, speed: 230 } }),
      b: square({ art: 'clockwork-1', place: (w, it) => [it.homeX + swing(w), it.homeY - 40] }),
      c: [],
      d: square({ art: 'mines-2', tame: true }),
      h: [
        hole({ art: 'mines-2', when: 'mines/heart' }),
        hole({ art: 'still-2', dx: -90, place: (w, it) => [it.homeX + swing(w), it.homeY] }),
      ],
    },
  },
]

const hall = (left, right, sign) => `
########################################
########################################
${left}......................................${right}
${left}......................................${right}
${left}......................................${right}
${left}......................................${right}
${left}......................................${right}
${left}......................................${right}
${left}......................................${right}
${left}......................................${right}
${left}......................................${right}
.................---....................
........................................
........................................
........................................
.......${sign}........p.......................
########################################
########################################
########################################
########################################
`
const [x0, y0] = placeOf(0, 640)
const far = { x: x0 + 1816, y: y0 + 160 }
const flights = [
  // A long way through three halls, with a hole at the end and a crate to bring along.
  { at: [0, 2], map: hall('#', '.', 'b'), things: { b: long(), p: crate() } },
  { at: [1, 2], map: hall('.', '.', 'b'), things: { b: [], p: [] } },
  { at: [2, 2], map: hall('.', '#', '.'), things: { p: [] } },
  // One that waits for a signal, one that comes back, one that hangs head down.
  { at: [0, 3], map: hall('#', '.', 'b'), things: { b: waiting(), p: [] } },
  { at: [1, 3], map: hall('.', '.', 'b'), things: { b: rounds(), p: [] } },
  { at: [2, 3], map: hall('.', '#', 'b'), things: { b: hanging(), p: [] } },
]
function long() {
  return big({
    art: 'seam',
    id: 'long',
    to: [
      [x0 + 400, y0 + 100],
      [x0 + 900, y0 + 100],
      [x0 + 1000, y0 + 190],
      [x0 + 1300, y0 + 190],
    ],
    home: far,
    sets: 'long-home',
  })
}
function waiting() {
  const [x, y] = placeOf(0, 960)
  const home = { x: x + 420, y: y + 160 }
  return big({ art: 'still', id: 'waits', when: 'lever', to: [], home, sets: 'waits-home' })
}
function rounds() {
  const [x, y] = placeOf(1, 960)
  const to = [
    [x + 100, y + 80],
    [x + 480, y + 80],
  ]
  const home = { x: x + 560, y: y + 200 }
  return big({
    art: 'thumbnail',
    id: 'rounds',
    round: { until: 'free', to },
    to,
    home,
    sets: 'rounds-home',
  })
}
function hanging() {
  const [x, y] = placeOf(2, 960)
  const to = [
    [x + 300, y + 200],
    [x + 420, y + 110],
  ]
  const home = { x: x + 480, y: y + 230 }
  return big({
    art: 'underside',
    id: 'hangs',
    turned: true,
    dy: -30,
    to,
    home,
    off: null,
    sets: 'hangs-home',
  })
}

// The holes in the landmarks, side by side, and the pieces as they lie there.
const row = (n, spec) => ({
  at: [n, 4],
  map: hall(n ? '.' : '#', n === 3 ? '#' : '.', '.'),
  things: { p: spec },
})
const lands = Object.keys(greats)
const great = lands.flatMap((art, i) => {
  const [x, y] = placeOf(i >> 2, 1280)
  const home = { x: x + 90 + (i % 4) * 150, y: y + 190 }
  if (greats[art].home) return [greatHole({ art, ...home })]
  return []
})
const ground = top + 1280 + 256

export default {
  id: 'squares',
  at: [left, top],
  look: plain,
  things: [
    ...great,
    {
      ...big({ art: 'deadair', id: 'moon', to: [[left + 1500, top + 1400]] }),
      x: left + 1400,
      y: ground,
    },
    gold({
      places: [140, 400, 700, 1000, 1300].map((x) => left + x),
      last: left + 40,
      floor: () => top + 320 + 256,
    }),
  ],
  rooms: [
    shelf(0),
    shelf(1),
    holes(0),
    holes(1),
    ...yards,
    ...flights,
    row(0, []),
    row(1, []),
    row(2, []),
    row(3, []),
  ],
}
