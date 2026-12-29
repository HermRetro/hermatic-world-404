import { act } from '../../kit/stance.js'
import { at } from '../../kit/place.js'
import * as small from '../look/small.js'
import { trifle } from '../parts/trifle.js'
import { later } from './ways.js'

// The Deaf Room, the Long Quiet and the Fifth Cup.
export const lowest = [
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
    73,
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
      id: 'bell-hook', dx: -10, reach:5, w:10,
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
