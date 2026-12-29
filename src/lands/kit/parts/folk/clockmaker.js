import { ink, peach, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, skins, hairs, dyes } from './figure.js'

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
const faceUnder = (hat) =>
  head({
    skin: skins.pale,
    hair: hairs.silver,
    top: -27,
    x: 3,
    hat(b, p) {
      whiskers(b)
      hat(b)
      // The glass he keeps in his eye even when there is nothing to look at.
      b.disk(ink, 6, 6, 3)
      b.disk('#efa855', 6, 6, 2)
      b.disk(p.blink ? '#30546a' : '#99e3ca', 6, 6, 1)
      b.d(cream, 5, 5)
    },
  })
const bowler = pattern(-10, -8, [
  '......KKKKKKKKK......',
  '....KKoLLLLLLBBKK....',
  '...KoLLLLLLLLLBBBK...',
  '...KoLLLLLLLLLLBBK...',
  '...KLLLLLLLLLLLBBK...',
  '...KNNNNNNNNNNNNNK...',
  '.KKKKKKKKKKKKKKKKKKK.',
  'KoLLLLLLLLLLLLLLBBBBK',
  '.KKKKKKKKKKKKKKKKKKK.',
])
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

const parts = {
  body: apron,
  sleeve,
  skin: skins.pale,
  behind: key,
  legs: { y: -8, wide: 3, cloth: ['#3a3656', '#22243f'] },
  hip: -8,
  lap: ['#98544e', '#603449'],
  gestureShoulder: [7, -14],
  shoulders: [
    [-3, -16],
    [5, -16],
  ],
}

const wearing = (hat, tall) => {
  const face = faceUnder(hat)
  return folk({
    size: [84, 68],
    steps: 12,
    pace: 5,
    tall,
    voice: -2,
    parts: { ...parts, face, work: winding },
  })
}

export const clockmaker = wearing(topper, 40)
// Mott has the big one, on a rope. His hat is round because the doors down there are low.
export const mott = wearing(bowler, 37)

function winding(n, at) {
  const turn = n % 6
  const u = 7 + [0, 1, 1, 1, 0, -1][turn]
  const v = -1 + [0, 0, 1, 2, 2, 1][turn]
  return {
    near: [u, v],
    far: [2, 6],
    gaze: -1,
    prop(b) {
      const [x, y] = at(7, 6)
      b.disk(ink, x, y, 6)
      b.disk('#efa855', x, y, 5)
      b.disk(cream, x, y, 3)
      b.d(peach, x - 3, y - 5, 5)
      b.d(ink, x, y - 2, 1, 3)
      b.d(ink, x, y, 3)
      b.d(ink, x - 1, y - 8, 3, 2)
    },
  }
}
