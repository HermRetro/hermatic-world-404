import { left, own, plan, rooms, top, wide } from '../guide-strange-rooms.js'
import { look as plain } from '../../helpers/look.js'
import { at } from '../../../src/lands/kit/place.js'
import { ink } from '../../../src/art/brush.js'
import { ripple } from '../../../src/lands/kit/screen/effects.js'
import { zone } from '../../../src/lands/kit/screen/zone.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { find } from '../../../src/lands/kit/parts/finds/find.js'
import { square } from '../../../src/lands/kit/parts/squares/square.js'
import { hole } from '../../../src/lands/kit/parts/squares/hole.js'
import { keyhole, lensRing, outline, rings } from '../../../src/lands/kit/parts/instruments/index.js'
import { bygone } from '../../../src/lands/kit/parts/tapes/bygone.js'
import { chime } from '../../../src/lands/kit/parts/tapes/chime.js'
import { echo } from '../../../src/lands/kit/parts/tapes/echo.js'
import { humming } from '../../../src/lands/kit/parts/tapes/humming.js'
import { listener } from '../../../src/lands/kit/parts/tapes/listener.js'
import { sings } from '../../../src/lands/kit/parts/tapes/sings.js'
import { tape } from '../../../src/lands/kit/parts/tapes/tape.js'
import { copies } from '../../../src/lands/kit/parts/oddities/copies.js'
import * as fallen from '../../../src/lands/kit/parts/oddities/fallen.js'
import { gapFall, squareLamp } from '../../../src/lands/kit/parts/oddities/light.js'
import * as shadows from '../../../src/lands/kit/parts/oddities/shadows.js'
import * as signs from '../../../src/lands/kit/parts/oddities/signs.js'
import * as weather from '../../../src/lands/kit/parts/oddities/weather.js'

// What docs/parts/strange.md shows, in the same words: a long hall with every example in it, below it a
// room for each recipe, and at the bottom a hall without an end. The test holds the guide to this file.
const { loadingWell, lostPointer, selection, tooltip } = fallen
const { catShadow, lateTracks, oldMirror, wrongShadow } = shadows
const { gapDoor, lostPicture, scrollbar, slippedTile, stuckClock, swappedSign } = signs
const { sameLeaf, stuckBird, stuckRain } = weather

// ---- examples: a hall ten rooms long, its floor is row 16

