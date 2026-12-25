import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { plot } from '../../kit/parts/loads/pictures.js'

// The five books as they swim. Every fish keeps the binding of its book: the same leather above, the pale edges of
// its leaves below, and a ribbon for a tail.
const leaves = '#fff3bb'
const edge = '#d6a066'

const maps = {
  balloons: {
    tones: { K: ink, B: '#a4434f', L: '#e0776a', D: '#6d2d42', P: leaves, E: edge, W: '#ffffff' },
    frames: [
      [
        '......KKKKKK......',
        '...K.KBBBBBBK.K...',
        '...KKBBLLLBBBKK...',
        '...KBBLLBBBBBBK...',
        '.K.KBBLBBBBBWWK.K.',
        '..KBBBBBBBBBWKBK..',
        'KKKBDBBBBBBBWWBK..',
        'KDDBBDDBBBBBBBBBK.',
        'KKDDBBDBBBBBBBKKK.',
        '..KBDDBBBBBBBBBK..',
        '..KPPPPBBBBBPPPK..',
        '.K.KPEPPPPPPPEK.K.',
        '...KKPPEPPPEPKK...',
        '...K.KPPPPPPK.K...',
        '......KKKKKK......',
      ],
    ],
  },
  potatoes: {
    tones: { K: ink, B: '#8a6a45', L: '#b9935c', D: '#5d4636', P: leaves, E: edge, W: '#ffffff' },
    frames: [
      [
        '.............KKKKK..',
        '....KKKKKKKKKWKWKWK.',
        '..KKBLLBBLLBBKKKKKK.',
        'KKBDBBBBBBBDBBBBLBBK',
        'KBBBBBDDBBBBBBDBBBBK',
        'KKDBBBBBBDBBBBBBBKK.',
        '..KKPEPPPEPPPEPKK...',
        '....KKKKKKKKKKK.....',
      ],
    ],
  },
  moths: {
    tones: { K: ink, B: '#77618e', L: '#b79ac0', D: '#4c3f66', P: leaves, E: edge, W: '#ffffff' },
    frames: [
      [
        'KKK.....KKKK........',
        'KLLKK..KLLLLK.......',
        '.KLPLKKLLPLLK..K.K..',
        '..KLLLLLPPLK..K.K...',
        '...KDLLLLLK..KKK....',
        '....KKDLLKKKKBBBKK..',
        '.KK..KBBBBBBBBBWWK..',
        'KDBKKBBDBBDBBBBWKK..',
        'KBDBBBBBDBBDBBBBBK..',
        'KDBKKPPPPPPPPPPKK...',
        '.KK...KKKKKKKKK.....',
      ],
      [
        '...............K.K..',
        '..............K.K...',
        '.............KKK....',
        '.....KKKKKKKKBBBKK..',
        '.KK.KBBBBBBBBBBWWK..',
        'KDBKBBDDDDBDBBBWKK..',
        'KBDBBDLLLLDBBBBBBK..',
        'KDBKKLLPLLKPPPPKK...',
        '.KK.KLLPPLLKKKK.....',
        '....KLPLLLLK........',
        '.....KKKKKK.........',
      ],
    ],
  },
  hermits: {
    tones: { K: ink, B: '#3f7468', L: '#e8cf98', D: '#26474a', P: leaves, E: edge, W: '#ffffff' },
    frames: [
      [
        '...KKKKKKK....',
        'KKKBLBBLBBKK..',
        'KDBBLBBLBBWWK.',
        '.KDBLBBLBBWKBK',
        'KDBBLBBLBBBBK.',
        'KKKPEPPEPPKK..',
        '...KKKKKKK....',
      ],
    ],
  },
  // No book, but bound by the same hand: the cushion of the footstool with its fringe, and its four legs.
  turtle: {
    tones: { K: ink, B: '#4d6a5c', L: '#7f9c79', D: '#33504c', P: '#a8714f', E: edge, W: '#ffffff' },
    frames: [
      [
        '......KKKKKKK...........',
        '....KKLLLLLBBKK.........',
        '...KLLBBEBBBBBBK..KKKK..',
        '..KLBBBBBBBEBBBBKKPPPPK.',
        '.KLBBEBBBBBBBBBBBKPPWKPK',
        'KKDDDDDDDDDDDDDDDKPPPPPK',
        'KPEKEKEKEKEKEKEKEKPKKKK.',
        '.KKPPKKKKKKPPPKKKKK.....',
        '..KPPPK...KPPPPK........',
        '...KPPPK...KPPPPK.......',
        '....KKKK....KKPPPK......',
        '..............KKKK......',
      ],
      [
        '......KKKKKKK...........',
        '....KKLLLLLBBKK.........',
        '...KLLBBEBBBBBBK..KKKK..',
        '..KLBBBBBBBEBBBBKKPPPPK.',
        '.KLBBEBBBBBBBBBBBKPPWKPK',
        'KKDDDDDDDDDDDDDDDKPPPPPK',
        'KPEKEKEKEKEKEKEKEKPKKKK.',
        '.KKPPKKKKKPPPKKKKKK.....',
        '.KPPPK...KPPPK..........',
        'KPPPK...KPPPK...........',
        'KKKK...KPPPK............',
        '.......KKKK.............',
      ],
    ],
  },
  // The candlestick: brass, with its flame on a stalk before it.
  lamp: {
    tones: {
      K: ink,
      B: '#a8714f',
      L: '#ffcc87',
      D: '#73463f',
      P: '#d6a066',
      E: edge,
      W: '#ffffff',
      F: '#fff3bb',
      G: '#ff8a4d',
    },
    frames: [
      [
        '................GG...',
        '.........KKKKK.GFFG..',
        '........K.....KGFFG..',
        '...KKKKKK......KGG...',
        'KKKBLLLLBKK..........',
        'KPKBBBBBBBBKK........',
        '.KPDBBBBBBWWBK.......',
        '..KDDBBBBBWKBK.......',
        '.KPDBBBBBBBBKK.......',
        'KPKPEPPEPPPKK........',
        'KKKKKKKKKKK..........',
      ],
    ],
  },
  poem: {
    tones: { K: ink, B: '#694459', L: '#a4566a', P: leaves, E: edge, W: '#ffffff' },
    frames: [['....KKKK..', 'KK.KLLLLK.', 'KBKBBBWKBK', '.KBBBBBBBK', 'KBKPEPEPK.', 'KK.KKKKK..']],
  },
  reader: {
    tones: { K: ink, B: '#c57351', L: '#ffcc87', P: leaves, E: edge, W: '#ffffff' },
    frames: [
      [
        '......KKKKK....',
        'KK..KKLLLLLKK..',
        'KBKKLBBBBBBWWK.',
        'KBBBBBEBBBBWKBK',
        '.KBBBBBBBBBBBBK',
        'KBBBEBBBBBBBBK.',
        'KBKKPPEPPEPPK..',
        'KK..KKKKKKKK...',
      ],
    ],
  },
  whales: {
    tones: { K: ink, B: '#3a5f8e', L: '#7ba2c2', D: '#263d66', P: leaves, E: edge, W: '#ffffff' },
    frames: [
      [
        'KK.KK....................',
        'KBKBBK......KKKKKKKK.....',
        '.KBBK....KKKLLLLLBBBKK...',
        '.KBK...KKBBBBBBBBBBBBBK..',
        '.KBBKKKBBBBBBBBBBBBWBBBK.',
        '..KBBBBBBBBBBBBBBBBKBBBK.',
        '...KDBBBBBBBDDBBBBBBBBBK.',
        '....KKDDBBBBBDDBBKKKKKKK.',
        '......KKKPPEPKDDKPPEPPK..',
        '.........KKKPPKKPPPPKK...',
        '............KKKKKKKK.....',
      ],
    ],
  },
}

const drawn = new Map()
function image(name, frame, way) {
  const key = name + frame + way
  let one = drawn.get(key)
  if (one) return one
  const { tones, frames } = maps[name]
  const rows = frames[frame]
  one = canvas(rows[0].length, rows.length)
  plot(brush(one.getContext('2d')), rows, tones, 0, 0, way < 0)
  drawn.set(key, one)
  return one
}

export const sizeOfFish = (name) => {
  const [rows] = maps[name].frames
  return [rows[0].length, rows.length]
}

/** Draws one, its lower edge at `y`. `frame` counts its drawings, whichever number it is. */
export function drawFish(ctx, name, x, y, way, frame = 0) {
  const one = image(name, frame % maps[name].frames.length, way < 0 ? -1 : 1)
  ctx.drawImage(one, Math.round(x - one.width / 2), Math.round(y) - one.height)
}

/** The drawing itself, for whoever needs it in another size. */
export const fishImage = (name, frame, way) =>
  image(name, frame % maps[name].frames.length, way < 0 ? -1 : 1)

/** The colours of a binding: leather, its light and its shade. */
export const binding = (name) => {
  const { B, L, D } = maps[name].tones
  return [B, L, D]
}
