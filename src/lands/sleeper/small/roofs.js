import { cream, ink } from '../../../art/brush.js'
import { prompts } from '../../words.js'
import { answers, put, vent } from './pieces.js'

// What has been left lying on the roofs, by whoever went up there for the air.
const R = Math.round

// A tile that has come loose. Somebody is glad of it.
const tile = put(181, 17, {
  id: 'loose-tile',
  word: prompts.lift,
  w: 18,
  h: 10,
  lasts: 1.8,
  does: (it, w) => void w.noise('slab', it.x, it.y - 4),
  lives: answers(0.7, (it, w) => w.noise('snail', it.x, it.y - 4, { soft: true })),
  paint({ d, disk }, x, y, u) {
    const up = u ? R(9 * Math.min(1, u * 7) * Math.min(1, (1 - u) * 7)) : 0
    if (up > 4) {
      d(ink, x - 6, y - 4, 12, 4)
      d('#e0bf90', x - 5, y - 3, 10, 2)
      disk(ink, x - 1, y - 5, 5)
      disk('#c57351', x - 1, y - 5, 4)
      d('#ffcc87', x - 2, y - 6, 3, 1)
      d(ink, x + 4, y - 7, 1, 4)
    }
    // It stays lying on its left edge, so nothing hangs in the air.
    for (let n = 0; n < 6; n++) {
      const lift = R((up * n) / 5)
      d(ink, x - 9 + n * 3, y - 5 - lift, 3, 5)
      d('#c75b55', x - 9 + n * 3, y - 4 - lift, 3, 3)
      d('#ed8a6b', x - 9 + n * 3, y - 4 - lift, 3, 1)
    }
  },
})

// Four empty bottles, put out for a milkman. Whoever blows across them has a tune.
const bottles = put(226, 18, {
  id: 'bottles',
  word: prompts.blow,
  w: 40,
  h: 16,
  lasts: 1.2,
  busy: 0.2,
  does(it, w, h) {
    it.which = Math.max(0, Math.min(3, Math.floor((h.x - it.x + 20) / 10)))
    w.play(it, [0, 2, 3, 5][it.which], { name: 'bottle', sound: 'hollow', over: 22 })
  },
  paint({ d }, x, y, u, it) {
    for (let n = 0; n < 4; n++) {
      const v = x - 19 + n * 10 + (u && it.which === n ? R(Math.sin(u * 40) * (1 - u)) : 0)
      d(ink, v, y - 11, 8, 11)
      d(ink, v + 2, y - 16, 4, 6)
      d('#5d8a8e', v + 1, y - 10, 6, 9)
      d('#c9dcf0', v + 3, y - 15, 2, 5)
      // Rain has filled them, each to another line.
      d('#8fc0c8', v + 1, y - 2 - n * 2, 6, 1 + n * 2)
      d(cream, v + 1, y - 10, 1, 7)
    }
  },
})

// An alarm clock on top of the heap. It has rung often, and nobody on board minds.
const alarm = put(297, 18, {
  id: 'alarm-clock',
  word: prompts.wind,
  w: 18,
  h: 22,
  lasts: 2.6,
  does: (it, w) => void w.noise('ratchet', it.x, it.y - 8),
  lives: answers(0.9, (it, w) => w.call('bell', it.x, it.y - 10, it, 200)),
  paint({ d, disk, line }, x, y, u) {
    const rings = u > 0.35
    const hop = rings ? R(3 * Math.abs(Math.sin(u * 40)) * (1 - u)) : 0
    const v = y - hop
    for (const side of [-1, 1]) {
      line(ink, x + side * 4, v - 3, x + side * 7, v, 2)
      disk(ink, x + side * 5, v - 17, 4, 3)
      disk('#ffcc87', x + side * 5, v - 17, 3, 2)
    }
    disk(ink, x, v - 9, 9)
    disk('#c75b55', x, v - 9, 8)
    disk(cream, x, v - 9, 6)
    d(ink, x, v - 13, 1, 5)
    d(ink, x, v - 9, 4, 1)
    d(ink, x + (rings ? R(Math.sin(u * 90) * 2) : 0) - 1, v - 20, 2, 4)
  },
})

// The funnel has never had a fire below it. It is a very good place to knock.
const funnel = put(387, 16, {
  id: 'funnel-top',
  word: prompts.knock,
  w: 30,
  h: 6,
  lasts: 2.6,
  does: (it, w) => void w.call('knock', it.x, it.y, it, 160),
  lives: answers(1, (it, w) => {
    w.noise('muffled', it.x, it.y + 60)
    w.puff({
      x: it.x,
      y: it.y - 2,
      vy: -20,
      spread: 12,
      count: 7,
      life: 1.4,
      colors: ['#ffcc87', cream],
    })
  }),
  paint: ({ d }, x, y, u) => (u && u < 0.12 ? d('#ffcc87', x - 14, y, 28, 1) : undefined),
})

export const roofs = [tile, bottles, alarm, funnel, vent(369, 20, 'purr')]
