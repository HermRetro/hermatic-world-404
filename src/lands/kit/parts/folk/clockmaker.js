import { ink, peach, cream } from '../../../../art/brush.js'
import { folk, pattern, head, legs, arm, skins, hairs, dyes } from './figure.js'

const topper = pattern(-10, -11, [
  '.....KKKKKKKKKKKK....',
  '....KVgggggggggVVK...',
  '....KPVVVPPPPPPPNK...',
  '....KPVVPPPPPPPNNK...',
  '.....KPVPPPPPPPNK....',
  '.....KPVPPPPPPPNK....',
  '.....KPVPPPPPPPNK....',
  '.....KBBBBBBBBBBK....',
  '.....KYGGGGGGGGoK....',
  '..KKKKKKKKKKKKKKKKKK.',
  '.KVVVVVVVVPPPPPPPPNNK',
  '..KKKKKKKKKKKKKKKKKK.',
])
// Bent over so long that upright would be a pose.
const apron = pattern(-8, -20, [
  '...KKKKKKKKKKK....',
  '..KwCCCCCLCCssK...',
  '.KwCCCCCCCLCCssK..',
  '.KCCCsCLLLLLLLsK..',
  '.KCCCsCLoLLLLBsK..',
  '.KCCssLLoLLLLBsK..',
  '.KCCssLLoLLLLBsK..',
  '..KKLLLLLLLLLLBK..',
  '...KLoLLKYGKLLBK..',
  '...KLoLLKKKKLLBK..',
  '...KLoLLLLLLLLBK..',
  '...KLLLLLLLLLLBK..',
  '...KBBBBBBBBBBBK..',
  '....KKKKKKKKKKK...',
])
const whiskers = pattern(1, 7, ['ss....s', 'KCCCCsK', '.KCCsK.', '..KKK..'])
const face = head({
  skin: skins.pale,
  hair: hairs.silver,
  top: -27,
  x: 3,
  hat(b, p) {
    whiskers(b)
    topper(b)
    // The glass he keeps in his eye even when there is nothing to look at.
    b.disk(ink, 6, 6, 3)
    b.disk('#efa855', 6, 6, 2)
    b.disk(p.blink ? '#30546a' : '#99e3ca', 6, 6, 1)
    b.d(cream, 5, 5)
  },
})
const sleeve = [cream, dyes.s]

// The key on his back is for the big one. Nobody has asked him which.
function key(b) {
  b.line(ink, -13, -31, 3, -7, 4)
  b.line('#efa855', -12, -31, 3, -8, 2)
  b.line(peach, -12, -31, 3, -8, 1)
  for (const [x, y] of [
    [-17, -30],
    [-10, -36],
  ]) {
    b.disk(ink, x, y, 5)
    b.disk('#efa855', x, y, 4)
    b.disk('#603449', x, y, 2)
    b.d(peach, x - 2, y - 4, 4)
  }
}

export const clockmaker = folk({
  size: [84, 68],
  steps: 12,
  pace: 5,
  tall: 40,
  voice: -2,
  draw(b, p) {
    legs(b, p, { y: -8, wide: 3, cloth: ['#3a3656', '#22243f'] })
    key(b)
    apron(b)
    const busy = p.act === 'work'
    face(b, busy && !p.seen ? { ...p, gaze: Math.max(-1, p.gaze - 1) } : p)
    if (p.act === 'ask') return arm(b, [5, -16], [11, -13], [18, -15], sleeve, skins.pale)
    const y = busy ? -12 : -10
    arm(b, [-3, -16], [1, -10], [9, y + 3], sleeve, skins.pale)
    b.disk(ink, 15, y, 6)
    b.disk('#efa855', 15, y, 5)
    b.disk(cream, 15, y, 3)
    b.d(peach, 12, y - 5, 5)
    b.d(ink, 15, y - 2, 1, 3)
    b.d(ink, 15, y, 3)
    b.d(ink, 14, y - 8, 3, 2)
    const turn = busy ? p.n % 6 : 0
    const hand = [15 + [0, 1, 2, 2, 1, 0][turn], y - 7 + [0, 0, 1, 2, 2, 1][turn]]
    if (busy) arm(b, [5, -16], [10, -14], hand, sleeve, skins.pale)
    else arm(b, [5, -16], [9, -10], [13, y + 5], sleeve, skins.pale)
  },
})
