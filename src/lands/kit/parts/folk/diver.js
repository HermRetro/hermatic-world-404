import { ink, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, arm, skins, dyes } from './figure.js'

const helmet = pattern(-10, 0, [
  '.......KKKKKKKK......',
  '.....KKGGCGGGooKK....',
  '....KYGGGGGoGooooK...',
  '...KYGGGoBBBBBBoooK..',
  '..KYGoGBBGYYYYGBBoBK.',
  '..KGGGBGYttttttYGBBK.',
  '.KKooBGYtttttttttYGK.K',
  'KGGGBBYttttttttttYBK.',
  'KYCGBGYttttttttttGBK.',
  'KGoBBGotttttttttNoBK.',
  'KLoGBGotttttttttNoBK.',
  'KBBGBBotttttttNNNoBK.',
  '.KKooBoGttttNNNtGoK..',
  '..KooLBoGGttttGGooK..',
  '...KBoLooooGGGooBK...',
  '...KBGooBBBBBBBBBK...',
  '..KKKKKKKKKKKKKKKKK..',
  '..KYGoGGBGGBGGBGooK..',
  '...KKKKKKKKKKKKKKK...',
])
const canvasSuit = pattern(-10, -22, [
  '....KKKKKKKKKKKKK....',
  '..KKRRoooooooorrKK...',
  '.KRRoooooooooorrrrK..',
  '.KRooorooooooorrrrK..',
  'KRoooroGGoGGoorrrrrK.',
  'KRooorooooooooorrrrK.',
  'KRooorooooooooorrrBK.',
  'KRooorooooooooorrrBK.',
  'KgsssssgKKKKgsssssgK.',
  'KVVVVVVVKYGKVVVVVVVK.',
  'KRooorooKKKKooorrrBK.',
  'KRooroooooooooorrrBK.',
  '.KRooooooooooorrrBK..',
  '.KrooooorKKroooorrK..',
  '.KrrooorrKKrrooorrK..',
  '..KKKKKKKKKKKKKKKK...',
])
const sleeve = ['#e17c50', '#a45658']

function boots(b, p) {
  const stride =
    p.step === undefined
      ? [0, 0]
      : [
          [-2, 2],
          [0, 0],
          [2, -2],
          [0, 0],
        ][p.step]
  for (const i of [0, 1]) {
    const x = (i ? 1 : -10) + stride[i]
    b.d(ink, x - 1, -9, 9, 9)
    b.d('#a45658', x, -8, 7, 3)
    b.d(ink, x - 1, -6, 11, 6)
    b.d('#857d96', x, -5, 9, 2)
    b.d('#555073', x, -3, 9, 2)
    b.d(cream, x + 1, -5, 2)
    b.d('#efa855', x + 6, -5, 2, 2)
  }
}

function face(b, p) {
  const nod = p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0
  const { ctx } = b
  ctx.save()
  ctx.translate(0, -40 + nod)
  const side = p.turn ? { ...b, d: (c, x, y, w = 1, h = 1) => b.d(c, -x - w + 1, y, w, h) } : b
  helmet(side)
  const v = 7 + nod
  for (const x of [-1, 4]) side.d(dyes.M, x, p.blink ? v + 2 : v, 2, p.blink ? 1 : 3)
  if (p.mouth) side.d(dyes.M, 1, 11, 3, p.mouth)
  side.d(cream, -3, 5, 3)
  side.d(cream, -3, 6)
  ctx.restore()
}

// Coiled on his back. It has not been joined to anything for years.
function hose(b) {
  for (const [i, c] of [ink, '#30546a', ink, '#4a9392', ink].entries()) b.disk(c, -12, -16, 6 - i, 8 - i)
}

export const diver = folk({
  size: [80, 68],
  steps: 8,
  pace: 5,
  tall: 42,
  voice: -6,
  parts: {
    body: canvasSuit,
    face,
    chin: -22,
    sleeve,
    skin: skins.tan,
    behind: hose,
    legs: { wide: 5, cloth: ['#e17c50', '#a45658'], boot: ['#857d96', '#555073'], toe: 3 },
    shoulders: [
      [-7, -18],
      [6, -18],
    ],
  },
  draw(b, p) {
    hose(b)
    boots(b, p)
    if (p.act !== 'ask') arm(b, [-7, -18], [-12, -12], [-8, -8], sleeve, skins.tan)
    canvasSuit(b)
    face(b, p)
    if (p.act === 'ask') return arm(b, [6, -18], [12, -14], [19, -16], sleeve, skins.tan)
    if (p.act !== 'work') return arm(b, [6, -18], [11, -13], [9, -8], sleeve, skins.tan)
    // Scrubbing: whatever stands before him gets it, thing or not.
    const [x, y] = [
      [18, -24],
      [20, -22],
      [21, -19],
      [20, -16],
      [18, -14],
      [16, -16],
      [15, -19],
      [16, -22],
    ][p.n]
    arm(b, [6, -18], [12, -15], [x - 2, y], sleeve, skins.tan)
    b.d(ink, x, y - 4, 6, 8)
    b.d('#98544e', x + 1, y - 3, 2, 6)
    b.d(cream, x + 3, y - 3, 2, 6)
  },
  live({ d }, p, t, w) {
    for (let i = 0; i < 3; i++) {
      const u = w.reduced ? i / 3 : (0.34 * t + i / 3) % 1
      const x = Math.round(12 + Math.sin(u * 8) * 2)
      const y = Math.round(-30 - u * 20)
      if (u > 0.85) {
        d(dyes.M, x, y)
        continue
      }
      d('#4a9392', x, y, 3, 3)
      d(cream, x, y)
      d('#30546a', x + 1, y + 1)
    }
  },
})
