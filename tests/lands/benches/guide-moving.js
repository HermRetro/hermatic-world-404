import { look } from '../../helpers/look.js'
import { at } from '../../../src/lands/kit/place.js'
import { toward } from '../../../src/lands/kit/numbers.js'
import { ball } from '../../../src/lands/kit/parts/loads/ball.js'
import { barrel } from '../../../src/lands/kit/parts/loads/barrel.js'
import { chair } from '../../../src/lands/kit/parts/loads/chair.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { gnome } from '../../../src/lands/kit/parts/loads/gnome.js'
import { hatbox } from '../../../src/lands/kit/parts/loads/hatbox.js'
import { jar } from '../../../src/lands/kit/parts/loads/jar.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { load } from '../../../src/lands/kit/parts/loads/load.js'
import { loaf } from '../../../src/lands/kit/parts/loads/loaf.js'
import { rest } from '../../../src/lands/kit/parts/loads/rest.js'
import { roadsign } from '../../../src/lands/kit/parts/loads/roadsign.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'
import { coil } from '../../../src/lands/kit/parts/gates/coil.js'
import { cracked } from '../../../src/lands/kit/parts/gates/cracked.js'
import { door } from '../../../src/lands/kit/parts/gates/door.js'
import { gate } from '../../../src/lands/kit/parts/gates/gate.js'
import { hatch } from '../../../src/lands/kit/parts/gates/hatch.js'
import { knockable } from '../../../src/lands/kit/parts/gates/knocks.js'
import { weatherDoor } from '../../../src/lands/kit/parts/gates/weatherdoor.js'
import { button } from '../../../src/lands/kit/parts/switches/button.js'
import { cord } from '../../../src/lands/kit/parts/switches/cord.js'
import { dial } from '../../../src/lands/kit/parts/switches/dial.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { all, order } from '../../../src/lands/kit/parts/switches/logic.js'
import { picture } from '../../../src/lands/kit/parts/switches/pictures.js'
import { plate } from '../../../src/lands/kit/parts/switches/plate.js'
import { valve } from '../../../src/lands/kit/parts/switches/valve.js'
import { wire } from '../../../src/lands/kit/parts/switches/wire.js'
import { crumble } from '../../../src/lands/kit/parts/movers/crumble.js'
import { icicles } from '../../../src/lands/kit/parts/movers/icicles.js'
import { lift } from '../../../src/lands/kit/parts/movers/lift.js'
import { pan } from '../../../src/lands/kit/parts/movers/pan.js'
import { pendulum } from '../../../src/lands/kit/parts/movers/pendulum.js'
import { seesaw } from '../../../src/lands/kit/parts/movers/seesaw.js'
import { spring } from '../../../src/lands/kit/parts/movers/spring.js'
import { swing } from '../../../src/lands/kit/parts/movers/swing.js'
import { bob } from '../../../src/lands/kit/parts/movers/bob.js'
import { walker } from '../../../src/lands/kit/parts/movers/walker.js'
import { wheel } from '../../../src/lands/kit/parts/movers/wheel.js'
import { belt } from '../../../src/lands/kit/parts/currents/belt.js'
import { draft } from '../../../src/lands/kit/parts/currents/draft.js'
import { gust, thermal } from '../../../src/lands/kit/parts/currents/winds.js'
import { washing } from '../../../src/lands/kit/parts/currents/washing.js'
import { piece, spotOf } from '../../../src/lands/kit/parts/pieces/index.js'
import { exchange } from '../../../src/lands/kit/parts/sockets/exchange.js'
import { fed } from '../../../src/lands/kit/parts/sockets/fed.js'
import { ring } from '../../../src/lands/kit/parts/sockets/ring.js'
import { socket } from '../../../src/lands/kit/parts/sockets/socket.js'

// The rooms of docs/parts/moving.md. What stands there in a block of code stands here word for word, and
// tests/lands/guide-moving.test.mjs plays it.

