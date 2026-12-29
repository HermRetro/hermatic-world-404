import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { box, brass, ink, out, part, R, slate } from './paints.js'

// Beside the hole: six coat hooks and one coat. And in the papered room over the roof what a room leaves behind
// when somebody has taken the pictures along. The rail with its hooks stands in furniture/valley.js.
const pegs = [0, 1, 2, 3, 4, 5]

// They have a note each and it takes one finger to run along them.
const hooks = toy({
  id: 'hooks',
  w: 20,
  h: 40,
  dx: -23,
  reach: 3,
  word: prompts.touch,
  lasts: 1.6,
  does: (it) => void (it.next = 0),
  lives(it, w) {
    if (!(it.next < 5) || w.time - it.at < it.next * 0.128) return
    const n = it.next++
    w.play(it, n, { name: 'clank', sound: 'brass', up: 46, aside: -10 + n * 10 })
  },
  paint(b, x, y, u) {
    // A little light runs along with the finger.
    for (const n of pegs) {
      const near = out(part(u, n * 0.08, n * 0.08 + 0.4))
      if (near > 0.1) b.d(brass[1], x - 12 + n * 10, y - 48 - R(3 * near), 3, 1 + R(3 * near))
    }
  },
})

// The coat of somebody who has gone on without it. It has kept its manners.
const coat = toy({
  id: 'coat',
  w: 16,
  h: 40,
  dx: -2,
  reach: 2,
  word: prompts.shake,
  lasts: 2,
  does: (it, w, h) => {
    it.side = Math.sign(h.x - it.x) || -1
    w.noise('cloth', it.x, it.y - 30)
  },
  paint(b, x, y, u, it) {
    if (!u) return
    // One sleeve comes up, is shaken, and hangs again.
    const side = it.side ?? -1
    const up = part(u, 0, 0.2) - part(u, 0.8, 1)
    const shake = u > 0.25 && u < 0.75 ? R(1.6 * Math.sin((u - 0.25) * 8 * Math.PI)) : 0
    const [hx, hy] = [x + side * R(9 + 6 * up), y - 16 - R(11 * up) + shake]
    b.line(ink, x + side * 5, y - 36, hx - 1, hy - 1, 6)
    b.line('#3d4f7c', x + side * 5, y - 35, hx, hy, 4)
    b.line('#6f86ad', x + side * 5, y - 36, hx, hy - 1, 1)
    b.d('#fff3d6', hx, hy + 1, 3, 2)
  },
})

// A strip of the wallpaper has come loose at the bottom. Behind it is the paper from before.
const strip = toy({
  id: 'paper-strip',
  reach: 5,
  w: 14,
  h: 30,
  word: prompts.pull,
  lasts: 2.2,
  does: (it, w) => void w.noise('tear', it.x, it.y - 24),
  paint(b, x, y, u, it) {
    const up = R(26 * (part(u, 0, 0.25) - part(u, 0.7, 0.8)))
    const top = y - 40
    b.d(ink, x - 7, top, 14, 34)
    b.d('#4b4274', x - 6, top, 12, 33)
    if (up) {
      const low = top + 33 - up
      b.d('#8a5f62', x - 6, low, 12, up)
      // It was a sunny room, and somebody small had a pencil.
      if (up > 14) {
        const sun = it.times % 2
        b.d('#ffcc87', x - 2, low + 6, 5, 5)
        b.d('#fff3bb', x - 1, low + 6, 3, 3)
        if (sun) {
          b.d('#ffcc87', x, low + 3, 1, 2)
          b.d('#ffcc87', x - 5, low + 8, 2, 1)
          b.d('#ffcc87', x + 4, low + 8, 2, 1)
        } else b.line('#2b2a4d', x - 4, low + 14, x + 4, low + 12, 1)
      }
    }
    // What is pulled up rolls itself together.
    const roll = top + 32 - up
    b.d('#5d5084', x - 6, roll - 3, 12, 1)
    b.d(ink, x - 8, roll - 2, 16, up ? 7 : 4)
    b.d('#6b5c90', x - 7, roll - 1, 14, up ? 5 : 2)
    b.d('#a9a2c0', x - 7, roll - 1, 14, 1)
  },
})

// A switch, and the lamp that belongs to it. It goes on again by itself: somebody is afraid of the dark.
const bulb = toy({
  id: 'room-switch',
  w: 10,
  h: 34,
  word: prompts.press,
  lasts: 3,
  busy: 0.95,
  does: (it, w) => void w.noise('switch', it.x, it.y - 24),
  lives(it, w) {
    const dark = w.time - it.at < 2.4
    if (it.was && !dark) w.noise('switch', it.x + 34, it.y - 50)
    it.was = dark
  },
  paint(b, x, y, u, it) {
    box(b, x - 4, y - 32, 8, 11, slate)
    b.d('#fff3d6', x - 1, y - 29 + (it.was ? 3 : 0), 2, 3)
    const [lx, ly] = [x - 30, y - 62]
    b.d(ink, lx, y - 126, 1, 66)
    b.d(ink, lx - 3, ly + 1, 7, 9)
    b.d(it.was ? '#5d5084' : '#ffcc87', lx - 2, ly + 2, 5, 7)
    if (!it.was) b.d('#fff3bb', lx - 1, ly + 3, 3, 4)
  },
})

// A hole in the skirting board. Knocked at, it knocks back, and then it has a look.
const hole = toy({
  id: 'skirting',
  reach: 5,
  w: 14,
  h: 12,
  word: prompts.knock,
  lasts: 2.6,
  does: (it, w) => {
    const knock = w.call('knock', it.x, it.y - 6, it, 90)
    it.back = w.time + 0.9
    it.heard = knock
  },
  lives(it, w) {
    if (!it.back || w.time < it.back) return
    w.call('knock', it.x, it.y - 6, it, 90, { after: it.heard })
    it.back = 0
  },
  paint(b, x, y, u, it, t) {
    b.d('#6b5c90', x - 11, y - 5, 22, 5)
    b.d('#a9a2c0', x - 11, y - 5, 22, 1)
    b.disk(ink, x, y - 5, 6, 6)
    b.d(ink, x - 6, y - 5, 13, 5)
    if (u < 0.5 || u > 0.92) return
    const blink = u > 0.68 && u < 0.72
    for (const side of [-3, 2]) b.d('#fff3bb', x + side, y - 6, 2, blink ? 1 : 3)
  },
})

export const besideTheHole = [at(116, 12, hooks), at(116, 12, coat)]
export const papered = [at(124, 13, { ...hole, dx: 10 }), at(142, 13, bulb), at(123, 13, strip)]
