import { cream, ink, peach } from '../../../../art/brush.js'
import { dyes } from './figure.js'
import { folk } from './folk.js'

// Two that are no bodies with two arms: they do what they do in drawings of their own.

// Etta, librarian: a spider the size of an armchair, in half-moon glasses. `wears: 'wet'` is the page after,
// where she has the same glasses and the same number of arms and is an octopus.
const dry = { light: '#8d7a92', body: '#5b4a63', dark: '#3a2f4a', shine: '#d5b9cf' }
const wet = { light: '#f39b72', body: '#c0586a', dark: '#863d49', shine: '#ffda9e' }

function leg(b, tones, from, knee, foot) {
  for (const [color, thick] of [
    [ink, 4],
    [tones.light, 2],
  ]) {
    const off = thick >> 1
    b.line(color, from[0] - off, from[1] - off, knee[0] - off, knee[1] - off, thick)
    b.line(color, knee[0] - off, knee[1] - off, foot[0] - off, foot[1] - off, thick)
  }
}

export const etta = folk({
  size: [112, 72],
  steps: 8,
  pace: 5,
  tall: 38,
  voice: 2,
  draw(b, p) {
    const sea = p.wears === 'wet'
    const tones = sea ? wet : dry
    const walks = p.act === 'walk'
    const asleep = p.act === 'lie' || p.act === 'doze'
    const low = asleep ? 6 : 0
    for (let i = 0; i < 8; i++) {
      // Four behind and four in front; every second one is in the air.
      const side = i % 2 ? 1 : -1
      const k = i >> 1
      const stride = walks ? [0, 3, 0, -3][((p.step ?? 0) + i) % 4] : 0
      const reach = 15 + k * 7
      const up = walks && (p.step + i) % 4 === 1 ? 2 : 0
      // The first pair works: a needle in one, thread in the other.
      const busy = k === 0 && !walks && !asleep && p.act !== 'sit'
      if (busy) {
        const pull = p.act === 'work' ? [0, 2, 4, 6, 7, 5, 3, 1][p.n] : 0
        const hand =
          p.act === 'ask' && side > 0 ? [27, -18] : side > 0 ? [18 + (pull >> 1), -13 - pull] : [11, -9]
        leg(b, tones, [side * 5, -15], [side > 0 ? 17 : 4, -8], hand)
        if (side > 0 && p.act === 'work') {
          b.line(cream, 11, -9, hand[0], hand[1])
          b.d(cream, hand[0] - 1, hand[1] - 4, 1, 6)
        }
        continue
      }
      const foot = [side * reach + stride, -up - 1]
      if (sea)
        leg(
          b,
          tones,
          [side * (4 + k * 2), -12 + low],
          [side * (reach - 4), -4 - k],
          [foot[0] + side * 3, -3 - up],
        )
      else leg(b, tones, [side * (4 + k * 2), -15 + low], [side * (reach - 3), -26 + k * 3 + low], foot)
    }
    b.disk(ink, 0, -19 + low, 15, 13)
    b.disk(tones.dark, 0, -19 + low, 14, 12)
    b.disk(tones.body, -1, -20 + low, 13, 11)
    b.disk(tones.light, -4, -24 + low, 8, 5)
    b.d(tones.shine, -8, -29 + low, 8, 1)
    if (sea) for (const x of [-9, -3, 9]) b.d(tones.shine, x, -14 + low, 2, 2)
    else {
      // The bun of somebody who has pins enough.
      b.disk(ink, -4, -32 + low, 6, 4)
      b.disk(dyes.s, -4, -32 + low, 5, 3)
      b.line(cream, -10, -37 + low, 2, -29 + low)
    }
    const nod = low + (p.gaze < 0 ? 2 : p.gaze > 0 ? -1 : 0)
    const way = p.turn ? -1 : 1
    for (const x of [-1, 9]) {
      const u = way > 0 ? x : -x - 7
      b.d(ink, u, -20 + nod, 8, 6)
      b.d('#efa855', u, -17 + nod, 8, 3)
      b.d(tones.shine, u + 1, -19 + nod, 6, 3)
      b.d('#99e3ca', u + 1, -17 + nod, 6, 2)
      if (p.blink || asleep) b.d(ink, u + 1, -17 + nod, 6)
      else b.d(ink, u + (way > 0 ? 4 : 2), -19 + nod, 2, 3)
    }
    if (p.mouth) b.d(ink, way * 7, -11 + nod, 3, p.mouth)
  },
})

