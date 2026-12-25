import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { cracked } from '../kit/parts/gates/cracked.js'
import { door } from '../kit/parts/gates/door.js'
import { gate } from '../kit/parts/gates/gate.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { big } from '../kit/parts/squares/big.js'
import { cover } from './parts/cover.js'
import { current } from './parts/current.js'
import { grating } from './parts/grating.js'
import { lid } from './parts/lid.js'
import { dry, pins, wet } from './parts/line.js'
import { pin } from './parts/pin.js'
import { pull } from './parts/pull.js'
import { rotor } from './parts/rotor.js'
import { sea } from './parts/sea.js'
import { seam } from './parts/seam.js'
import { spool } from './parts/spool.js'

// Everything that moves the two sides, and every way that is open or shut. Squares are those of the land.

const fires = [
  at(24, 17, campfire({ n: 1 })),
  at(41, 37, campfire({ n: 2 })),
  at(193, 3, campfire({ n: 3 })),
]

const surface = 6
const line = (w, land) => ({ left: land.state.line })
const waters = [
  // The great hall, the Narrows and the water under the Lamp are one sea; so is what lies below their floor.
  sea({
    id: 'sea',
    parts: [
      [40, surface, 146, 57],
      [147, surface, 152, 47],
      [147, 52, 152, 57],
      [153, surface, 173, 57],
      [174, surface, 189, 27],
      [174, 38, 189, 57],
      [190, surface, 199, 57],
    ],
    level: surface,
    pace: 0,
    ends: line,
  }),
  // The inside of the castle is dry until its roof breaks.
  sea({
    id: 'castle-water',
    parts: [[174, 28, 189, 37]],
    level: (w, land) => (w.on(land, 'castle') ? surface : 60),
    ends: line,
  }),
  // The sea that hangs in the Hem. Its surface is up in the well.
  sea({
    id: 'hem-sea',
    parts: [
      [28, 19, 31, 21],
      [2, 22, 39, 57],
    ],
    level: 19,
    pace: 0,
    ends: (w, land) => ({ bottom: land.state.low }),
  }),
]

const zip = [
  seam(),
  pull(),
  ...[
    [62, 37],
    [56, 57],
    [122, 37],
    [168, 37],
  ].map(([col, row], n) => at(col, row, spool({ id: 'spool-' + (n + 1) }))),
  ...pins.map(({ id, col, row, clasp }) => at(col, row, pin({ id, col, clasp }))),
]

// She opens the cage by standing in it, until its floor is a scale for whatever falls onto it.
const inCage = (w, it) => {
  if (w.on(it.land, 'cage')) return true
  if (!w.hero) return false
  const { x, y } = w.hero
  const { left, top } = it.land
  const inside = x > left + 151 * 16 && x < left + 160 * 16 && y > top + 22 * 16 && y < top + 30 * 16
  if (inside && w.plane.pageAt(Math.round(x), Math.round(y) - 20) === dry)
    w.set(it.land, 'cage', true, true)
  return inside
}

const gates = [
  // The well. Its lid opens from above and from below.
  at(29, 18, lid({ id: 'well-lid', wide: 4, style: 'stone' })),
  // The stair to the Low Stacks, and the slab of the hearth.
  at(72, 38, grating({ id: 'card-gate', wide: 6, when: 'card', page: dry })),
  at(44, 38, hatch({ id: 'slab', wide: 3, when: 'hearth', style: 'stone' })),
  at(48, 49, lid({ id: 'ash-flap', wide: 2, style: 'iron', weak: true, up: false })),
  // The iron door of the cellar is bolted on its inside, the grate of the tunnel on the side of the tunnel.
  at(97, 57, door({ id: 'fire-door', side: 'right', tall: 4, style: 'iron', page: dry })),
  at(120, 57, door({ id: 'grate', side: 'right', tall: 4, style: 'iron' })),
  at(150, 28, gate({ id: 'cage-door', tall: 7, when: inCage, page: dry })),
  // A chair stands behind this one, and one of the five volumes that are not from here.
  at(26, 43, door({ id: 'niche', side: 'right', page: dry })),
  // The glass case can be opened by whoever is shut in it.
  at(173, 37, door({ id: 'glass-door', side: 'right', style: 'brass', page: dry })),
  // The case with five gaps turns aside once the thread is whole.
  at(146, 51, gate({ id: 'case', tall: 4, when: 'between', style: 'wood' })),
  at(161, 4, gate({ id: 'shell', tall: 3, when: 'rim', style: 'stone' })),
  // Nothing in the castle's world is heavy enough for its roof.
  at(180, 27, cracked({ id: 'castle-roof', w: 5, h: 2, by: 99, page: wet })),
]

const wide = 5
const inSea = (w, it) =>
  w.on(it.land, 'whale') && w.plane.pageAt(Math.round(it.x), Math.round(it.y) - 40) === wet

export const passages = [
  at(102, 55, rotor({ page: wet })),
  fires,
  waters,
  at(138, 37, current({ cols: 53, rows: 8 })),
  zip,
  gates,
  // The great square lies under the gravel, and only the sea has a way out for it.
  at(178, 57, big({ art: 'seam', when: inSea })),
  at(178, 57, cover({ wide })),
].flat(2)