/** The things of the examples, one land each. The room: roof in row 0, floor in row 17, walls left and right. */
export const examples = {
  load: [
    at(
      8,
      16,
      load({
        id: 'pot',
        name: 'pot',
        w: 14,
        h: 12,
        breaks: true,
        paint: (b, w, h) => b.d('#c75b55', 0, 0, w, h),
      }),
    ),
  ],
  crate: [at(8, 16, crate({ id: 'box' })), at(9, 16, crate({ id: 'box2' }))],
  barrel: [at(8, 16, barrel({ id: 'barrel' }))],
  ball: [at(8, 16, ball({ id: 'ball' })), at(24, 16, plate({ sets: 'open', weight: 2 }))],
  stone: [at(8, 16, stone({ id: 'stone' })), at(14, 16, plate({ sets: 'open', weight: 2 }))],
  hatbox: [at(8, 16, hatbox({ id: 'hatbox' }))],
  chair: [at(8, 16, chair({ id: 'chair', left: true }))],
  gnome: [at(8, 16, gnome({ id: 'gnome' }))],
  jar: [at(8, 16, jar({ id: 'jam', filled: 'jam' }))],
  lantern: [at(8, 16, lantern({ id: 'lantern', lit: false }))],
  loaf: [at(8, 16, loaf({ id: 'loaf' }))],
  roadsign: [at(8, 16, roadsign({ id: 'sign' }))],
  rest: [
    at(8, 16, lantern({ id: 'lantern' })),
    at(16, 16, rest({ id: 'shrine', takes: 'lantern', sets: 'open', keep: true, look: 'pedestal' })),
  ],
  // A wall in column 20 with an opening three squares high: rows 14 to 16.
  gate: [at(10, 16, lever({ sets: 'open' })), at(20, 16, gate({ when: 'open' }))],
  door: [at(20, 16, door({ id: 'way-home', side: 'right' }))],
  // The floor is open at columns 12 and 13, row 17.
  hatch: [at(8, 16, lever({ sets: 'open' })), at(12, 17, hatch({ when: 'open' }))],
  cracked: [at(8, 16, stone({ id: 'stone' })), at(20, 16, cracked({ id: 'weak-wall', h: 3 }))],
  knockable: [at(12, 16, knockable({ id: 'wardrobe', replies: true, sets: 'answered' }))],
  weatherDoor: [at(20, 16, weatherDoor({ sky: 'rain', inside: 'right', also: 'open' }))],
  lever: [at(8, 16, lever({ sets: 'open' })), at(28, 16, lever({ sets: 'open' }))],
  button: [at(8, 16, button({ sets: 'open', seconds: 4 }))],
  cord: [at(8, 1, cord({ sets: 'open', long: 14 }))],
  plate: [at(12, 16, plate({ sets: 'open', weight: 1 })), at(6, 16, crate({ id: 'box' }))],
  valve: [at(8, 16, valve({ sets: 'open', turns: 2, keep: true }))],
  dial: [at(8, 16, dial({ name: 'shows', right: 'fish', sets: 'open', keep: true }))],
  order: [
    at(6, 16, button({ sets: 'low' })),
    at(10, 16, button({ sets: 'high' })),
    at(8, 13, order({ sets: 'open', of: ['high', 'low'] })),
  ],
  all: [
    at(6, 16, lever({ sets: 'left' })),
    at(10, 16, lever({ sets: 'right' })),
    at(0, 0, all({ sets: 'open', when: ['left', '!right'] })),
  ],
  wire: [
    at(8, 16, lever({ sets: 'open' })),
    at(
      8,
      15,
      wire({
        when: 'open',
        path: [
          [0, -5],
          [12, -5],
        ],
      }),
    ),
  ],
  // The floor is open at columns 11 to 13, row 17: the deck lies level with it.
  lift: [at(12, 17, lift({ path: [[0, -6]] }))],
  pan: [at(12, 16, pan({ id: 'scale', lift: 1.5, rise: 6 })), at(6, 16, crate({ id: 'box' }))],
  walker: [at(8, 14, walker({ id: 'slab', by: 'still', path: [[12, 0]], back: 4 }))],
  swing: [at(12, 1, swing({ long: 12 }))],
  bob: [at(16, 1, bob({ id: 'boat', long: 13, map: ['=:::=', '====='] }))],
  pendulum: [at(16, 1, pendulum({ long: 13, swing: 4 }))],
  wheel: [at(16, 10, wheel({ radius: 5, arms: 4, period: 18 }))],
  seesaw: [at(12, 16, seesaw({ wide: 7, side: -1 })), at(6, 16, stone({ id: 'stone' }))],
  spring: [at(10, 16, spring({ power: 8 }))],
  crumble: [at(14, 14, crumble({ wide: 4 }))],
  // The roof hangs down to row 12 above it.
  icicles: [at(14, 13, icicles({ id: 'ice', wide: 2, long: 4 }))],
  // The floor is open at columns 10 to 18, row 17: the belt lies level with it.
  belt: [at(14, 17, belt({ wide: 9, speed: 70, reverse: 'open' })), at(6, 16, lever({ sets: 'open' }))],
  draft: [at(12, 16, draft({ w: 3, h: 9, power: 110 }))],
  gust: [at(20, 16, gust({ w: 480, dir: 1, speed: 160, rhythm: [4, 3] }))],
  thermal: [at(12, 16, thermal({ h: 160 }))],
  washing: [at(20, 16, gust({ rhythm: [3, 3] })), at(20, 16, washing())],
  socket: [
    at(8, 16, socket({ id: 'cell', gives: 'power', look: 'battery' })),
    at(14, 16, socket({ id: 'lock', takes: 'power', sets: 'open', keeps: true })),
  ],
  // The roof hangs down to row 8 above it.
  ring: [at(16, 9, ring({ id: 'ring' }))],
  exchange: [
    at(
      14,
      16,
      exchange({
        id: 'office',
        lines: [
          { label: 'sun', gives: 'power' },
          { label: 'fish', takes: 'power', sets: 'open' },
        ],
      }),
    ),
  ],
  fed: [at(8, 16, lever({ sets: 'open' })), at(14, 16, fed({ when: 'open', count: 4 }))],
  piece: [
    at(
      14,
      14,
      piece({
        id: 'slab',
        map: ['=......=', '........', '........', '........', '========'],
        things: {},
        chains: [0, 7],
        path: (it, w) => [it.x0 + 48 * Math.sin(w.time), it.y0],
      }),
    ),
  ],
}

