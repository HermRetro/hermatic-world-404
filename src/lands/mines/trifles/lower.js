import { at } from '../../kit/place.js'
import * as small from '../look/small.js'
import { trifle } from '../parts/trifle.js'
import { along } from './ways.js'

// The Canon, the lower hall, the root and the Drowned Level.
export const lower = [
  // The Canon. Every chair complains in a voice of its own.
  ...[0, 1, 2, 3, 4].map((n) =>
    at(
      11,
      55,
      trifle({
        id: 'choir-' + n,
        era: 'now',
        word: 'Rock',
        w: 12,
        h: 20,
        dx: n * 21,
        note: n,
        range: 110,
        sound: 'creak',
      }),
    ),
  ),
  // The lower hall
  at(
    50,
    55,
    trifle({
      id: 'puddle',
      word: 'Splash',
      w: 40,
      h: 8,
      calls: 'splash',
      range: 110,
      dust: { colors: ['#4fb8c9', '#b6f2f5'], vy: -60, gravity: 300 },
    }),
  ),
  at(
    68,
    55,
    trifle({
      id: 'church-bench',
      word: 'Knock',
      w: 24,
      h: 34,
      sound: 'hollow',
      calls: 'knock',
      range: 160,
    }),
  ),
  at(
    113,
    55,
    trifle({
      id: 'rail-east',
      dx: -8,
      word: 'Tap rail',
      draw: small.rails,
      w: 26,
      h: 6,
      sound: 'iron',
      calls: 'clank',
      ...along(7 * 16),
    }),
  ),
  at(
    101,
    55,
    trifle({
      id: 'root',
      word: 'Lean on',
      w: 40,
      h: 40,
      dx: 8,
      does: (it, w) => void w.play(it, 0, { name: 'beat', sound: 'drum', range: 200, up: 30 }),
    }),
  ),
  // The Drowned Level
  at(
    129,
    45,
    trifle({
      id: 'dip',
      word: 'Dip',
      w: 18,
      h: 10,
      dx: 4,
      calls: 'splash',
      range: 200,
      dust: { colors: ['#4fb8c9', '#d8fbff'], vy: -50, gravity: 260 },
    }),
  ),
  at(
    153,
    45,
    trifle({ id: 'changer', word: 'Rummage', w: 50, h: 40, sound: 'glass', calls: 'clank', range: 120 }),
  ),
  at(124, 45, trifle({ id: 'wet-boots', word: 'Empty', draw: small.boot, sound: 'pour', lasts: 2 })),
]
