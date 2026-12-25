import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'
import { toward } from '../../kit/behind/marks.js'
import { at } from '../../kit/place.js'
import { bedAt, bedsFrom, bedsTo } from '../look/below.js'

// About forty small lights at home, each on its hook, its spoon or its saucer, breathing in its own time. When
// she sits down with them they turn a little brighter once, from the left to the right, as a row of people looks
// up from their books.
const R = Math.round
const tones = ['#dff2d2', '#fff3bb', '#8fc7b4']
const wave = 2.6

const kind = {
  layer: 1,
  start(it) {
    it.sat = 0
    it.home = []
    for (let col = bedsFrom; col <= bedsTo; col++)
      for (const n of [0, 1, 2]) {
        const bed = bedAt(col, n)
        if (bed) it.home.push({ ...bed, n: col * 3 + n })
      }
  },
  step(it, w, dt) {
    const h = w.hero
    const here = h.sit > 0.6 && Math.abs(h.x - it.x) < 190 && Math.abs(h.y - it.y) < 130
    if (here && it.sat === 0) w.noise('hush', it.x, it.y - 60, { volume: 0.5 })
    // Once each time she sits down; then they go on reading.
    it.sat = here ? it.sat + dt : 0
    it.up = toward(it.up ?? 0, here ? 1 : 0, dt)
  },
  light: (it) => ({ x: it.x, y: it.y - 70, radius: 130 }),
  paint(it, b, w, t) {
    for (const [i, { x, y, n }] of it.home.entries()) {
      const breath = w.reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * (0.7 + 0.5 * speck(n, 1, 9)) + n)
      const turn = it.sat - (wave * i) / it.home.length
      const looks = turn > 0 && turn < 1.5 ? Math.sin((turn / 1.5) * Math.PI) : 0
      const tone = tones[n % 3]
      const r = looks > 0.3 || breath > 0.6 ? 2 : 1
      b.disk(tone, x, y, r + 1, r)
      b.d('#fff9e0', x - 1, y - 1, 2 + (looks > 0.5 ? 1 : 0), 2)
      // Two dots, for as long as it looks.
      if (looks > 0.4) for (const u of [-1, 1]) b.d('#13263a', x + u, y)
      if (i % 2 === 0) emit(b.ctx, x, y, R(26 + 8 * breath + 16 * looks), tone, 0.45 + 0.5 * looks)
    }
  },
}

export const sleepers = [at(257, 46, { id: 'sleepers', kind, w: 200, h: 80, free: true })]
