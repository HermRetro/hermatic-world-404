import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { note } from '../../kit/parts/notes/note.js'
import { cord } from '../../kit/parts/switches/cord.js'
import { cleat } from '../parts/air/cleat.js'
import { lightCrate } from '../parts/air/crate.js'
import { balloonPan } from '../parts/air/pan.js'
import { house } from '../parts/house/house.js'
import { spare } from '../parts/frames.js'
import { biscuit } from '../parts/gallery/biscuit.js'
import { strollers } from '../parts/gallery/strollers.js'
import { stretch } from '../parts/ropewalk/stretch.js'
import { lidRing, pile, uplifted } from '../parts/cargo/pile.js'
import { customs } from '../parts/customs/goose.js'
import { card, yard } from '../parts/customs/yard.js'
import { station } from '../parts/flags/station.js'
import { chair } from '../parts/visitor/chair.js'
import { shroud } from '../parts/visitor/cloth.js'
import { tether } from '../parts/visitor/tether.js'
import { prints, signs } from '../texts.js'

// The masts, each with its line and its crew. Below the clouds' upper edge the wind comes from the east, above it
// from the west, and the flags stand in it.
const masts = [
  at(24, 32, station('west', { way: -1, top: 124, line: { bare: true }, crew: null, relay: null })),
  at(
    66,
    36,
    station('row', {
      way: -1,
      crew: { seats: [18, 30, 42, 54], toyX: 71 },
      relay: { crate: 71 },
      // Beside this rock is a gap: their line goes over to the post of the bunkhouse.
      wash: { long: 131, tied: true },
    }),
  ),
  at(91, 55, station('lee', { line: { pinned: 11, top: 92 }, relay: null })),
  at(106, 17, station('ada', { line: { says: ['kettle', 'come'] } })),
  at(153, 21, station('bram', { line: { says: ['kettle', 'come'] } })),
  at(
    170,
    39,
    station('hall', {
      way: -1,
      top: 108,
      line: { gap: 23, calm: '!loading' },
      crew: { seats: [-72, -60, -34, 18], toyX: 40, lifted: uplifted, lift: 6 },
      // The pile leaves them this much room for their toys.
      relay: { crate: 40 },
    }),
  ),
  at(218, 11, station('crown', { arm: 44, line: { more: spare }, crew: { seats: [32] } })),
  at(226, 33, station('field', { way: -1, arm: 44, wash: null })),
  at(236, 51, station('dock', { way: -1, top: 92, line: { gap: 21 } })),
]

// 4. Where is she? The planks at the yards, for whoever has a flag of her own.
const visitor = [
  at(66, 36, chair({ mast: 'row', dx: -16, up: 27 })),
  at(91, 55, chair({ mast: 'lee', up: 48, slings: true })),
  at(106, 17, chair({ mast: 'ada', dx: 16, up: 7, tether: true })),
  at(107, 19, tether({ id: 'tether', mast: 'ada', dy: -14 })),
  at(153, 21, chair({ mast: 'bram', dx: 16, up: 11 })),
  at(170, 39, chair({ mast: 'hall', up: 26, slings: true })),
  at(218, 11, chair({ mast: 'crown', dx: 20, up: 4 })),
  at(226, 33, chair({ mast: 'field', dx: -16, up: 12 })),
  at(236, 51, chair({ mast: 'dock', dx: -16, up: 47 })),
  at(218, 11, shroud()),
]

// 1. The first string: a balloon under a ledge that is six squares up.
const string = at(73, 55, cleat({ id: 'string' }))

// 2. Heavier than nothing. A crate and the balloon of the deck are of one weight, and so is she.
const heavier = [
  at(74, 49, balloonPan({ id: 'pan', wide: 5, rise: 12, low: 'pan-low', high: 'pan-high' })),
  at(75, 48, lightCrate({ id: 'pan-crate' })),
  at(77, 34, cord({ sets: 'pan-low', seconds: 5, long: 13 })),
  at(71, 29, cord({ sets: 'pan-high', seconds: 5, long: 6 })),
  // On the terrace of the Row there is another string, and two crates to play with.
  at(57, 36, cleat({ mast: 'row' })),
  at(53, 36, lightCrate({ id: 'row-crate-1' })),
  at(55, 36, lightCrate({ id: 'row-crate-2' })),
]

// 3. Backwards. The way up on the left begins by going to the right.
const backwards = [
  at(11, 55, stretch({ id: 'stretch', up: 36, sets: 'flung' })),
  at(15, 55, label({ text: prints.rope, look: 'card' })),
]

// 5. The casting vote.
const between = house({ id: 'house', corner: [124, 32] })

// 6. The biscuit floor. Seven pieces, a tin on the far side, and a balloon at the mast for whoever asks for one.
const gallery = [
  Array.from({ length: 7 }, (_, n) => at(165 + 3 * n, 30, biscuit({ id: 'biscuit-' + (n + 1) }))),
  at(174, 30, strollers({ id: 'strollers' })),
  at(160, 30, note({ id: 'page:kit-3', dx: -4, dy: -11, free: true })),
]

// 7. Everything but. There is no flag for cargo.
const cargo = [
  at(178, 39, pile({ id: 'pile' })),
  at(178, 39, lidRing({ id: 'lid-ring', sets: 'hatch' })),
]

// 8. Nothing to declare.
const declared = [
  at(243, 32, customs({ id: 'customs', sets: 'goose' })),
  at(250, 32, yard({ id: 'yard' })),
  at(249, 32, label({ text: prints.tarp, look: 'stake', up: 26 })),
  at(257, 32, card({ id: 'card', when: 'goose', text: prints.passed })),
  at(239, 32, label({ text: signs.customs, look: 'stake' })),
]

// BALLOON COME brings one to every mast with a crew.
const balloons = [
  at(100, 17, cleat({ mast: 'ada', fills: false })),
  at(158, 21, cleat({ mast: 'bram', fills: false })),
  at(183, 39, cleat({ mast: 'hall', fills: false })),
  at(209, 11, cleat({ mast: 'crown', fills: false })),
  at(223, 33, cleat({ mast: 'field', fills: false, dx: -10 })),
  at(231, 51, cleat({ mast: 'dock', fills: false })),
]

/** Puzzles 1 to 8. */
export const puzzles1 = [
  masts,
  visitor,
  string,
  heavier,
  backwards,
  between,
  gallery,
  cargo,
  declared,
  balloons,
].flat(3)
