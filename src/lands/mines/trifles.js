import { act } from '../stance.js'
import { at } from '../kit/place.js'
import { blackboard } from '../kit/parts/notes/blackboard.js'
import * as small from './look/small.js'
import { trifle } from './parts/trifle.js'
import { signs } from './texts.js'

// What answers when she presses E, room by room, and means nothing by it. What has no `draw` is a place on
// something that somebody else has painted: if that is moved, its line here moves with it.
// A thing that somebody touched rings again and again, slower and slower.
const slowing = (turns) => (it, w) => {
  if (it.due === undefined || w.time < it.due) return
  it.turn++
  it.due = it.turn < turns ? w.time + 0.16 + 0.05 * it.turn : undefined
  w.call('tick', it.x, it.y - it.up, it, 56)
}
const spin = (it, w) => {
  it.turn = 0
  it.due = w.time
}
// Iron carries a sound much faster than the air does: the other end of the rail says it almost at once.
const along = (far) => ({
  does(it, w) {
    it.due = w.time + Math.abs(far) / 1400
  },
  goes(it, w) {
    if (it.due === undefined || w.time < it.due) return
    it.due = undefined
    w.call('clank', it.x + far, it.y - 4, it, 120)
  },
})
const later = (wait, dx, dy, name, range) => ({
  does(it, w) {
    it.due = w.time + wait
  },
  goes(it, w) {
    if (it.due === undefined || w.time < it.due) return
    it.due = undefined
    w.call(name, it.x + dx, it.y + dy, it, range)
  },
})

const upperFloor = [
  // Shift Change
  at(
    8,
    15,
    trifle({
      id: 'kettle',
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
    trifle({ id: 'boot', word: 'Shake', draw: small.boot, sound: 'mouse', lasts: 2.4, rests: 1.4 }),
  ),
  // The Lamp Room. All forty take it from each other.
  at(
    46,
    13,
    trifle({
      id: 'forty',
      word: 'Flick',
      w: 40,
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
    56,
    13,
    trifle({
      id: 'handles',
      word: 'Run along',
      draw: small.handles,
      w: 40,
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

const middleFloor = [
  // The West Adit
  at(9, 35, blackboard({ id: 'slate', text: signs.oldMouth, width: 84, dx: 4 })),
  at(
    18,
    35,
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
    50,
    37,
    trifle({
      id: 'pebble',
      word: 'Drop stone',
      draw: small.pebbles,
      sound: 'stone-tap',
      rests: 2,
      ...later(1.5, 90, 288, 'stone-tap', 200),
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
      word: 'Spin',
      w: 50,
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

const lowerFloor = [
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
    111,
    55,
    trifle({
      id: 'rail-east',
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

const lowest = [
  // The Deaf Room. She can shout as much as she likes.
  at(
    22,
    65,
    trifle({
      id: 'felt-west',
      word: 'Press',
      draw: small.print,
      w: 20,
      h: 26,
      free: true,
      dy: -8,
      lasts: 6,
      layer: -4,
    }),
  ),
  at(
    27,
    65,
    trifle({
      id: 'unheard',
      word: 'Shout',
      w: 18,
      h: 34,
      free: true,
      rests: 1.4,
      does: (it, w, h) => act(h, 'tilt') && undefined,
    }),
  ),
  at(
    33,
    63,
    trifle({
      id: 'ssh',
      word: 'Read',
      draw: small.ssh,
      w: 16,
      h: 20,
      free: true,
      dx: -4,
      does: (it, w, h) => act(h, 'nod') && undefined,
    }),
  ),
  // The bed of the Old One
  at(
    7,
    73,
    trifle({
      id: 'bolster',
      word: 'Plump up',
      w: 30,
      h: 22,
      sound: 'cloth',
      dust: { colors: ['#efe4e0', '#d6c6d2'], vy: -20, gravity: 30 },
      era: 'now',
    }),
  ),
  at(
    15,
    73,
    trifle({
      id: 'mattress',
      word: 'Bounce',
      w: 40,
      h: 20,
      sound: 'spring',
      calls: 'creak',
      range: 90,
      era: 'now',
    }),
  ),
  // The Long Quiet
  at(
    36,
    73,
    trifle({ id: 'prop-west', word: 'Knock', w: 20, h: 40, calls: 'knock', range: 200, sound: 'wood' }),
  ),
  at(
    46,
    74,
    trifle({
      id: 'dead-lamp',
      word: 'Shake',
      draw: small.deadLamp,
      sound: 'glass',
      lasts: 1.8,
      rests: 1,
    }),
  ),
  at(
    61,
    73,
    trifle({
      id: 'road-shoe',
      word: 'Touch',
      draw: small.shoe,
      h: 14,
      free: true,
      dy: -22,
      sound: 'iron',
      calls: 'clank',
      layer: -3,
    }),
  ),
  at(
    84,
    74,
    trifle({
      id: 'oats',
      era: 'now',
      word: 'Rustle',
      w: 40,
      h: 30,
      calls: 'rustle',
      range: 120,
      dust: { colors: ['#d9a24e', '#ffcc87'] },
    }),
  ),
  at(
    110,
    73,
    trifle({ id: 'prop-east', word: 'Knock', w: 20, h: 40, calls: 'knock', range: 200, sound: 'wood' }),
  ),
  at(
    89,
    66,
    trifle({
      id: 'gallery-stones',
      word: 'Drop stone',
      draw: small.pebbles,
      sound: 'stone-tap',
      rests: 2,
      ...later(0.7, 110, 96, 'stone-tap', 160),
    }),
  ),
  // The Fifth Cup
  at(
    124,
    65,
    trifle({
      id: 'bell-hook',
      word: 'Swing',
      draw: small.shoe,
      h: 14,
      free: true,
      sound: 'chain',
      layer: -3,
    }),
  ),
  at(
    143,
    67,
    trifle({ id: 'wax', word: 'Press thumb', draw: small.wax, w: 14, h: 6, sound: 'muffled', lasts: 5 }),
  ),
  at(
    133,
    73,
    trifle({
      id: 'tea-chest',
      word: 'Knock',
      draw: small.chest,
      w: 22,
      h: 18,
      sound: 'hollow',
      calls: 'knock',
      range: 160,
      layer: -2,
    }),
  ),
  at(
    136,
    78,
    trifle({
      id: 'cards',
      word: 'Deal',
      w: 30,
      h: 26,
      dx: 4,
      sound: 'cards',
      dust: { colors: ['#fff3bb', '#a45658'], count: 4 },
    }),
  ),
  at(
    150,
    78,
    trifle({ id: 'fifth-kettle', word: 'Lift lid', draw: small.kettle, sound: 'kettle', lasts: 1.6 }),
  ),
]

export const trifles = [upperFloor, middleFloor, lowerFloor, lowest]
