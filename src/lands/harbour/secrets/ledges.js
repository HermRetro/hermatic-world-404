import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { toward } from '../../kit/numbers.js'
import { still } from '../../kit/paint/decor.js'
import { note } from '../../kit/parts/notes/note.js'
import { toy } from '../../kit/parts/toy.js'
import { write } from '../../kit/text/write.js'
import { prompts } from '../../words.js'
import { papers } from '../papers.js'
import { labels } from '../texts.js'

// Secrets 8 to 10: the Drawer under the gantry, the mole who knows about it, and the ledge where somebody got off.
const R = Math.round

// Two cushions side by side. Whichever is patted, the other one gives a little too.
const cushion = (b, x, y, tones, letter, flat) => {
  const tall = 9 - flat
  b.d(ink, x - 11, y - tall, 22, tall)
  b.d(ink, x - 10, y - tall - 1, 20, tall + 1)
  b.d(tones[0], x - 10, y - tall, 20, tall - 1)
  b.d(tones[1], x - 9, y - tall, 18, 1)
  b.d(tones[2], x - 10, y - 2, 20, 1)
  for (const u of [-12, 11]) b.d('#ffcc87', x + u, y - 2, 1, 2)
  write(b, letter, x, y - tall + 1, { font: 'small', color: '#fff3bb', align: 'center' })
}
const cushions = toy({
  id: 'cushions',
  w: 32,
  reach: 2,
  h: 14,
  does(it, w, h) {
    it.hit = h.x < it.x ? 0 : 1
    w.noise('cloth', it.x, it.y)
    w.puff({
      x: it.x + (it.hit ? 12 : -12),
      y: it.y - 8,
      vy: -10,
      spread: 20,
      count: 6,
      life: 0.9,
      colors: ['#d48a59', '#ead9b4'],
    })
  },
  paint(b, x, y, u, it) {
    const press = R(4 * Math.sin(Math.PI * Math.min(1, u * 1.6)))
    cushion(b, x - 12, y, ['#b5533f', '#e17c50', '#7a3344'], labels.west, it.hit ? press >> 1 : press)
    cushion(b, x + 12, y, ['#2b5b86', '#6fa9bd', '#1c3560'], labels.east, it.hit ? press : press >> 1)
  },
})

const flowerpot = still(26, 24, (b, w, h) => {
  b.d(ink, 2, 6, 22, 7)
  b.d('#c57351', 3, 7, 20, 4)
  b.d('#ed965b', 3, 7, 20, 1)
  for (let v = 0; v < 11; v++) {
    const half = R(9 - v * 0.25)
    b.d(ink, 13 - half - 1, 13 + v, 2 * half + 2, 1)
    b.d('#9f514b', 13 - half, 13 + v, 2 * half, 1)
    b.d('#c57351', 13 - half, 13 + v, 4, 1)
  }
  b.d(ink, 5, 23, 16, 1)
})
// A mole who has dug himself as high as earth goes. Whoever sits down beside him is shown where to dig next.
const mole = {
  layer: -1,
  start(it) {
    it.out = 0
    it.point = 0
  },
  step(it, w, dt) {
    const { hero: h } = w
    const near = Math.abs(h.x - it.x) < 90 && Math.abs(h.y - it.y) < 40
    const quiet = near && h.sit > 0.8
    const before = it.out
    it.out = toward(it.out, quiet ? 1 : 0, dt * (quiet ? 1.6 : 4))
    it.point = toward(it.point, it.out === 1 ? 1 : 0, dt * 2)
    if (!before && it.out) w.noise('dig', it.x, it.y - 18, { soft: true })
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const rise = R(it.out * 14)
    if (rise > 1) {
      const top = y - 22 - rise
      const body = (u, v, wide, tall, tone) => {
        const cut = Math.min(tall, y - 19 - v)
        if (cut > 0) b.d(tone, x + u, v, wide, cut)
      }
      body(-6, top + 1, 12, 18, ink)
      body(-5, top, 10, 18, ink)
      body(-5, top + 2, 10, 16, '#3a3656')
      body(-4, top + 1, 8, 16, '#4a4668')
      const down = it.point > 0.5
      // First he looks up into all that sky, and then straight down.
      body(-2, top + (down ? 8 : 2), 4, 3, '#c97f7a')
      b.d('#fff3bb', x - 1, top + (down ? 9 : 2), 1, 1)
      const beat = w.reduced ? 0 : R(Math.sin(t * 6) * it.point)
      for (const side of [-1, 1]) {
        const v = down ? top + 11 + beat : top + 6
        b.d(ink, x + side * 7 - 2, v - 1, 4, 6)
        b.d('#c97f7a', x + side * 7 - 1, v, 2, 4)
      }
    }
    // The hill lies in front of him, and the pot in front of that.
    for (let v = 0; v < 6; v++) b.d(v ? '#5b3a48' : '#8a5a4c', x - 3 - v, y - 22 + v, 6 + 2 * v, 1)
    flowerpot(b.ctx, x, y)
  },
}

const tin = toy({
  id: 'cat-tin',
  w: 24,
  h: 18,
  word: prompts.open,
  lasts: 1.6,
  does: (it, w) => void w.noise('clank', it.x, it.y, { soft: true, pitch: 1.3 }),
  paint(b, x, y, u) {
    const lid = R(7 * Math.sin(Math.PI * u))
    b.d(ink, x - 11, y - 12, 22, 12)
    b.d('#2f7f97', x - 10, y - 11, 20, 10)
    b.d('#6fa9bd', x - 10, y - 11, 2, 10)
    b.d('#ead9b4', x - 6, y - 8, 12, 5)
    b.d('#e17c50', x - 3, y - 7, 6, 3)
    if (lid) {
      // There is one left, and the marks of small teeth in it.
      b.d(ink, x - 6, y - 14, 12, 3)
      b.d('#d48a59', x - 5, y - 14, 7, 2)
    }
    b.d(ink, x - 12, y - 15 - lid, 24, 4)
    b.d('#6fa9bd', x - 11, y - 14 - lid, 22, 2)
  },
})

export const ledges = [
  at(101, 26, note({ id: 'signals', ...papers.signals, dx: -9, reach: 8, lies: 'pinned', stays: true })),
  at(102, 26, cushions),
  at(103, 17, { kind: mole, id: 'pot-mole', w: 26, h: 24 }),
  at(8, 45, note({ id: 'cat-list', ...papers.catLedge, lies: 'pinned', stays: true })),
  at(6, 45, tin),
]
