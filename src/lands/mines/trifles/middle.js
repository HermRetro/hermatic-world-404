import { at } from '../../kit/place.js'
import { blackboard } from '../../kit/parts/notes/blackboard.js'
import * as small from '../look/small.js'
import { trifle } from '../parts/trifle.js'
import { signs } from '../texts.js'
import { along, later, slowing, spin } from './ways.js'

// The adit, the two balconies and the Points.
export const middle = [
  // The West Adit
  // Beside the face, not before it.
  at(12, 35, blackboard({ id: 'slate', text: signs.oldMouth, width: 118, dx: 6 })),
  at(
    18,
    34,
    trifle({
      id: 'drip-bowl',
      word: 'Tip out',
      draw: small.bowl,
      w: 20,
      h: 10,
      sound: 'pour',
      lasts: 1,
      every: 4,
      full: 0.4,
      fell: 0,
      does: (it) => void (it.full = 0),
      goes(it, w) {
        if (w.time - it.fell < it.every) return
        it.fell = w.time
        // Empty it rings, and the fuller it is the less.
        w.call('drip', it.x, it.y - 4, it, 40 + 60 * (1 - it.full))
        it.full = Math.min(1, it.full + 0.08)
      },
    }),
  ),
  at(
    32,
    35,
    trifle({
      id: 'worn-straw',
      word: 'Rustle',
      w: 60,
      h: 8,
      calls: 'rustle',
      range: 60,
      dust: { colors: ['#a8743a', '#d9a24e'] },
    }),
  ),
  // The West Balcony, from which a stone takes its time.
  at(
    57,
    40,
    trifle({
      id: 'pebble',
      word: 'Drop stone',
      draw: small.pebbles,
      sound: 'stone-tap',
      rests: 2,
      ...later(1.4, 90, 240, 'stone-tap', 200),
    }),
  ),
  at(
    44,
    34,
    trifle({
      id: 'horseshoe',
      word: 'Touch',
      draw: small.shoe,
      h: 14,
      free: true,
      sound: 'iron',
      calls: 'clank',
      layer: -3,
    }),
  ),
  at(
    73,
    43,
    trifle({
      id: 'loose-board',
      word: 'Step on',
      draw: small.board,
      w: 28,
      h: 6,
      sound: 'creak',
      calls: 'wood',
    }),
  ),
  // The causeway and the east balcony
  at(
    63,
    43,
    trifle({
      id: 'rail-west',
      word: 'Tap rail',
      draw: small.rails,
      w: 26,
      h: 6,
      sound: 'iron',
      calls: 'clank',
      ...along(33 * 16),
    }),
  ),
  at(
    113,
    35,
    trifle({
      id: 'loose-post',
      word: 'Straighten',
      w: 16,
      h: 26,
      sound: 'wood',
      ...later(1.1, 0, -10, 'creak', 70),
    }),
  ),
  at(
    120,
    35,
    trifle({
      id: 'balcony-pebble',
      word: 'Drop stone',
      draw: small.pebbles,
      sound: 'stone-tap',
      rests: 2,
      ...later(1.6, -90, 320, 'stone-tap', 200),
    }),
  ),
  // The Points
  at(
    134,
    35,
    trifle({ id: 'oilcan', era: 'now', word: 'Squeeze', draw: small.oilcan, sound: 'squeak', dx: 4 }),
  ),
  at(
    131,
    35,
    trifle({
      id: 'cart-wheels',
      reach: 4, dx: 4,
      word: 'Spin',
      w: 30,
      h: 40,
      sound: 'wheels',
      rests: 3,
      does: spin,
      goes: slowing(24),
    }),
  ),
  at(
    125,
    33,
    trifle({
      id: 'hoist-hook',
      word: 'Push',
      draw: small.hook,
      w: 40,
      h: 64,
      free: true,
      dx: 8,
      sound: 'chain',
      calls: 'creak',
      lasts: 4,
    }),
  ),
]
