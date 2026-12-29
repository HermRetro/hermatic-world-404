import { ink, cream, peach } from '../../../../art/brush.js'
import { face, list, sleeve, shawl, stool, tallying } from './counter.js'
import { arm, dyes, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// The counter of the mines. Every two minutes she gets up and walks along the lamps; the stool stays.
const skirt = pattern(-8, -13, [
  '.KtTTTTTTTTTTTttK.',
  '.KtTTTTTTTTTTTttK.',
  '.KTTTtTTTTtTTTttK.',
  '.KTTTtTTTTtTTTttK.',
  'KtTTTtTTTTtTTTtttK',
  'KtTTtTTTTTtTTTtttK',
  'KTTTtTTTTTTtTTtttK',
  'KTTTtTTTTTTtTTtttK',
  'KTTtTTTTTTTtTTtttK',
  'KttttttttttttttttK',
  '.KKKKKKKKKKKKKKKK.',
])
// By this lamp she sees whether the others are lit.
const lit = (b, p) => {
  face(b, p)
  const nod = p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0
  const side = p.turn ? -1 : 1
  const x = side > 0 ? 6 : -11
  b.d(ink, x, -33 + nod, 7, 6)
  b.d('#efa855', x + 1, -32 + nod, 5, 4)
  b.d(cream, x + (side > 0 ? 3 : 1), -31 + nod, 2, 2)
}

export const una = folk({
  steps: 12,
  pace: 5,
  tall: 38,
  voice: 4,
  lamp: { x: 9, y: -30, radius: 44, power: 0.7 },
  // Where she has been sitting for thirty years.
  stays: stool,
  draw(b, p) {
    if (p.act === 'walk' || p.home === false) return walks(b, p)
    shawl(b)
    list(b, p.act === 'work' ? p.n : 0)
    lit(b, p.act === 'work' && !p.seen ? { ...p, gaze: Math.max(-1, p.gaze - 1) } : p)
    if (p.act === 'ask') return arm(b, [2, -17], [6, -12], [11, -15], sleeve, skins.tan)
    tallying(b, p)
  },
  parts: {
    body(b, dx, dy, upTo) {
      skirt(b, dx, dy, upTo)
      shawl(b, dx, dy, Math.min(upTo, -12))
    },
    face: lit,
    hem: 8,
    chin: -19,
    sleeve,
    long: true,
    lap: [dyes.T, dyes.t],
    work: 'writes',
  },
})

function walks(b, p) {
  const bob = p.step % 2 ? 1 : 0
  skirt(b)
  shawl(b, 0, bob, -12 + bob)
  lit(b, p)
  // Her finger goes from lamp to lamp.
  arm(b, [2, -17], [8, -17], [14, -20 - bob * 2], sleeve, skins.tan)
  b.d(peach, 16, -21 - bob * 2, 3)
}