const bough = {
  floor: (it, x) => it.y - 40 * Math.cos((x - it.x) / 60),
  floorAt: { kind: 'wood' },
  paint(it, b, w) {
    for (let x = Math.round(it.x - it.w / 2); x <= it.x + it.w / 2; x++)
      b.d(ink, x, Math.round(it.kind.floor(it, x, w)), 1, 4)
  },
}
const cap = {
  prompt: () => 'Turn over',
  use(it, w, h) {
    w.turn(h)
    return 'operate'
  },
  paint: (it, b) => b.d(ink, it.x - 6, it.y - 12, 12, 12),
}
const examples = [
  at(5, 15, { kind: bough, id: 'bough', w: 160, h: 48 }),
  at(18, 15, { kind: cap, id: 'cap', w: 12, h: 12 }),

  at(44, 15, keyhole({ id: 'plate', sets: 'running', seconds: 6 })),
  at(50, 15, rings({ id: 'jar', of: 'glass', sets: 'jar-open' })),
  at(56, 15, lamp({ look: 'storm' })),
  at(59, 15, lensRing({ id: 'ring', aim: 'right', sets: 'shines' })),
  at(
    72,
    15,
    outline({
      id: 'table',
      lines: [[[-24, 0], [-24, -40], [24, -40], [24, 0]]], // prettier-ignore
      ring: [24, -18],
      solid: [[-24, 24, -40]],
      sets: 'table',
    }),
  ),

  at(84, 15, tape({ tune: 'tide' })),
  at(90, 15, listener({ id: 'flower', tune: 'tide', sets: 'bloomed' })),
  at(98, 15, humming({ sound: 'croak', look: 'frog', id: 'frog' })),
  at(104, 15, chime({ id: 'bell', note: 2, sets: 'rung', seconds: 6 })),
  at(110, 15, echo({ id: 'shell' })),
  at(116, 15, sings({ id: 'glasses', order: [0, 2, 4], songs: { sung: [4, 2, 0] }, keep: true })),

  at(124, 15, square({ id: 'moss', from: 'grass', home: 'gap' })),
  at(134, 13, hole({ id: 'gap', keep: 'whole', view: 'stars' })),
  at(150, 15, bygone({ walk: 50, does: 'sweep', coat: 1 })),

  at(165, 15, copies({ id: 'mushrooms', of: 'mushroom', count: 4, odd: 3, sets: 'popped' })),
  at(172, 15, lostPointer({ id: 'pointer', clicks: 'lit' })),
  at(176, 15, squareLamp({ id: 'lit', lit: false })),
  at(182, 15, loadingWell({ id: 'well', takes: 3, sets: 'water' })),
  at(188, 15, selection({ id: 'picked' })),
  at(194, 15, tooltip({ text: 'floor (1)' })),
  at(198, 15, gapFall()),

  at(205, 15, wrongShadow({ points: 'up' })),
  at(210, 15, catShadow()),
  at(217, 15, oldMirror({ view: 'snow' })),
  at(228, 15, lateTracks()),
  at(235, 15, stuckRain()),

  at(245, 15, gapDoor({ view: 'sea', to: [30, 0] })),
  at(250, 11, slippedTile({ id: 'tiles', sets: 'tiled' })),
  at(256, 15, swappedSign({ id: 'sign', text: 'THE LAKE', points: -1, sets: 'read' })),
  at(262, 11, lostPicture({ id: 'picture', view: 'snow', sets: 'arrived' })),
  at(268, 11, scrollbar({ id: 'scroll', sets: 'bottom' })),
  at(275, 11, stuckClock({ id: 'clock', sets: 'struck' })),

  at(285, 15, stuckBird({ id: 'bird', sets: 'flown' })),
  at(292, 15, sameLeaf()),
  at(305, 15, zone({ w: 160, h: 96, effects: [ripple({ reach: 2 })] })),
]
const hall = Array.from({ length: 8 }, (_, n) => ({
  at: [n, 0],
  map: plan('.'.repeat(wide) + '\n' + '#'.repeat(wide)),
}))

// ---- a hall without an end: three stretches of eighty squares that look the same, and what lies behind

const stretch = {
  map: `
##............................................................................##
................................................................................
................................................................................
.........................................l......................................
################################################################################
`,
  things: { l: lever({ sets: 'awake', keep: true }) },
}
const endless = [0, 2, 4].map((n) => ({
  at: [n, 2],
  map: plan(stretch.map),
  things: stretch.things,
}))
const end = {
  at: [6, 2],
  map: plan('.'.repeat(39) + '#\n......................................s#\n' + '#'.repeat(wide)),
  things: { s: find({ id: 'acorn', way: 'take', name: 'an acorn' }) },
}
const period = 1280
function again(land, w) {
  const { x, y } = w.hero
  if (w.on(land, 'awake') || y < top + 640) return
  if (x > left + 2 * period) w.shift(-period)
  else if (x < left + period) w.shift(period)
}

/** Any place in the hall of examples, by its square. */
export const along = (col, row = 15) => ({ x: left + 16 * col + 8, y: top + 16 * (row + 1) })

export default {
  id: 'guide-strange',
  at: [left, top],
  look: {
    ...plain,
    repeats: period,
    screen: (scene) => own.flatMap((one) => one.screen?.(scene) ?? []),
  },
  rooms: [...hall, ...rooms, ...endless, end],
  things: examples,
  ground(land, w) {
    for (const one of own) one.ground?.(land, w)
  },
  page(x, y, w, land) {
    if (y < top + 320 || y >= top + 640) return 'now'
    return own[Math.floor((x - left) / 640)]?.page?.(x, y, w, land) ?? 'now'
  },
  step(land, w, dt) {
    for (const one of own) one.step?.(land, w, dt)
    again(land, w)
  },
}
/** Where she comes into the hall without an end. */
export const middle = { x: left + period + 160, y: top + 640 + 16 * 16 }
