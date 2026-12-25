import { ink } from '../../art/brush.js'
import { at } from '../kit/place.js'
import { decor } from '../kit/paint/decor.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import {
  basket,
  bed,
  bottle,
  bowl,
  easel,
  heap,
  jar,
  jars,
  mug,
  rolls,
  sharpener,
  stool,
  tape,
} from './look/household.js'
import { col } from './look/place.js'
import { emptyPlace } from './parts/empty-place.js'
import { hung } from './parts/hung.js'
import { pinwheel } from './parts/pinwheel.js'
import { washing } from './parts/washing.js'

// A desk lamp as tall as three of her, bent over the place where the pots stand.
const brass = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
function deskLamp(b) {
  const [dark, mid, light, rim] = brass
  const bar = (x, y, X, Y) => {
    b.line(ink, x, y, X, Y, 7)
    b.line(mid, x, y, X, Y, 5)
    b.line(light, x - 1, y, X - 1, Y, 1)
  }
  bar(20, 90, 12, 46)
  bar(12, 46, 52, 14)
  // Its foot.
  b.d(ink, 2, 88, 38, 8)
  b.d(dark, 3, 89, 36, 6)
  b.d(mid, 3, 89, 36, 3)
  b.d(rim, 4, 89, 34, 1)
  for (const [x, y] of [
    [12, 46],
    [52, 14],
  ]) {
    b.disk(ink, x, y, 6)
    b.disk(mid, x, y, 5)
    b.disk(rim, x - 1, y - 1, 2)
  }
  // Its shade, open downwards.
  for (let v = 0; v < 24; v++) {
    const half = 7 + Math.round(v * 0.72)
    const x = 58 + Math.round(v * 0.35)
    b.d(ink, x - half - 1, 12 + v, 2 * half + 2, 1)
    b.d(dark, x - half, 12 + v, 2 * half, 1)
    b.d(mid, x - half, 12 + v, Math.round(half * 1.4), 1)
    b.d(light, x - half + 2, 12 + v, 3, 1)
  }
  b.d(ink, 42, 36, 50, 2)
  b.d('#fff3bb', 45, 36, 43, 2)
  b.disk('#fff3bb', 66, 38, 5)
}

const deskLight = decor({
  w: 104,
  h: 96,
  paint: deskLamp,
  light: { x: 14, y: -52, radius: 112, color: 0xffcc87, power: 0.75 },
})

// Not there yet on the old page: this land was emptier when it had only just been begun.
const later = (col, row, it) => at(col, row, { ...it, era: 'now' })

export const furniture = [
  at(47, 53, { kind: deskLight }),

  // On the great sheet: somebody much larger than anybody here has put down a mug, and it is still warm.
  at(27, 8, mug),
  at(51, 7, pinwheel({ id: 'pinwheel' })),
  later(74, 4, tape),
  at(144, 1, hung({ id: 'mobile-birds', what: ['bird', 'bird', 'bird', 'bird', 'star'], long: 52 })),
  at(
    214,
    1,
    hung({
      id: 'mobile-fish',
      what: ['fish', 'fish', 'star', 'fish', 'star', 'star'],
      long: 84,
      wide: 46,
    }),
  ),

  // Margin and Curl: where the sheets come from, and where most of them go.
  at(16, 34, rolls),
  at(23, 55, basket),
  at(51, 25, bottle),

  // The Ink Room and the Dog Room are lived in.
  later(65, 53, stool),
  later(76, 53, rolls),
  at(97, 41, lamp({ look: 'paper', cord: 34 })),
  later(91, 53, bowl),
  later(108, 53, bed),

  // Rounds.
  later(121, 53, jar),
  at(133, 53, sharpener),
  at(126, 42, lamp({ look: 'bulb', cord: 22 })),

  // The Hall: whoever cannot decide between two towers works here at night as well.
  later(98, 35, easel),
  later(96, 35, lamp({ look: 'storm', radius: 74 })),
  later(143, 35, stool),

  // The Street, up at the house, and what is in its cellar.
  at(
    194,
    33,
    washing({
      id: 'washing',
      what: [
        ['shirt', 18],
        ['sock', 38],
        ['sock', 50],
        ['apron', 72],
      ],
    }),
  ),
  at(169, 41, { ...jars, free: true }),
  later(178, 47, heap),

  // The end of what is drawn, and one place that has been left free.
  at(222, 33, emptyPlace({ id: 'country', sets: 'country', left: col(200), right: col(224) })),
]
