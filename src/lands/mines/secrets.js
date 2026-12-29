import { collect, drawn, register } from '../kit/text/pages.js'
import { at } from '../kit/place.js'
import { rings } from '../kit/parts/instruments/rings.js'
import { lensRing } from '../kit/parts/instruments/lens-ring.js'
import { lowered } from './parts/lowered.js'
import { find } from '../kit/parts/finds/find.js'
import { note } from '../kit/parts/notes/note.js'
import { sign } from '../kit/parts/notes/sign.js'
import { oldMirror } from '../kit/parts/oddities/shadows.js'
import { squares } from '../squares/list.js'
import drawings from './drawings.js'
import * as small from './look/small.js'
import { board, daysOf } from './parts/board.js'
import { chin } from './parts/chin.js'
import { cushion } from './parts/cushion.js'
import { choirChair } from './parts/furnishings.js'
import { hook42 } from './parts/hook-42.js'
import { knockers } from './parts/knocks.js'
import { stone } from './parts/stone.js'
import { stool } from './parts/stool.js'
import { table } from './parts/table.js'
import { sitter, telescope } from './parts/telescope.js'
import { thirdVoice } from './parts/third.js'
import { trifle } from './parts/trifle.js'
import { papers, prints, signs } from './texts.js'

// Places nobody is sent to. Each shows from outside that there is something, and none of them is needed.
const leaves = drawn(papers, drawings)
const spot = (col, row) => ({ x: 5040 + col * 16 + 8, y: 1284 + row * 16 })

// 1. Three for People: a shelf in the shaft of the cage, for whoever rings three times.
const lid = register({ id: 'sandwiches', ...papers.sandwiches, leaves: [leaves.sandwiches].flat() })
const threeForPeople = [
  at(
    13,
    15,
    trifle({
      id: 'folding-chair',
      word: 'Sit',
      draw: small.folding,
      w: 26,
      h: 34,
      lasts: 2.2,
      rests: 2.4,
      sound: 'wood',
      calls: 'clank',
      sets: 'sat',
      does: (it, w) => w.set(it.land, it.sets, true, true),
      knows: 'tune:errand',
    }),
  ),
  at(13, 15, sign({ id: 'lift-sign', text: signs.lift, look: 'panel', up: 42, width: 110, dx: -2 })),
  at(
    22,
    4,
    trifle({
      id: 'lunch-tin',
      word: 'Open',
      draw: small.tin,
      w: 18,
      lasts: 3,
      sound: 'chest',
      does(it, w) {
        if (it.times < 3) return 'operate'
        collect(w, lid)
        w.read(lid)
        return 'read'
      },
    }),
  ),
  at(23, 4, choirChair({ id: 'lunch-chair', dx: 8 })),
  at(25, 4, trifle({ id: 'lunch-lamp', word: 'Turn', draw: small.wick, sound: 'switch' })),
]

// 3. The nook behind the boarded door. Five have just gone out of it, and nobody has.
const nook = [
  at(
    7,
    26,
    trifle({
      id: 'five-mugs',
      reach: 5,
      word: 'Clink',
      draw: small.mugs,
      w: 18,
      h: 14,
      free: true,
      dy: -4,
      does(it, w) {
        it.last = (it.times - 1) % 5
        w.play(it, it.last, { name: 'chime', sound: 'porcelain', range: 90, aside: it.last * 12 - 25 })
      },
    }),
  ),
  at(
    5,
    28,
    trifle({
      id: 'nook-tally', reach: 3,
      word: 'Add one',
      draw: small.strokes,
      w: 22,
      h: 26,
      dx: -7,
      sound: 'chalk',
      rests: 1,
    }),
  ),
  at(8, 28, {
    ...trifle({
      id: 'warm-bench',
      reach: 4, dx:9,
      word: 'Feel',
      draw: small.warmBench,
      w: 16,
      sound: 'cloth',
      layer: -2,
    }),
  }),
  at(8, 28, knockers({ id: 'from-inside', door: spot(12, 28) })),
]

