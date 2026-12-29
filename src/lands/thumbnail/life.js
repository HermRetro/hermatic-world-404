import { at } from '../kit/place.js'
import {
  bats,
  cat,
  dove,
  frog,
  hare,
  hedgehog,
  mouse,
  pigeon,
  puffin,
  spider,
} from '../kit/parts/creatures/index.js'
import { sign } from '../kit/parts/notes/sign.js'
import { birds } from './parts/life/birds.js'
import { cloud } from './parts/life/cloud.js'
import { house } from './parts/life/house.js'
import { jay } from './parts/life/jay.js'
import { paintedWindow } from './parts/life/sayings.js'
import { tenant } from './parts/life/tenant.js'
import { answers, trifle } from './parts/life/trifles.js'
import { inDots, inLight } from './parts/dotted.js'
import { signs } from './texts.js'

// Who lives on this hill besides Luz, the flock, the moths and the snail, and what answers when it is touched. All of
// them obey its law: without light a hare is three squares that sit up when somebody comes.

const grey = { a: '#857d96', b: '#b7adc4', c: '#fff3bb' }
const brown = { a: '#8a6a5a', b: '#b98f70', c: '#fff3bb' }
const dark = { a: '#4a4264', b: '#6d6389', c: '#ffcc87' }
const white = { a: '#c5b6b1', b: '#f2dcc2', c: '#ed965b' }
const green = { a: '#4d8a80', b: '#8fbf9a', c: '#fff3bb' }

// Every other one of the colony, where it sleeps.
const roost = (it) => it.mood !== 'fly' && it.roosts[it.side].spots.filter((_, n) => n % 2 === 0)

const animals = [
  // In the west, where hardly anybody comes.
  at(40, 49, inDots(puffin({ id: 'puffin', range: 20 }), [['bc', 'ab']], white)),
  at(41, 66, inDots(spider({ id: 'thread', drop: 70 }), [['aca']], dark)),
  at(
    58,
    53,
    inDots(
      hare({ id: 'hare', range: 40 }),
      [
        ['.b', 'ab'],
        ['..', 'bb'],
      ],
      brown,
    ),
  ),
  // Under the slope and over it.
  at(81, 31, inDots(hedgehog({ id: 'hedgehog', range: 20 }), [['ab'], ['ba']], brown)),
  at(
    72,
    58,
    inDots(bats({ id: 'bats', count: 7, over: [-150, -24] }), [['a.a.a.a']], dark, { up: -4, roost }),
  ),
  at(
    110,
    21,
    inDots(
      pigeon({ id: 'dove', dye: dove, range: 40 }),
      [
        ['.c', 'bb'],
        ['..', 'bc'],
      ],
      white,
    ),
  ),
  // In the hill.
  at(116, 73, inDots({ ...frog(), id: 'frog' }, [['ab'], ['bb']], green)),
  at(
    140,
    41,
    inDots(mouse({ id: 'album-mouse', nest: -40, range: 36, gathers: false }), [['ab']], grey),
  ),
  at(180, 51, inDots(cat({ id: 'cat', range: 12 }), [['.b', 'ab']], grey)),
  at(
    161,
    51,
    inDots(mouse({ id: 'porch-mouse', nest: 26, range: 20, gathers: false }), [['ba']], brown),
  ),
  at(216, 51, jay),
]

// They are seen from the rooms where there is nothing but air.
const air = [
  at(20, 12, birds({ id: 'six' })),
  at(200, 10, birds({ id: 'four', n: 4, from: 0.52 })),
  at(214, 46, cloud({ over: [203, 230] })),
  at(141, 28, house({ path: [-218, 142], free: true })),
]

// And from those where there is nothing but rock.
const rock = [
  at(48, 66, tenant({ id: 'tenant-west', within: [18, 28, 30, 36] })),
  at(150, 60, tenant({ id: 'tenant-below', within: [66, 28, 88, 31] })),
]

const trifles = [
  at(38, 49, trifle('cairn', { id: 'stack-cairn' })),
  at(36, 51, trifle('shell', { id: 'stack-shell' })),
  at(33, 62, answers({ id: 'last-cup', word: 'Tap', noise: 'porcelain', dx: 40 })),
  at(34, 63, trifle('shell', { id: 'last-shell', dx: -4 })),
  at(34, 60, answers({ id: 'awning-tap', word: 'Tap', noise: 'cloth', w: 24 })),

  at(45, 53, trifle('clock', { id: 'lawn-clock' })),
  at(59, 61, trifle('pot', { id: 'tunnel-pot' })),
  at(77, 61, trifle('mushroom', { id: 'tunnel-mushroom' })),

  at(77, 33, trifle('shell', { id: 'slope-shell' })),
  at(79, 31, trifle('wheel', { id: 'slope-wheel', dx: 6 })),
  at(115, 23, trifle('clock', { id: 'summit-clock' })),

  at(103, 41, trifle('dish', { id: 'gallery-dish' })),
  at(112, 41, sign({ text: signs.net, look: 'panel', stuff: 'pale', font: 'small', up: 35 })),

  at(107, 55, trifle('pail', { id: 'pier-pail' })),
  at(112, 71, trifle('dial', { id: 'hall-dial' })),

  at(120, 25, answers({ id: 'easel-tap', dx: 8, word: 'Tap', noise: 'pencil-paper', up: 26 })),
  at(148, 31, trifle('cairn', { id: 'path-cairn' })),
  at(131, 41, answers({ id: 'paste-tap', word: 'Tap', noise: 'paper', up: 20 })),
  at(126, 41, trifle('books', { id: 'album-books' })),

  at(130, 55, answers({ id: 'sand-tap', word: 'Tap', noise: 'tumble', up: 10 })),
  // Far from the thin wall, where E is for setting down the bottle.

  at(181, 39, trifle('box', { id: 'small-box' })),

  at(178, 51, answers({ id: 'coat-tap', word: 'Tap', noise: 'coin', up: 30, dx: 4 })),
  at(162, 51, paintedWindow({ text: signs.window, dy: -50 })),

  at(221, 51, trifle('shell', { id: 'jetty-shell' })),
  at(228, 51, answers({ id: 'freight-knock', word: 'Knock', noise: 'barrel', up: 20 })),
  // The box is too small for anything one would like to send.
  at(212, 51, inLight(sign({ text: signs.mailbox, look: 'panel', font: 'small', up: 40, era: 'now' }))),
]

export const life = [animals, air, rock, trifles]
