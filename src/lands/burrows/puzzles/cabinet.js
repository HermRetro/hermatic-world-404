import { at } from '../../kit/place.js'
import { cabinet, drawer } from '../parts/cabinet.js'
import { cloudlet } from '../parts/cloudlet.js'
import { footband } from '../parts/footband.js'
import { people } from '../texts.js'

// Puzzle 14. Sixty-four drawers in the Seed Store, and a band of stitches on the foot of somebody who has to lie
// on his side first. Everything in them is odd, and most of it is dust.
const beans = drawer(8, 2)
const mouse = drawer(7, 5)
const moonpeas = drawer(6, 3)
const socks = drawer(5, 8)
const pattern = drawer(3, 6)
const spores = drawer(2, 7)
const cloud = drawer(1, 4)

const shows = {
  [beans]: (b, x, y) => {
    for (const [u, v] of [[3, 3], [7, 2], [10, 4]]) {
      b.d('#9f514b', x + u, y + v, 4, 2)
      b.d('#fff3bb', x + u + 1, y + v, 2, 1)
    }
  }, // prettier-ignore
  [mouse]: (b, x, y, n, it, w) => {
    const up = w.reduced ? 0 : Math.round(Math.sin(w.time * 1.4) * 0.6)
    b.d('#fff3bb', x + 2, y + 2, 5, 4)
    b.d('#8d7b7a', x + 4, y + 1 + up, 5, 4)
    b.d('#a99a96', x + 4, y + 1 + up, 4, 1)
    b.d('#d07a80', x + 3, y + up, 2, 2)
    b.d('#7d8a63', x + 8, y + 2 + up, 6, 4)
    b.d('#b3ab70', x + 8, y + 2 + up, 6, 1)
  },
  [moonpeas]: (b, x, y) => {
    for (const [u, v] of [[3, 3], [8, 2], [11, 4]]) {
      b.d('#7fb6bd', x + u, y + v, 3, 2)
      b.d('#dfeee0', x + u, y + v, 2, 1)
    }
  }, // prettier-ignore
  [socks]: (b, x, y) => {
    for (const [n, tone] of [
      '#a04a68',
      '#7d8a63',
      '#c57351',
      '#7fb6bd',
      '#fff3bb',
      '#9f514b',
    ].entries()) {
      b.d(tone, x + 2 + n * 2, y + 1 - (n % 3), 2, 6 + (n % 3))
      b.d('#452b3e', x + 2 + n * 2, y + 3, 2, 1)
    }
  },
  [spores]: (b, x, y) => {
    for (const u of [3, 9]) {
      b.d('#8993ae', x + u, y + 1, 4, 4)
      b.d('#c9d7e8', x + u, y + 1, 3, 1)
      b.d('#452b3e', x + u + 1, y + 1, 1, 1)
    }
  },
}

const inside = {
  [mouse]: (it, w) =>
    w.say(people.mouse.drawer, { x: it.x - 8, y: it.y - 20, h: 16, w: 16, land: it.land, kind: {} }),
  // It has waited for somebody to open this one. From now on it hangs on the nail beside the cabinet.
  [pattern](it, w, x, y) {
    if (it.land.kept.sock) return
    it.land.kept.sock = true
    it.shaken = 1.6
    w.noise('cloth', x, y)
    w.puff({ x, y, vx: 60, vy: -40, spread: 30, count: 8, colors: ['#e8c79a', '#c57351'] })
  },
}

const seeds = { [beans]: 'bean', [moonpeas]: 'moonpea', [spores]: 'cap' }

export const drawers = [
  at(9, 31, cabinet({ sets: 'sock', inside, shows, seeds, ajar: [beans] })),
  at(9, 24, cloudlet({ of: 'cabinet', drawer: cloud })),
  at(107, 99, footband()),
]
