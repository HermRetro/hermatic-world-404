import { at } from '../../kit/place.js'
import { crate } from '../../kit/parts/loads/crate.js'
import { piece } from '../../kit/parts/pieces/index.js'
import { square } from '../../kit/parts/squares/square.js'
import { hillside } from '../look/hillside.js'
import { hatOnBench, hedgehog, kettle, lodger, pumping, swinging } from '../small/hill.js'
import { snail } from '../parts/snail.js'
import { apple, bench, dinghy, evening, kitchen, pine, pump } from '../look/uphill.js'
import { loose } from '../parts/loose.js'
import { groove, outlook, thumb, upward } from '../parts/scroll.js'
import { word } from '../parts/words.js'
import { prints } from '../texts.js'

// Not quite the end. A hillside twenty-two squares wide and seventy-six high, of which thirty-three rows can
// be seen at a time. The bar beside it sinks under whatever weighs something, and the hill comes up twice as
// far. Right at the end the rock with the pump covers the crawl hole in the left frame, rows 39 and 40. With
// the crate under the bar it ends one square early, and the rock is level with the hole.
//
// Rows of the hill count from 0. With the bar at the top row 0 is row 24 of the land. The first three columns
// are air wherever a doorway could be blocked.
const map = `
   :::::::::::::::::::
   :::::::::::::::::::
   :::::::::::::::::::
   :::::::::::::::::::
   ::::::c::::::::::::
   ::::::==:::::::::::
   :::t::==:u:::::::::
   ###########::::::::
   ###########::::::::
   ###########:s::::::
   :#############:::::
   :#############:::::
   :#############:::::
   :::#############:::
   :::#############:::
   :::#############:v:
   :::::#####......###
   :::::#####......###
   :::::::......h..###
   :::::::....########
   :::::::....########
   :::::::....########
   ::::::#############
   ::::::#############
   ::::::#############
   :::###############:
   :::###############:
   :::#############:::
   ___#############:::
   ::::############:::
   :::::::=========:::
   :___:::=........:::
   :::::::=........:::
   :::::::=........:::
   ::::___=........:::
   :::::::=........:::
   :::::::=.b.k....:::
   :___:::=========:::
   :::::::=========:::
   :::::::#########:::
   ::::___.........###
   ::::::..........###
   ::::::..........###
   :___::....#########
   ::::::....#########
   ::::::....#########
   :::::==############
   :a:::==############
   ###################
   ###################
   ###################
   ############.......
   ::##########.......
   :::::#######.......
   :::::#######.......
   :::::#######...n...
   :::::::############
   ::::::.############
   :p::::..###########
&&&&&&&::....#########
&&&&&&&::.....########
   :&&&::......#######
   :::####.......####.
   :::####............
   ::::#######........
   ::::#######........
   ::::#######...w....
   ::::###############
   ::::###############
   ::::###############
   ::::::#############
   ::::::#############
   :d::::#############
   ###################
   ###################
   ###################
`
const rows = map.split('\n').slice(1, -1)

const left = -2640
const top = 2564
// Sitting in the Reading Room she is as good as in front of the hill.
const reading = (h) =>
  h.x > left + 200 * 16 && h.x <= left + 208 * 16 && h.y > top + 37 * 16 && h.y < top + 43 * 16

export const bar = [
  outlook({
    id: 'evening',
    of: 'hillside',
    wide: 352,
    tall: 880,
    art: evening,
    x: left + 219 * 16,
    y: top + 56 * 16,
  }),
  piece({
    id: 'hillside',
    corner: [208, 24],
    x: left + 219 * 16,
    y: top + 100 * 16,
    window: [208, 23, 22, 33],
    look: hillside,
    driven: true,
    path: (it) => [it.x, it.y],
    map: rows,
    things: {
      t: pine(92),
      u: pine(70),
      c: crate({ id: 'hill-crate' }),
      v: pine(40),
      b: [
        loose({ id: 'loose-board', sets: 'board' }),
        square({
          art: 'overflow-5',
          only: 'board',
          trust: 'board',
          place: (w, it) => [
            it.aboard.x + 16 * 12.5 - it.aboard.w / 2,
            it.aboard.y - it.aboard.h + 37 * 16,
          ],
        }),
      ],
      k: [kitchen(), kettle],
      a: [apple(), swinging],
      n: [bench(), hatOnBench],
      p: [pump(), pumping],
      d: [dinghy(), lodger],
      h: hedgehog,
      s: snail({ id: 'hill-snail' }),
      w: pine(34),
    },
  }),
  at(233, 55, groove({ id: 'track', of: 'bar', tall: 28 })),
  at(233, 33, thumb({ id: 'bar', moves: 'hillside', track: 22, nest: 16, spares: reading })),
  at(207, 30, upward({ id: 'arrow-up', of: 'bar' })),
  at(206, 55, upward({ id: 'arrow-below', of: 'bar' })),
  // What is missing in the frame opposite the chair is written under it.
  at(
    203,
    40,
    word({
      id: 'word-moon',
      text: prints.words.readingRoomFrame,
      on: 'plate',
      dx: 20,
      dy: -14,
      free: true,
      w: 18,
      reach: 5,
    }),
  ),
]
