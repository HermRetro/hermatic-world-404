import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { echo, flutter, glows, notes, peek, shake } from '../parts/smallthings.js'
import { hop, trifle } from '../parts/trifle.js'

// Small things that answer round the great root and in the works beside it.
const R = Math.round
const straw = ['#ffcf6d', '#d08a5c', '#ffcc87']
const dust = ['#ffcc87', '#c57351', '#d6b28c']

const west = [
  at(47, 29, peek({ id: 'cabbages', n: 7, up: 11, side: 9, noise: 'hollow' })),
  at(53, 29, shake({ id: 'scarecrow', up: 32, dx: 2, colors: straw, count: 9 })),
  at(66, 29, shake({ id: 'washing', noise: 'flap', up: 26, colors: ['#a5f3ee', '#7fb6bd'], count: 10, vy: 10, wide: 60, gravity: 220, w: 50, h: 40 })), // prettier-ignore
  // It has flowered all winter, and somebody in the wall cannot bear it.
  at(48, 43, shake({ id: 'plant', word: 'Smell', noise: 'inhale', up: 30, dx: 8, after: 0.9, answer: (it, w) => w.noise('sneeze', it.x - 30, it.y - 60, { soft: true, pitch: 1.6 }), colors: ['#ffcf6d', '#fff3bb'], count: 8, gravity: 10, life: 1.8 })), // prettier-ignore
  at(47, 37, notes({ id: 'jars', word: 'Tap', noise: 'glass-tap', count: 5, wide: 36, base: 0.8, up: 56, w: 30, h: 56 })), // prettier-ignore
]

const east = [
  at(107, 27, shake({ id: 'sawhorse', word: 'Saw', noise: 'scrape', up: 20, dx: 6, colors: dust, count: 12, vy: 0, gravity: 160 })), // prettier-ignore
  at(107, 43, shake({ id: 'washtub', noise: 'bubble', up: 24, colors: ['#dfeee0', '#fff9df', '#a5f3ee'], count: 12, vy: -34, wide: 22, gravity: -16, life: 2 })), // prettier-ignore
  at(113, 35, notes({ id: 'barrels', word: 'Knock', noise: 'hollow', count: 3, wide: 26, base: 0.8, up: 30, w: 30, h: 30 })), // prettier-ignore
  at(108, 55, peek({ id: 'woodpile', word: 'Touch', noise: 'rustle', n: 8, up: 18 })),
  at(84, 27, hum()),
]

/** A knot in the bark, worn smooth by ears. Sap goes up behind it, very slowly, and hums at its work. */
function hum() {
  return echo({
    id: 'knot',
    dx:16,
    reach:9,
    touchedBy:{fork:true},
    word: 'Listen',
    noise: 'hush',
    back: 'hum',
    times: 2,
    every: 1.1,
    pitch: 0.5,
    up: 20,
    art(b, x, y, { since, calm }) {
      x-=16
      // A worn place to stand beside the ear in the wood.
      b.d('#b57352',x+11,y-2,10,2)
      b.d('#e0ac68',x+14,y-2,4)
      const r = calm || since > 3 ? 0 : R(Math.sin(since * 5))
      b.disk(ink, x, y - 22, 6 + r, 8 + r)
      b.disk('#8d4c47', x, y - 22, 5 + r, 7 + r)
      b.disk('#54303f', x, y - 21, 3, 5)
      b.disk('#25101f', x, y - 21, 2, 3)
    },
    w: 14,
    h: 32,
  })
}

const works = [
  at(122, 35, glows({ id: 'potato-lamp', noise: 'fizzle', color: '#d9f09a', up: 26, w: 18, h: 30 })),
  at(144, 35, notes({ id: 'helmets', word: 'Knock', noise: 'clack', count: 4, wide: 66, up: 40, dx: -2, w: 60, h: 40 })), // prettier-ignore
  at(152, 35, notes({ id: 'shovels', word: 'Touch', noise: 'clang', count: 5, wide: 44, base: 0.9, up: 46, dx: -5, w: 44, h: 44 })), // prettier-ignore
  at(128, 35, shake({ id: 'samples', noise: 'sand', up: 20, dx: -10, colors: dust, count: 7, vy: -10 })), // prettier-ignore
  at(126, 35, tube()),
]

/** A speaking tube. Whoever blows into it is answered from two places at once, and by neither of them politely. */
function tube() {
  return trifle({
    id: 'tube',
    word: 'Blow',
    noise: 'whistle',
    up: 24,
    after: 0.8,
    answer(it, w) {
      w.noise('whistle', it.x + 180, it.y - 120, { soft: true, pitch: 0.7 })
      w.noise('giggle', it.x, it.y - 24, { soft: true, pitch: 1.5 })
    },
    art(b, x, y, s) {
      b.d(ink, x - 3, y - 26, 6, 26)
      b.d('#d08a5c', x - 2, y - 26, 4, 26)
      b.d('#ffcf6d', x - 2, y - 26, 1, 26)
      const wide =
        s.since > 0.8 && s.since < 1.4 && !s.calm ? R(2 * hop({ since: s.since - 0.8 }, 0.6)) : 0
      b.disk(ink, x, y - 28, 7 + wide, 5)
      b.disk('#ffcf6d', x, y - 28, 6 + wide, 4)
      b.disk('#54303f', x, y - 28, 4 + wide, 2)
    },
    w: 14,
    h: 32,
  })
}

const gallery = [at(140, 27, flutter({ id: 'gallery-lamp', up: 26, w: 18, h: 24 }))]

export const hall = [west, east, works, gallery]
