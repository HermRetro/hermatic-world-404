import { ink, peach, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, arm, skins, hairs } from './figure.js'

const cap = pattern(-9, -7, [
  '....KKKKKKKKKKKK....',
  '..KKVVVgggggggVVKK..',
  '.KVVVPPPPPPPPPPPPNK.',
  '.KVPPPPPPYCYPPPPPNK.',
  '..KPPPNNYCwCYNNNNK..',
  '..KrrrrrrrrrrrrrrK..',
  '..KBBBBBBBBBBBBBBKKK',
  '...KKKKNNNNNNNNNNNNK',
  '........KKKKKKKKKKK.',
])
const bun = pattern(
  -14,
  0,
  ['..KKKK.', '.KHHhhK', 'KHHhhhK', 'KHhhhhK', 'KhhhhK.', '.KKKK..'],
  hairs.rust,
)
// Two rows of buttons down to the ground: nobody has ever seen her shoes.
const coat = pattern(-10, -20, [
  '......KKKKKKKKK......',
  '.....KVVVCCVVPPK.....',
  '....KVVVPrCrPPPPK....',
  '....KVVPPPrPPPPNK....',
  '....KVPPYPPPYPPNK....',
  '....KVPPPPPPPPPNK....',
  '....KVPPYPPPYPPNK....',
  '.....KBBBBGGBBBK.....',
  '....KVVPPPPPPPPNK....',
  '....KVPPYPPPYPPNK....',
  '...KVVPPPPPPPPPNNK...',
  '...KVPPPYPPPYPPPNK...',
  '..KVVPPPPPPPPPPPNNK..',
  '..KVPPPPNPPPPNPPPNK..',
  '..KVPPPPNPPPPNPPPNK..',
  '.KVVPPPNNPPPPNNPPNNK.',
  '.KVPPPPNPPPPPPNPPPNK.',
  '.KVPPPPNPPPPPPNPPPNK.',
  '.KrrrrrrrrrrrrrrrrrK.',
  '.KBBBBBBBBBBBBBBBBBK.',
  '..KKKKKKKKKKKKKKKKK..',
])
const face = head({
  skin: skins.dark,
  hair: hairs.rust,
  hat(b) {
    bun(b)
    b.d(peach, -5, 7, 2, 2)
    cap(b)
  },
})
const sleeve = ['#555073', '#3a3656']

function disc(b, x, y) {
  b.line(ink, x - 1, y, x - 1, y + 16, 3)
  b.line('#e69468', x, y, x, y + 16, 1)
  b.disk(ink, x, y - 4, 7)
  b.disk('#a45658', x, y - 4, 6)
  b.disk(cream, x, y - 4, 4)
  b.disk('#a45658', x, y - 4, 1)
  b.d('#e17c50', x - 3, y - 9, 5)
}

function watch(b, x, y, open) {
  b.disk(ink, x, y, 3)
  b.disk('#efa855', x, y, 2)
  b.d(open ? cream : peach, x - 1, y - 1, 2, 2)
  if (!open) return
  b.d(ink, x - 2, y - 7, 5, 4)
  b.d(peach, x - 1, y - 6, 3, 2)
}

// She looks at her watch, looks again, and lets a train go that is not there.
export const station = folk({
  size: [72, 72],
  steps: 12,
  pace: 3,
  tall: 38,
  voice: 3,
  parts: {
    body: coat,
    face,
    sleeve,
    skin: skins.dark,
    cuff: cream,
    long: true,
    lap: ['#3a3656', '#22243f'],
  },
  draw(b, p) {
    const working = p.act === 'work'
    const reading = working && p.n < 7
    const raised = working && p.n > 7 && p.n < 11
    if (!raised) arm(b, [-5, -17], [-9, -12], [-11, -8], sleeve, skins.dark, cream)
    if (!raised) disc(b, -12, -19)
    coat(b, 0, p.step === undefined ? 0 : p.step % 2 ? -1 : 0)
    face(b, reading ? { ...p, gaze: Math.min(p.gaze, p.seen ? 0 : -1) } : p)
    if (raised) {
      arm(b, [4, -17], [11, -19], [14, -26], sleeve, skins.dark, cream)
      disc(b, 14, -39)
      return
    }
    const hand = p.act === 'ask' ? [15, -14] : reading ? [11, -13] : [8, -9]
    arm(b, [4, -17], [9, -11], hand, sleeve, skins.dark, cream)
    if (p.act !== 'ask') watch(b, hand[0] + 2, hand[1] - 1, reading)
  },
})
