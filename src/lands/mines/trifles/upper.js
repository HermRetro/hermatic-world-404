import { act } from '../../kit/stance.js'
import { at } from '../../kit/place.js'
import * as small from '../look/small.js'
import { trifle } from '../parts/trifle.js'
import { slowing, spin } from './ways.js'

// The upper floor: Shift Change, the Lamp Room, the Whistling Shaft and the Night Watch.
export const upper = [
  // Shift Change
  at(
    8,
    15,
    trifle({
      id: 'kettle',
      dx: 10, reach: 5,
      word: 'Lift lid',
      draw: small.kettle,
      sound: 'kettle',
      calls: 'clank',
      lasts: 1.6,
    }),
  ),
  at(
    41,
    13,
    trifle({ id: 'boot', reach:5, word: 'Shake', draw: small.boot, sound: 'mouse', lasts: 2.4, rests: 1.4 }),
  ),
  // The Lamp Room. All forty take it from each other.
  at(
    46,
    13,
    trifle({
      id: 'forty',
      dx:-6, reach:4,
      word: 'Flick',
      w: 16,
      h: 40,
      sound: 'glass',
      calls: 'chain',
      range: 260,
      up: 40,
    }),
  ),
  at(
    51,
    13,
    trifle({
      id: 'pencil',
      reach: 2, w:8,
      word: 'Rattle',
      draw: small.pencils,
      h: 12,
      free: true,
      dx: -14,
      dy: -24,
      sound: 'pencil',
    }),
  ),
  at(
    78,
    9,
    trifle({
      id: 'coat-rail',
      word: 'Pat',
      draw: small.rail,
      w: 48,
      h: 40,
      free: true,
      sound: 'cloth',
      calls: 'rustle',
      up: 12,
      layer: -3,
    }),
  ),
  at(
    55,
    13,
    trifle({
      id: 'handles',
      dx: -5, reach: 4,
      word: 'Run along',
      draw: small.handles,
      w: 18,
      sound: 'wood',
      layer: -3,
      lasts: 1.6,
      does: spin,
      goes: slowing(5),
    }),
  ),
  // The Whistling Shaft. Somebody up there has a kettle on, and it whistles back.
  at(
    111,
    15,
    trifle({
      id: 'whistle',
      word: 'Whistle',
      w: 22,
      h: 40,
      calls: 'whistle',
      range: 220,
      rests: 2.4,
      does(it, w, h) {
        act(h, 'tilt')
        it.due = w.time + 1.7
      },
      goes(it, w) {
        if (it.due === undefined || w.time < it.due) return
        it.due = undefined
        w.call('kettle', it.x + 8, it.y - 230, it, 260)
      },
    }),
  ),
  at(
    114,
    15,
    trifle({
      id: 'snow',
      word: 'Pat',
      draw: small.snow,
      w: 50,
      h: 8,
      sound: 'snow',
      dust: { colors: ['#f5faff', '#c9d8f0'], count: 10, vy: -26 },
    }),
  ),
  at(99, 15, trifle({ id: 'stuck-pick', word: 'Pull', draw: small.pick, h: 20, note: 1, range: 160 })),
  // The Night Watch. Whoever swings a light here is seen from very far away.
  at(
    136,
    13,
    trifle({
      id: 'signal-lamp',
      word: 'Swing',
      draw: small.signal,
      h: 34,
      sound: 'creak',
      calls: 'chime',
      range: 300,
      up: 24,
      lasts: 3,
      rests: 2,
    }),
  ),
  at(
    147,
    13,
    trifle({
      id: 'cabin-coat',
      word: 'Pat',
      w: 14,
      h: 34,
      dx: 16,
      sound: 'cloth',
      dust: { colors: ['#a98f9e'] },
    }),
  ),
  at(
    156,
    13,
    trifle({
      id: 'cabin-window',
      word: 'Look',
      w: 14,
      h: 40,
      dx: -4,
      sound: 'cloth',
      rests: 3,
      does(it, w) {
        w.glance(it.x - 330, it.y - 120, 2.2)
        return 'look'
      },
    }),
  ),
]
