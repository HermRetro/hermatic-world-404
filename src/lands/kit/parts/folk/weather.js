import { ink, peach, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, legs, arm, skins, hairs, dyes } from './figure.js'

// Two at one station. She holds a finger up and says rain; he looks into his
// glass and says none.
const long = pattern(-6, -28, [
  '...KKKKKKK...',
  '..KgVVVVVPK..',
  '.KgVVVVVVPPK.',
  '.KVVPVVVVPPK.',
  '.KVVPVYVVPPK.',
  '.KVVPVVVVPPK.',
  '.KVVPVYVVPPK.',
  '.KVVPVVVVPPK.',
  '.KLLLLYLLLBK.',
  '.KVVPVVVVPPK.',
  '.KVVPVVVVPPK.',
  '.KVVPVVPVPPK.',
  '.KVVPVVPVPPK.',
  '.KVVPVVPVPPK.',
  'KgVVPVVPVVPPK',
  'KVVVPVVPVVPPK',
  'KVVVPVVPVVPPK',
  'KPPPPPPPPPPPK',
  '.KKKKKKKKKKK.',
])
const beret = pattern(-9, -4, [
  '.....KKKKKKKK.....',
  '...KKMMTTTTTtKK...',
  '..KMMTTTTTTTTttK..',
  '..KMTTTTTTTTtttK..',
  '..KtttttttttttttK.',
  '...KKKKKKKKKKKKK..',
])
const slim = head({
  skin: skins.tan,
  hair: hairs.raven,
  top: -40,
  hat(b) {
    beret(b)
    b.d(ink, -1, -9, 3, 6)
    b.d(peach, 0, -9, 1, 6)
  },
})
const wool = ['#857d96', '#555073']

export const vane = folk({
  size: [84, 78],
  steps: 12,
  pace: 3,
  tall: 48,
  voice: 2,
  parts: {
    body: long,
    face: slim,
    sleeve: wool,
    skin: skins.tan,
    legs: { y: -12, wide: 3, cloth: ['#30546a', '#22243f'] },
    hip: -12,
    lap: ['#555073', '#3a3656'],
    shoulders: [
      [-4, -24],
      [4, -24],
    ],
  },
  draw(b, p) {
    const up = p.act === 'work' && p.n > 2 && p.n < 9
    legs(b, p, { y: -12, wide: 3, cloth: ['#30546a', '#22243f'] })
    if (p.act !== 'ask') arm(b, [-4, -24], [-8, -18], [-3, -15], wool, skins.tan)
    long(b)
    if (p.act !== 'ask') {
      b.d(ink, -5, -20, 9, 10)
      b.d('#a45658', -4, -19, 7, 8)
      b.d(cream, -3, -18, 5, 6)
      for (const y of [-17, -15, -13]) b.d(dyes.g, -2, y, 3)
    }
    slim(b, up && !p.seen ? { ...p, gaze: Math.min(1, p.gaze + 1) } : p)
    const hand = p.act === 'ask' ? [15, -21] : up ? [12, -41] : [6, -15]
    arm(b, [4, -24], up ? [11, -30] : [9, -19], hand, wool, skins.tan)
    if (!up) return
    b.d(ink, 10, -47, 4, 6)
    b.d(skins.tan.F, 11, -46, 2, 5)
    b.d(cream, 11, -46)
  },
  // Three cups on her beret, and a scarf that knows where the wind is.
  live({ d }, p, t, w) {
    const wind = 1 + Math.abs(w.sky?.zones?.[0]?.wind ?? 0.3)
    const a = w.reduced ? 0.6 : t * 2.4 * Math.min(2, wind)
    const top = -51 + (p.gaze > 0 ? -1 : p.gaze < 0 ? 1 : 0)
    for (let i = 0; i < 3; i++) {
      const u = Math.sin(a + (i * Math.PI * 2) / 3)
      const x = Math.round(u * 9)
      d(ink, Math.min(0, x), top + 1, Math.abs(x) + 1)
      const near = Math.cos(a + (i * Math.PI * 2) / 3) > 0
      d(ink, x - 2, top - 1, 5, 5)
      d(near ? '#e17c50' : '#98544e', x - 1, top, 3, 3)
      if (near) d(peach, x - 1, top)
    }
    for (let i = 0; i < 20; i++) {
      const wave = w.reduced ? 0 : Math.sin(t * 5 - i * 0.45) * (i * 0.11)
      const y = Math.round(-29 + i * 0.12 + wave)
      d(ink, -5 - i, y - 1, 1, 6)
      d(i % 6 < 2 ? cream : '#efa855', -5 - i, y, 1, 4)
      d(i % 6 < 2 ? cream : peach, -5 - i, y)
    }
    d(ink, -5, -30, 13, 5)
    d('#efa855', -5, -29, 12, 3)
    d(peach, -5, -29, 12)
  },
})