// Dot: a dog like a rug that somebody loves. 44 long, and no idea of it.
const coat = { light: '#ffffff', body: '#f3e7d8', dark: '#c5b6b1' }
function tufts(b, x, y, wide, drop, n) {
  for (let i = 0; i < wide; i++) {
    const down = drop + ((i * 7 + n) % 4)
    b.d(ink, x + i, y, 1, down + 1)
    b.d(i % 5 > 2 ? coat.dark : coat.body, x + i, y, 1, down)
  }
}
export const dot = folk({
  size: [92, 56],
  steps: 8,
  pace: 5,
  tall: 34,
  voice: -6,
  draw(b, p) {
    const lies = p.act === 'lie' || p.act === 'doze' || p.act === 'sit'
    const walks = p.act === 'walk'
    const low = lies ? 9 : 0
    const bob = walks ? (p.step ?? 0) % 2 : 0
    if (!lies)
      for (const [i, x] of [-17, -10, 9, 16].entries()) {
        const s = walks ? [-3, 0, 3, 0][((p.step ?? 0) + i * 2 + (i >> 1)) % 4] : 0
        b.d(ink, x + s - 1, -12, 8, 12)
        b.d(i % 2 ? coat.body : coat.dark, x + s, -12, 6, 11)
        b.d(ink, x + s + 5, -2, 1, 1)
      }
    // Most of him wags.
    const wag = p.act === 'work' || p.act === 'ask' ? [0, 2, 4, 2, 0, -2, -3, -1][p.n ?? 0] : 0
    b.line(ink, -21, -22 + low, -28, -30 + wag + low, 7)
    b.line(coat.body, -20, -21 + low, -27, -29 + wag + low, 5)
    b.line(coat.light, -20, -21 + low, -27, -29 + wag + low, 2)
    const y = -29 + low - bob
    b.disk(ink, -2, y + 11, 22, 11)
    b.disk(coat.body, -2, y + 11, 21, 10)
    b.disk(coat.light, -5, y + 7, 16, 5)
    tufts(b, -21, y + 14, 40, lies ? 1 : 6, 3)
    for (let i = 0; i < 9; i++)
      b.line(coat.dark, -17 + i * 4, y + 6 + (i % 3) * 3, -19 + i * 4, y + 10 + (i % 3) * 3)
    const X = p.turn ? 6 : 14
    const Y = y - 6 + (p.gaze < 0 ? 4 : p.gaze > 0 ? -2 : 0) + (lies ? 5 : 0)
    b.disk(ink, X + 3, Y + 8, 11, 10)
    b.disk(coat.body, X + 3, Y + 8, 10, 9)
    b.disk(coat.light, X + 1, Y + 4, 7, 4)
    // The ears hang into the fringe and the fringe into the eyes. Only the nose is certain.
    tufts(b, X - 9, Y + 4, 6, 9, 1)
    tufts(b, X, Y + 5, 9, 3, 2)
    const nose = p.turn ? X - 9 : X + 11
    b.d(ink, nose, Y + 7, 6, 5)
    b.d('#857d96', nose + 1, Y + 8, 2)
    if (p.mouth || p.act === 'work') {
      b.d(ink, X + 6, Y + 14, 6, 5)
      b.d('#f39b9b', X + 7, Y + 14, 4, 4)
      b.d(peach, X + 7, Y + 14, 2)
    }
  },
})
