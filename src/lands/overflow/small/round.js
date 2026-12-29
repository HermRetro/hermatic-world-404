import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { box, brass, ink, knob, letterTones, out, part, R, red, slate, wobble, wood } from './paints.js'

// On the high ledge, from where one can see nearly everything.
const views = [
  // The hole with the rope, the cabinet, the shelf in the shaft.
  [126, 8],
  [20, 33],
  [86, 15],
].map(([col, row]) => ({ x: -2640 + col * 16, y: 2564 + row * 16 }))

// A telescope on a post, as at the sea. It has things it likes to look at.
const spyglass = toy({
  id: 'spyglass',
  w: 18,
  h: 34,
  word: prompts.look,
  lasts: 3.2,
  busy: 1,
  does: (it, w) => {
    const { x, y } = views[(it.times - 1) % views.length]
    it.aim = Math.sign(x - it.x) * 0.2 + Math.sign(y - it.y) * 0.1
    w.glance(x, y, 2.6)
    w.noise('lens-click', it.x, it.y - 28)
  },
  paint(b, x, y, u, it) {
    box(b, x - 2, y - 22, 5, 22, slate)
    box(b, x - 6, y - 3, 13, 3, slate)
    const lean = R(5 * (part(u, 0, 0.15) - part(u, 0.85, 1)))
    b.line(ink, x + 8, y - 24 + lean, x - 9, y - 31 - lean, 8)
    b.line(brass[0], x + 7, y - 23 + lean, x - 8, y - 30 - lean, 5)
    b.line(brass[1], x + 7, y - 23 + lean, x - 8, y - 30 - lean, 1)
    b.d(u ? '#fff3bb' : '#5fb7c6', x - 10, y - 30 - lean, 2, 6)
    box(b, x - 3, y - 18, 7, 5, brass)
  },
})

// Scales for people. The hand goes round twice, thinks better of it and points up.
const scales = toy({
  id: 'scales',
  reach: 5,
  w: 20,
  h: 42,
  word: prompts.press,
  lasts: 2.4,
  does: (it, w) => void w.noise('spring', it.x, it.y - 30),
  paint(b, x, y, u) {
    box(b, x - 10, y - 5 + (u && u < 0.8 ? 1 : 0), 20, 5, slate)
    box(b, x + 4, y - 26, 4, 22, red)
    knob(b, x + 5, y - 33, 9, red)
    b.disk('#fff3d6', x + 5, y - 33, 7)
    for (let n = 0; n < 8; n++) {
      const a = (n * Math.PI) / 4
      b.d('#a9a2c0', x + 5 + R(6 * Math.sin(a)), y - 33 - R(6 * Math.cos(a)), 1, 1)
    }
    const a = u ? 4 * Math.PI * (1 - (1 - part(u, 0, 0.7)) ** 2) + 0.5 * wobble(part(u, 0.7, 1), 3) : 0
    b.line('#9f514b', x + 5, y - 33, x + 5 + R(5 * Math.sin(a)), y - 33 - R(5 * Math.cos(a)), 1)
  },
})

// A fan. It turns the pages of whatever lies in front of it, and here that is an alphabet.
const fan = toy({
  id: 'fan',
  reach: 5,
  w: 18,
  h: 26,
  word: prompts.press,
  lasts: 3.4,
  does: (it, w) => void w.noise('draft', it.x, it.y - 16),
  lives(it, w) {
    if (w.time - it.at > 2.6 || w.ticks % 20 || w.reduced) return
    w.puff({
      x: it.x - 14,
      y: it.y - 16,
      tall: 9,
      vx: -130,
      vy: -12,
      spread: 14,
      count: 2,
      life: 1.5,
      gravity: 26,
      size: 3,
      colors: letterTones,
    })
  },
  paint(b, x, y, u, it, t) {
    box(b, x - 6, y - 4, 13, 4, slate)
    box(b, x - 1, y - 9, 3, 6, slate)
    b.disk(ink, x, y - 17, 10)
    b.disk('#242644', x, y - 17, 8)
    const speed = u ? out(Math.min(1, u * 1.1)) : 0
    // Three wings slowly, one disk as soon as it is fast: nothing here flickers.
    if (speed > 0.35) {
      b.disk('#4a4264', x, y - 17, 7)
      b.disk('#605878', x, y - 17, 5)
    } else
      for (let n = 0; n < 3; n++) {
        const a = (n * 2 * Math.PI) / 3 + 0.4 + speed * 2
        b.line('#a9a2c0', x, y - 17, x + R(6 * Math.sin(a)), y - 17 - R(6 * Math.cos(a)), 3)
      }
    knob(b, x, y - 17, 2, brass)
    for (const v of [-24, -10]) b.d('#7d7497', x - 6, y + v, 13, 1)
    b.d(wood[1], x + 4, y - 3, 2, 1)
  },
})

export const highLedge = [at(152, 35, spyglass), at(160, 35, scales), at(157, 35, fan)]