const oilskin = pattern(-11, -21, [
  '.....KKKKKKKKKKK.....',
  '...KKCYYYYYYGGGoKK...',
  '..KCYYYYYYYGGGGGooK..',
  '.KCYYYGYYYYGGGGGooK..',
  '.KYYYYGYYBYGGGGGoooK.',
  '.KYYYGGYYYYGGGGGoooK.',
  'KCYYYGYYYBYGGGGGGooK.',
  'KYYYYGYYYYYGGGGGGoooK',
  'KYYYGGYYYYGGGGGGGoooK',
  'KYYYGYYYYBGGGGGGGoooK',
  'KYYGGYYYYGGGGGGGooooK',
  'KYYGYYYYYGGGGGGGooooK',
  'KGGGGGGGGGGGGGooooorK',
  'KKoooooooooooooorrrKK',
  '..KKKKKKKKKKKKKKKKK..',
])
const souwester = pattern(-15, -5, [
  '.........KKKKKKKKK........',
  '.......KKCYYYYYGGGKK......',
  '......KCYYYYYYGGGGGoK.....',
  '......KYYYGYYYGGGGooK.....',
  '...KKKKYYYYYYYGGGGooKKK...',
  '.KKYYYYGGGGGGGGGoooooooKK.',
  'KCYYYYYYYYYYGGGGGGGGGoooK.',
  'KKKooooorrKKKKKKKKKKKKKK..',
  '...KKKKKK.................',
])
const round = head({
  skin: skins.pale,
  hair: hairs.silver,
  top: -29,
  hat(b) {
    // More moustache than mouth.
    b.d(ink, 0, 8, 10, 4)
    b.d(cream, 1, 8, 8, 3)
    b.d(dyes.s, 1, 10, 3, 1)
    b.d(dyes.s, 6, 10, 3, 1)
    b.d('#e69468', 4, 7, 3, 1)
    souwester(b)
  },
})
const rubber = ['#efa855', '#e17c50']

function glass(b, x, y, full) {
  b.d(ink, x, y - 13, 7, 15)
  b.d('#30546a', x + 1, y - 12, 5, 13)
  b.d('#4a9392', x + 1, y - full, 5, full + 1)
  b.d('#99e3ca', x + 1, y - full, 5, 1)
  b.d(cream, x + 1, y - 12, 1, 9)
  for (let i = 0; i < 4; i++) b.d(peach, x + 4, y - 11 + i * 3, 2)
}

export const gauge = folk({
  size: [76, 64],
  steps: 12,
  pace: 3,
  tall: 36,
  voice: -3,
  parts: {
    body: oilskin,
    face: round,
    sleeve: rubber,
    skin: skins.pale,
    legs: { y: -8, wide: 5, cloth: ['#e17c50', '#a45658'], boot: ['#4a9392', '#30546a'] },
    lap: rubber,
    shoulders: [
      [-7, -16],
      [5, -16],
    ],
  },
  draw(b, p) {
    legs(b, p, { y: -8, wide: 5, cloth: ['#e17c50', '#a45658'], boot: ['#4a9392', '#30546a'] })
    if (p.act !== 'ask') arm(b, [-7, -16], [-11, -11], [-8, -8], rubber, skins.pale)
    oilskin(b)
    const peer = p.act === 'work' && p.n < 8
    round(b, peer && !p.seen && p.n % 4 < 3 ? { ...p, gaze: Math.max(-1, p.gaze - 1) } : p)
    if (p.act === 'ask') return arm(b, [5, -16], [11, -12], [18, -14], rubber, skins.pale)
    const tap = p.act === 'work' && p.n > 2 && p.n < 7 && p.n % 2 ? 1 : 0
    const y = peer ? -14 : -9
    glass(b, 14, y + tap, 5)
    arm(b, [5, -16], [10, -11], [14, y + tap], rubber, skins.pale)
  },
})
