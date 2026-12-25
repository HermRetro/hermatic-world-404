import { look as plain } from '../../../src/lands/burrows/look.js'
import { decor } from '../../../src/lands/kit/paint/decor.js'
import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { zone } from '../../../src/lands/kit/screen/zone.js'
import { square } from '../../../src/lands/kit/parts/squares/square.js'
import { hole } from '../../../src/lands/kit/parts/squares/hole.js'
import { big } from '../../../src/lands/kit/parts/squares/big.js'
import {
  catShadow,
  lateTracks,
  oldMirror,
  wrongShadow,
} from '../../../src/lands/kit/parts/oddities/shadows.js'
import { copies } from '../../../src/lands/kit/parts/oddities/copies.js'
import {
  gapDoor,
  lostPicture,
  scrollbar,
  slippedTile,
  stuckClock,
  swappedSign,
} from '../../../src/lands/kit/parts/oddities/signs.js'
import { gapFall, squareLamp } from '../../../src/lands/kit/parts/oddities/light.js'
import {
  loadingWell,
  lostPointer,
  selection,
  tooltip,
} from '../../../src/lands/kit/parts/oddities/fallen.js'
import { sameLeaf, stuckBird, stuckRain } from '../../../src/lands/kit/parts/oddities/weather.js'
import { find } from '../../../src/lands/kit/parts/finds/find.js'
import { page } from '../../../src/lands/kit/parts/finds/page.js'
import { gift } from '../../../src/lands/kit/parts/finds/gift.js'
import { shelf } from '../../../src/lands/kit/parts/finds/shelf.js'
import { treasured } from '../../../src/lands/kit/parts/finds/treasures.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import * as fx from '../../../src/lands/kit/screen/effects.js'

// Every effect of the falling page in a room of its own, then loose squares,
// oddities and finds, one floor each.
const lampKind = decor({
  w: 16,
  h: 40,
  light: { y: -32, radius: 74, color: gold, power: 1, hot: false },
  paint({ d }) {
    d('#11172f', 6, 14, 4, 26)
    d('#694459', 7, 14, 2, 26)
    d('#11172f', 3, 2, 10, 14)
    d('#bf7161', 4, 3, 8, 2)
    d('#ffcc87', 5, 5, 6, 9)
    d('#fff3bb', 6, 7, 4, 5)
  },
})
const lamp = (own) => ({ kind: lampKind, w: 16, h: 40, ...own })
const roller = (own) => ({
  kind: {
    step(it, w) {
      it.x = it.homeX + 60 * Math.sin(w.time * 1.1)
    },
    paint(it, b) {
      const x = Math.round(it.x)
      b.d('#11172f', x - 8, it.y - 16, 16, 16)
      b.d('#9f514b', x - 7, it.y - 15, 14, 14)
      b.d('#ffcc87', x - 7, it.y - 15, 14, 1)
      b.d('#6d3945', x - 4, it.y - 12, 8, 8)
    },
  },
  ...own,
})

const hall = `
########################################
########################################
####........############.......#########
###..........##########..........#######
##............########.............#####
##...............................:::####
#..............................:::::::##
#..............................:::::::##
#..............................:::::::##
#..............................:::::::##
#..............................::::::::#
#..........................----::::::::#
........................................
........................................
.................l..........l...........
....................z...k...............
#####.........==========...........#####
##################......################
########################################
########################################
`

const kinds = [
  [fx.mosaic()],
  [fx.snow()],
  [fx.tear()],
  [fx.smear()],
  [fx.fourTones()],
  [fx.blueprint()],
  [fx.paper()],
  [fx.missing()],
  [fx.swapped()],
  [fx.ripple()],
  [fx.mirror()],
  [fx.shuffled()],
  [fx.trails()],
  [fx.late()],
  [fx.tear(), fx.missing({ hue: 'violet' })],
]

export const screenOf = Object.fromEntries(kinds.map((list, i) => [list[0].kind, i]))

const gallery = kinds.map((effects, i) => ({
  at: [i, 0],
  map: hall,
  things: {
    l: lamp(),
    k: roller(),
    z: zone({ w: 640, h: 320, dx: -8, dy: 64, free: true, effects }),
  },
}))