/** What of the ground of an example is not as in the plain room: row, column, signs. */
const wall = Array.from({ length: 13 }, (_, row) => [row + 1, 20, '='])
const lowered = (rows, from, wide) =>
  Array.from({ length: rows }, (_, n) => [n + 1, from, '='.repeat(wide)])
const grounds = {
  gate: wall,
  door: wall,
  cracked: wall,
  weatherDoor: lowered(12, 19, 3),
  hatch: [
    [17, 12, '..'],
    [18, 12, '..'],
  ],
  lift: [[17, 11, '...']],
  icicles: lowered(12, 12, 5),
  belt: [[17, 10, '.........']],
  ring: lowered(8, 13, 7),
}

const span = 40
const write = (row, col, signs) => row.slice(0, col) + signs + row.slice(col + signs.length)
function plain(patches = []) {
  const rows = Array.from({ length: 20 }, (_, n) =>
    n < 1 || n > 16 ? '='.repeat(span) : '=' + '.'.repeat(span - 2) + '=',
  )
  for (const [row, col, signs] of patches) rows[row] = write(rows[row], col, signs)
  return rows.join('\n')
}

export const origin = [96000, 6404]
const land = (id, rooms, things = []) => ({ id, at: origin, look, rooms, things })

/** The land of one example. */
export const example = (name) =>
  land('guide-' + name, [{ at: [0, 0], map: plain(grounds[name]) }], examples[name])

/** Two ropes to let down, played in tests/lands/kit/places.test.mjs: a ledge up to column 12, seven squares high. */
export const coils = land(
  'guide-coils',
  [{ at: [0, 0], map: plain(lowered(7, 1, 12).map(([row, ...rest]) => [row + 9, ...rest])) }],
  [
    // The ground ends after column 12, and the cellar lies seven squares below.
    at(12, 9, coil({ id: 'cellar-rope', long: 6, beside: 1 })),
    // It hangs in the shaft and falls when somebody above has been met.
    at(30, 2, coil({ id: 'shaft-rope', long: 12, hook: true, when: 'friend' })),
  ],
)