// 6. Hook 42 and what hangs there once Pim has been, and 17, the board that counts by itself.
const lampRoom = [
  at(49, 9, hook42({ id: 'hook-42', text: prints.tag, holds: 'sent:una', dx: -2, dy: 8 })),
  at(
    71,
    9,
    board({
      id: 'bump-board',
      text: signs.bumpBoard,
      then: prints.oldBoard,
      within: [40, 80],
      sets: 'bumped',
    }),
  ),
  at(
    53,
    13,
    trifle({
      id: 'eleven',
      word: 'Strike',
      draw: small.baked,
      when: (w, it) => daysOf(it, w) >= 11,
      w: 14,
      h: 9,
      dx: 10,
      dy: -24,
      free: true,
      note: 2,
      range: 160,
    }),
  ),
  // The stone beside her bunk sleeps under a cushion, and so does she.
  at(48, 13, stone({ id: 'una-crystal', voice: 'middle', size: 2, radius: 36 })),
  at(48, 12, cushion({ id: 'una-cushion', lies: 'una-crystal' })),
  at(
    51,
    13,
    note({
      id: 'tally',
      reach: 4,
      title: papers.tally.title,
      look: drawings.tally.look,
      leaves: leaves.tally,
      stays: true,
      free: true,
      dx: 2,
      dy: -24,
      when: (w) => !w.found.has('mines/una/has/lamp-beetle'),
    }),
  ),
]

// 11 and 12, what the lens and the fork are good for here.
const withTools = [
  at(153, 13, lensRing({ id: 'cabin-ring', aim: 'left', sets: 'beam', keep: true })),
  at(118, 35, rings({ id: 'bell-jar', dx: 6, reach: 5, of: 'glass', sets: 'jar' })),
  at(111, 27, lowered({ id: 'balcony-chain', long: 5, when: 'jar' })),
  at(107, 31, find({ id: 'bell', name: 'a small bell', way: 'take' })),
]

// 13 and 14. From the east balcony a lamp far away points at a rock that is none. Behind it is a room to change in.
const balcony = [
  at(116, 35, telescope({ id: 'telescope', dx: -4, reach: 6, to: spot(50, 36) })),
  at(48, 37, sitter({ id: 'sitter', of: 'telescope' })),
]
const changingRoom = [
  at(
    117,
    52,
    trifle({
      id: 'five-coats',
      word: 'Pat',
      draw: small.fiveCoats,
      w: 46,
      h: 40,
      free: true,
      dy: 6,
      sound: 'cloth',
      layer: -3,
    }),
  ),
  at(
    117,
    55,
    trifle({
      id: 'shift-bench',
      word: 'Look under',
      draw: small.boots,
      w: 44,
      sound: 'wood',
      layer: -2,
    }),
  ),
  at(119, 55, oldMirror({ id: 'late-mirror', view: 'room', late: 2, dx: -4 })),
]

// 16, 18 and 19: company, a seat from which one hears everything, and a chair that is still warm.
const things = [
  ...['mines-1', 'mines-2', 'mines-3', 'mines-4'].map((art) => {
    const [, x, y] = squares[art].lies
    return { name: 'square:' + art, x, y }
  }),
  { name: 'odd:mines', ...spot(5, 74) },
  { name: 'girl:mines', ...spot(97, 44) },
  { name: 'page:kit-5', ...spot(24, 5) },
  { name: 'page:nell-10', ...spot(50, 28) },
  { name: 'page:visitors-3', ...spot(150, 12) },
  { name: 'tape:nightwatch', ...spot(149, 14) },
  { name: 'item:fork', ...spot(53, 14) },
  { name: 'mines/bell', ...spot(107, 32) },
  { name: 'on:mines/tuesday', ...spot(7, 29) },
  { name: 'on:mines/cup', ...spot(142, 79) },
]
const listening = [
  at(45, 67, chin({ id: 'chin', of: 'old-one', dx: 8, deep: 92 })),
  at(103, 43, stool({ id: 'stool', free: true, hears: things, when: 'heart' })),
  at(18, 55, thirdVoice({ id: 'aunt', mouth: 'second-mouth' })),
  at(
    18,
    55,
    trifle({
      id: 'warm-chair',
      era: 'now',
      word: 'Feel',
      sound: 'cloth',
      dust: { colors: ['#ed965b', '#ffcc87'], glow: true, gravity: -20 },
    }),
  ),
]

// 20. The fifth cup.
const fifth = [at(142, 78, table({ id: 'five-table', sets: 'fifth' }))]

export const secrets = [
  threeForPeople,
  nook,
  lampRoom,
  withTools,
  balcony,
  changingRoom,
  listening,
  fifth,
]