// Loose squares: a yard to meet them in, a shelf of every kind, holes in a wall.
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
#.....----.............................#
#......................................#
#......................................#
#................................=.h.=.#
#................................=...=.#
.................................=...=..
......a.......c...b.........d....=...=..
#####...............####################
########################################
########################################
########################################
`
const rows = `
========================================
========================================
=......................................=
=......................................=
=......................................=
=.a..b..c..d..e..f..g..h..i..j..k..l...=
=----------------------------------.....
=......................................=
=......................................=
=......................................=
=...q....r....s....t....u....v....w....=
=......................................=
=......................................=
=......................................=
........................................
.m..n....o..p...........................
========================================
========================================
========================================
========================================
`
const hill = `
########################################
########################################
####............................########
###...............................######
##.................................#####
##..................................####
#...................................####
#....................................###
#....................................###
#....................................###
#....................................###
#....................................###
#....................................###
#....................................###
.....................................###
..................b..............x...###
########################################
########################################
########################################
########################################
`
const from = 'ground grass brick water sea night snow window fire coin wheat dusk'.split(' ')
const stay = (kind) => square({ id: 'stays-' + kind, from: kind, roam: 0, trust: 'never' })
const squares = [
  {
    at: [0, 1],
    map: yard,
    things: {
      a: square({ id: 'grass', from: 'grass', home: 'gap' }),
      b: square({ id: 'night', from: 'night', tame: true }),
      c: crate(),
      d: square({ id: 'water', from: 'water', tame: true }),
      h: hole({ id: 'gap', keep: 'mended', dy: -16, view: 'dusk' }),
    },
  },
  {
    at: [1, 1],
    map: rows,
    things: {
      ...Object.fromEntries(from.map((kind, i) => ['abcdefghijkl'[i], stay(kind)])),
      m: stay('gold'),
      n: stay('letter:W'),
      o: stay('blank'),
      p: stay('letter:4'),
      ...Object.fromEntries(
        ['dusk', 'stars', 'sea', 'snow', 'page', 'room', 'eye'].map((view, i) => [
          'qrstuvw'[i],
          [
            hole({ id: 'view' + i, view }),
            ...(i % 3 ? [] : [hole({ id: 'large' + i, view, size: 32, dy: 52 })]),
          ],
        ]),
      ),
    },
  },
  {
    at: [2, 1],
    map: hill,
    things: {
      b: big({ art: 'seam', to: [[57700, 6760]], home: { x: 57776, y: 6884 }, sets: 'whole' }),
      x: hole({ id: 'tower', size: 80, view: 'dusk', dx: -8, dy: -80 }),
    },
  },
]

// A long gallery with a wall behind it for the small oddities.
const long = `
========================================
========================================
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
...u....v.....w.....x.....y.....z.......
........................................
........................................
........................................
...a....b.....c.....d.....e.....f.......
########################################
########################################
########################################
########################################
`
const at = (n, things) => ({ at: [n, 2], map: long, things: { ...none, ...things } })
const none = Object.fromEntries([...'uvwxyzabcdef'].map((sign) => [sign, []]))
const oddities = [
  at(0, {
    a: stuckRain({ id: 'rain' }),
    b: stuckBird({ id: 'bird' }),
    c: wrongShadow({ points: 1 }),
    d: gapDoor({ view: 'sea', to: [30, 0] }),
    e: oldMirror(),
    f: catShadow({ id: 'cat' }),
    y: slippedTile({ id: 'tile', sets: 'tiled', dx: 24 }),
  }),
  at(1, {
    a: lostPointer({ id: 'pointer', clicks: 'clicked' }),
    b: loadingWell({ id: 'well', sets: 'water' }),
    c: selection({ id: 'picked' }),
    e: squareLamp({ id: 'clicked' }),
    f: swappedSign({ id: 'sign', text: 'THE LAKE', sets: 'read' }),
    v: lostPicture({ id: 'picture' }),
    x: stuckClock({ id: 'clock' }),
    y: scrollbar({ id: 'scroll', sets: 'bottom', dx: 20 }),
  }),
  at(2, {
    a: copies({ id: 'same', of: 'mushroom', odd: 3, dx: -4 }),
    c: gapFall({ dx: -10 }),
    d: sameLeaf(),
    e: [copies({ id: 'bushes', of: 'bush', count: 2 }), tooltip({ w: 60, text: 'bush (2)' })],
    f: lateTracks({ dx: -10 }),
    b: wrongShadow({ points: 'up', dx: 36 }),
  }),
]
const finds = [
  at(3, {
    ...Object.fromEntries(
      [...'abcdef'].map((sign, n) => [
        sign,
        [0, 1, 2].flatMap((k) => {
          const look = treasured[n * 3 + k]
          return look ? find({ id: look, name: 'a ' + look, dx: (k - 1) * 28 }) : []
        }),
      ]),
    ),
    w: shelf({ id: 'shelf', ids: treasured.map((one) => 'glitch/' + one), across: 8, sets: 'full' }),
  }),
  at(4, {
    a: gift({ gear: 'handheld' }),
    b: gift({ gear: 'umbrella', from: 'nest' }),
    c: gift({ gear: 'cable', from: 'box' }),
    d: gift({ gear: 'cable', from: 'hands' }),
    e: ['letter', 'postcard', 'map'].map((look, k) =>
      page({
        id: look,
        dx: k * 24 - 24,
        paper: { look, title: 'Tuesday', text: 'The hill has not moved.' },
      }),
    ),
    f: page({
      id: 'pinned',
      pinned: true,
      stays: true,
      dy: -20,
      paper: { look: 'notice', text: 'Closed.' },
    }),
  }),
]

export default {
  id: 'glitch',
  at: [56000, 6404],
  look: plain,
  rooms: [...gallery, ...squares, ...oddities, ...finds],
}
