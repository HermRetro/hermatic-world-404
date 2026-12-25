import { emit } from '../../../lighting/lights.js'
import { tones } from '../../kit/paint/oldpage.js'
import { wrap, write } from '../../kit/text/write.js'
import { dashes } from '../look/pointer.js'

// Six dashed frames on the floor of an empty room, each with what should be in it written underneath. In the
// handheld five of them are full. The sixth has no name, and it is just as wide and as tall as she is.
const R = Math.round
const [dark, dim, pale, light] = tones
const [wide, tall] = [36, 44]
const [narrow, high] = [22, 40]
const stands = 1

const pictures = {
  // Asleep, its tail over its nose.
  fox({ d, disk }, x, y, t) {
    const breath = R(0.5 + 0.5 * Math.sin(t * 1.4))
    disk(dark, x, y - 7 - breath, 14, 7 + breath)
    disk(pale, x, y - 7 - breath, 12, 5 + breath)
    disk(dark, x - 9, y - 6, 6, 5)
    disk(pale, x - 9, y - 6, 4, 3)
    for (const u of [-13, -7]) d(dark, x + u, y - 14, 3, 5)
    d(dark, x - 11, y - 6, 3, 1)
    disk(dark, x + 5, y - 3, 10, 4)
    disk(light, x + 4, y - 3, 8, 2)
  },
  well({ d }, x, y, t) {
    d(dark, x - 14, y - 15, 28, 15)
    for (let n = 0; n < 9; n++)
      d(n % 2 ? pale : dim, x - 13 + (n % 3) * 9, y - 14 + ((n / 3) | 0) * 5, 8, 4)
    for (const u of [-13, 10]) d(dark, x + u, y - 34, 3, 20)
    for (let n = 0; n < 8; n++) d(dark, x - 6 - R(n * 1.4), y - 41 + n, 12 + R(n * 2.8), 1)
    d(pale, x - 9, y - 36, 18, 1)
    const deep = 7 + R(3 * Math.sin(t * 0.6))
    d(dark, x, y - 33, 1, deep)
    d(dark, x - 3, y - 33 + deep, 7, 6)
    d(light, x - 2, y - 32 + deep, 5, 1)
  },
  // Eleven of them, and every one is good.
  stairs({ d }, x, y) {
    for (let n = 0; n < 11; n++) {
      const [left, top] = [x - 17 + n * 3, y - 3 - n * 3]
      d(dark, left, top, x + 17 - left, 3)
      d(n % 2 ? pale : dim, left + 1, top + 1, x + 15 - left, 2)
      d(light, left, top, 4, 1)
    }
  },
  bridge({ d, line }, x, y, t) {
    for (let u = -17; u <= 17; u++) {
      const v = y - 17 + R((u * u) / 48)
      d(dark, x + u, v, 1, 5)
      d(pale, x + u, v + 1, 1, 2)
      if (u % 5 === 0) d(dark, x + u, v - 7, 1, 7)
      d(dark, x + u, v - 8, 1, 1)
      d(t && (u + R(t * 3)) % 9 < 4 ? light : dim, x + u, y - 3, 1, 1)
      d(dim, x + u, y - 2, 1, 2)
    }
    // Somebody on it, looking at the water.
    d(dark, x - 2, y - 32, 6, 15)
    d(dim, x - 1, y - 27, 4, 9)
    d(light, x - 1, y - 31, 4, 3)
    line(dark, x + 3, y - 25, x + 7, y - 25, 1)
  },
  // A street, as streets are.
  street({ d }, x, y, t) {
    for (const [u, w, h, tone] of /** @type {[number, number, number, string][]} */ ([
      [-17, 11, 28, pale],
      [-6, 10, 34, dim],
      [4, 13, 25, pale],
    ])) {
      d(dark, x + u, y - h, w, h)
      d(tone, x + u + 1, y - h + 1, w - 2, h - 1)
      for (let v = 5; v < h - 9; v += 8)
        for (const k of [2, w - 5]) d((u + v) % 3 ? light : dark, x + u + k, y - h + v, 3, 4)
      d(dark, x + u + 3, y - 7, 4, 7)
    }
    d(dark, x - 17, y - 1, 34, 1)
    const u = R((t * 5) % 40) - 20
    if (Math.abs(u) < 15) d(dark, x + u, y - 6, 3, 5)
  },
}
const names = ['fox', 'well', 'stairs', 'bridge', 'street']

const named = { layer: -1, paint: outline }
const hers = {
  ...named,
  start: (it) => (it.stood = 0),
  step(it, w, dt) {
    if (w.kept(it)) return
    const h = w.hero
    const inside = !!h.ground && !h.low && Math.abs(h.x - it.x) < 5 && Math.abs(h.y - it.y) < 3
    it.stood = inside && Math.abs(h.vx) < 2 ? it.stood + dt : 0
    if (it.stood < stands) return
    w.keep(it)
    it.lit = w.time
    w.play(it, 7, { name: 'chime', up: 30 })
    w.event ??= 'found'
  },
}

function outline(it, b, w) {
  const [x, y] = [R(it.x), R(it.y)]
  const [half, h] = it.shows ? [wide / 2, tall] : [narrow / 2, high]
  const own = !it.shows && w.kept(it)
  if (own) {
    const age = w.time - (it.lit ?? -9)
    emit(b.ctx, x, y - 20, 40, '#ffcc87', age < 1 ? age : 0.6)
    b.d('#3a3f6b', x - half, y - h, 2 * half, h)
  }
  dashes(b, x - half, y - h, x + half, y, 0)
  // A card under each, and an empty one.
  const lines = it.text ? wrap(it.text, 34, 'small').length : 1
  b.d('#0e1530', x - 19, y + 3, 38, 4 + 7 * lines)
  b.d('#e4d9c4', x - 18, y + 4, 36, 2 + 7 * lines)
  if (it.text)
    write(b, it.text, x, y + 6, { font: 'small', color: '#3a3656', align: 'center', width: 34 })
}

const full = {
  layer: 0,
  era: 'then',
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    b.d(light, x - wide / 2 + 1, y - tall + 1, wide - 2, tall - 1)
    pictures[it.shows](b, x, y, w.reduced ? 0 : t)
  },
}

/** `texts` one for each frame, `each` pixels from one to the next. The last is hers and keeps `id`. */
export const frames = ({ id, x, y, texts, each }) =>
  texts.flatMap((text, n) => {
    const place = { x: x + n * each, y, w: wide, h: tall, text, shows: names[n] }
    const frame = names[n]
      ? { kind: named, ...place, id: id + '-' + names[n] }
      : { kind: hers, ...place, id }
    return names[n] ? [frame, { kind: full, era: 'then', ...place }] : [frame]
  })