// Three small pictures on the wall: what the dials have to show.
const clue = {
  paint(it, b) {
    for (const [n, name] of ['moon', 'fish', 'key'].entries())
      picture(b, name, it.x + (n - 1) * 24, it.y - 8)
  },
}

/** The recipes. Their maps are the upper left corners of a room; the rest of it is rock. */
export const recipes = {
  twoLevers: {
    map: `
==============================
=.............=..............=
=.............=..............=
=.............=..............=
=.............=..............=
=.............=..............=
=............................=
=............................=
=....a........g......b.......=
==============================
`,
    things: {
      a: [
        lever({ sets: 'yard' }),
        wire({
          when: 'yard',
          path: [
            [0, -4],
            [9, -4],
          ],
        }),
      ],
      g: gate({ when: 'yard' }),
      b: lever({ sets: 'yard' }),
    },
  },

  heavyPlate: {
    map: `
==============================
=................=...........=
=................=...........=
=................=...........=
=................=...........=
=................=...........=
=............................=
=............................=
=.....s.....p....g...........=
==============================
`,
    things: {
      s: stone({ id: 'cellar-stone' }),
      p: plate({ id: 'cellar-plate', sets: 'cellar', weight: 2, keep: true }),
      g: gate({ when: 'cellar', style: 'stone' }),
    },
  },

  quickButton: {
    map: `
========================================
=.......................=..............=
=.......................=..............=
=.......................=..............=
=.......................=..............=
=.......................=..............=
=......................................=
=......................................=
=....a..................g......b.......=
========================================
`,
    things: {
      a: button({ sets: 'bank', seconds: 3 }),
      g: gate({ when: 'bank' }),
      b: button({ sets: 'bank', seconds: 3 }),
    },
  },

  calledLift: {
    map: `
==============================
=............................=
=............................=
=............................=
=............................=
=............................=
=.........b..................=
=======...====================
=............................=
=............................=
=............................=
=............................=
=.........a..................=
=======.l.====================
`,
    things: {
      l: lift({ when: 'up', path: [[0, -6]] }),
      a: lever({ sets: 'up' }),
      b: lever({ sets: 'up' }),
    },
  },

  weakFloor: {
    map: `
==============================
=............................=
=............................=
=............................=
=............................=
=............................=
=....s.......................=
============.c.====---========
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
=...................f........=
==============================
`,
    things: {
      s: stone({ id: 'attic-stone' }),
      c: cracked({ id: 'attic-floor', w: 3, h: 1, style: 'wood' }),
      f: spring({ power: 9 }),
    },
  },

  scale: {
    map: `
==============================
=.........c..................=
=............................=
=............................=
=............................=
=................=============
=................=============
=................=============
=................=============
=................=============
=....k...........=============
==============.p.=============
`,
    things: {
      c: cord({ sets: 'fetch', long: 8, seconds: 4 }),
      p: pan({ id: 'grain-pan', lift: 1.5, rise: 6, lower: 'fetch' }),
      k: crate({ id: 'grain-box' }),
    },
  },

  threeDials: {
    map: `
==============================
=............................=
=............................=
=............................=
=.....C......................=
=............................=
=............................=
=...x...y...z................=
====================h.========
====================..========
=............................=
=.....................---....=
=............................=
=............................=
==============================
`,
    things: {
      C: { kind: clue, free: true },
      x: dial({ id: 'dial-x', name: 'x', right: 'moon', sets: 'x-right' }),
      y: dial({ id: 'dial-y', name: 'y', right: 'fish', sets: 'y-right' }),
      z: dial({ id: 'dial-z', name: 'z', right: 'key', sets: 'z-right' }),
      h: [
        hatch({ when: 'vault' }),
        all({ id: 'vault', sets: 'vault', when: ['x-right', 'y-right', 'z-right'], keep: true }),
      ],
    },
  },

  cordsInOrder: {
    map: `
==============================
=...x....y....z.....=........=
=...................=........=
=........o..........=........=
=...................=........=
=...................=........=
=............................=
=............................=
=...................g........=
==============================
`,
    things: {
      x: cord({ sets: 'cord-x', long: 6 }),
      y: cord({ sets: 'cord-y', long: 6 }),
      z: cord({ sets: 'cord-z', long: 6 }),
      o: order({ id: 'cords', sets: 'belfry', of: ['cord-y', 'cord-x', 'cord-z'] }),
      g: gate({ when: 'belfry' }),
    },
  },

  batteryAndCable: {
    map: `
==============================
=..................=.........=
=..................=.........=
=..................=.........=
=..................=.........=
=..................=.........=
=............................=
=............................=
=...b.......p..l...g.........=
==============================
`,
    things: {
      b: socket({ id: 'cell', gives: 'power', look: 'battery' }),
      p: socket({ id: 'lock', takes: 'power', sets: 'current', keeps: true }),
      l: fed({ when: 'current', count: 3 }),
      g: gate({ when: 'current', style: 'brass' }),
    },
  },

  ringOverPit: {
    map: `
==============================
=.............r..............=
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
==========............========
==========............========
==========............========
==========............========
==========............========
==========^^^^^^^^^^^^========
==============================
`,
    things: {
      r: ring({ id: 'pit-ring' }),
    },
  },

  draftShaft: {
    map: `
==============================
=............................=
=............................=
=............................=
=............................=
=............................=
=..............===============
=..............===============
=..............===============
=..............===============
=..............===============
=..............===============
=....a......d..===============
==============================
`,
    things: {
      a: lever({ sets: 'fan' }),
      d: draft({ w: 3, h: 9, when: 'fan' }),
    },
  },

  beltThroughHole: {
    map: `
==============================
=................=...........=
=................=...........=
=................=...........=
=............................=
=............................=
=................g...........=
=............========........=
=............========........=
=...c.............p.=........=
=========....b....============
`,
    things: {
      c: crate({ id: 'parcel' }),
      b: belt({ wide: 9, speed: 70 }),
      p: plate({ sets: 'parcel-in' }),
      g: gate({ when: 'parcel-in' }),
    },
  },

  keptShrine: {
    map: `
==============================
=...................=........=
=...................=........=
=...................=........=
=...................=........=
=...................=........=
=............................=
=............................=
=....l.......r......g........=
==============================
`,
    things: {
      l: lantern({ id: 'moth-lantern' }),
      r: rest({
        id: 'moth-shrine',
        takes: 'moth-lantern',
        sets: 'moths',
        keep: true,
        look: 'pedestal',
      }),
      g: gate({ when: 'moths' }),
    },
  },

  cabinOverPit: {
    map: `
==============================
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
=...a.....................b..=
=======..c...............=====
=======..................=====
=======..................=====
=======..................=====
=======..................=====
=======^^^^^^^^^^^^^^^^^^=====
==============================
`,
    things: {
      a: lever({ sets: 'cabin' }),
      b: lever({ sets: 'cabin' }),
      c: piece({
        id: 'cabin',
        map: ['======', '......', '......', '......', '..l...', '======'],
        things: { l: lever({ sets: 'cabin' }) },
        chains: [0, 5],
        path(it, w) {
          const goal = w.on(it.land, 'cabin') ? 12 : 0
          it.out = toward(it.out ?? goal, goal, 5 / 120)
          return [it.x0 + it.out * 16, it.y0]
        },
      }),
    },
  },

  seesawThrow: {
    map: `
==============================
=............................=
=............................=
=............................=
=................s...........=
=.............==h.============
=======......................=
=======......................=
=======......................=
=======......................=
=======......................=
=======......................=
=======...a...v..............=
==============================
`,
    things: {
      a: lever({ sets: 'drop' }),
      s: stone({ id: 'throw-stone' }),
      h: hatch({ when: 'drop' }),
      v: seesaw({ wide: 7, side: -1 }),
    },
  },
}

const filled = (map) => {
  const rows = map.trim().split('\n')
  while (rows.length < 20) rows.push('')
  return rows.map((row) => row.padEnd(span, '=')).join('\n')
}
const five = 5

/** Where the room of a recipe begins, in squares of the land. */
export const cornerOf = (name) => {
  const n = Object.keys(recipes).indexOf(name)
  return [(n % five) * span, Math.floor(n / five) * 20]
}

export default land(
  'guide-moving',
  Object.entries(recipes).map(([name, { map, things }]) => ({
    at: cornerOf(name).map((v, n) => v / [span, 20][n]),
    name,
    map: filled(map),
    things,
  })),
)
