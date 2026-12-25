import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { broken } from '../../kit/text/write.js'
import { trinket } from '../parts/trinket.js'
import { signs } from '../texts.js'
import { there } from './plughole.js'
import { cream, rose } from './tones.js'

// What was dropped into the lake still does what it was made for, a little slower. The things themselves are
// drawn in `look/lost.js`; here is what they do when somebody swims up to them.
const R = Math.round
const S = Math.sin
const dark = '#3a1c38'
const edge = '#f3a672'
const lit = '#ffcc87'

/** On the middle line of the lake, the one way up or the other. */
const lost = (id, col, over, more) =>
  trinket({
    id: 'lost-' + id + '-heard',
    col,
    [over ? 'face' : 'floor']: over ? 27 : 28,
    layer: 6,
    ...more,
  })

const bubbles = (p, u, x, y, count = 6) => {
  for (let n = 0; n < count; n++) {
    const v = u * 1.6 - n * 0.1
    if (v > 0 && v < 1)
      p(n % 2 ? cream : lit, x + R(5 * S(n * 2 + v * 5)), y + R(34 * v), n % 3 ? 2 : 3, 2)
  }
}

const bell = {
  wide: 30,
  tall: 32,
  lasts: 2.6,
  prompt: 'Ring',
  touch(it, w) {
    // Heard on both sides of the lake: one ring goes out over each of its skins.
    w.call('great-bell', it.x, it.y - 16, it, 420)
    for (const y of [24 * 16, 32 * 16])
      if (!w.reduced)
        w.puff({
          x: it.x,
          y: it.land.top + y,
          wide: 60,
          vy: 0,
          spread: 34,
          count: 14,
          gravity: 0,
          life: 1,
        })
  },
  moves(p, { u, w }) {
    if (u === null) return
    const lean = w.reduced ? 3 : R(5 * Math.cos(u * 30) * (1 - u))
    p(edge, 13 + lean, 1, 4, 5)
    for (const far of [4, 9]) {
      const on = u > far / 40
      if (on)
        for (const s of [-1, 1])
          for (let v = 0; v < 9; v++) p(lit, 15 + s * (13 + far + R(2 * S(v / 2.6))), 8 + v, 1, 1)
    }
  },
}
const bicycle = {
  wide: 62,
  tall: 38,
  lasts: 2.8,
  prompt: 'Spin',
  sound: 'ratchet',
  moves(p, { u, w }) {
    if (u === null) return
    // The wheel runs out, and the spokes that were lost are seen again.
    const turn = w.reduced ? 0.4 : 22 * (1 - (1 - u) ** 2)
    for (let n = 0; n < 5; n++) {
      const a = turn + (n * Math.PI * 2) / 5
      for (let r = 3; r < 10; r++) p(edge, 47 + R(Math.cos(a) * r), 12 + R(Math.sin(a) * r), 1, 1)
    }
    p(lit, 46, 12, 3, 2)
    bubbles(p, u, 50, 20, 4)
  },
}
const piano = {
  wide: 62,
  tall: 52,
  lasts: 1.5,
  prompt: 'Play',
  sound: ['note-1', 'note-3', 'note-2', 'note-5', 'note-4'],
  moves(p, { u, it }) {
    if (u === null) return
    const key = [2, 6, 4, 11, 9][(it.times - 1) % 5]
    p(cream, 4 + key * 4, 24, 3, 3)
    // The note does not get far under water. It is as round as a bubble.
    const [x, y] = [6 + key * 4 + R(4 * S(u * 6)), 56 + R(26 * u)]
    p(dark, x - 2, y - 1, 6, 5)
    p(lit, x - 1, y, 4, 3)
    p(dark, x + 2, y + 2, 2, 9)
    p(dark, x + 4, y + 8, 3, 2)
  },
}
const bath = {
  wide: 46,
  tall: 34,
  lasts: 3,
  prompt: 'Pull',
  sound: 'pour',
  moves(p, { u }) {
    if (u === null) return
    // The lake runs out through a bath that is full of it. It takes a while to notice.
    for (let n = 0; n < 12; n++) {
      const v = (u * 3 + n / 12) % 1
      const r = (1 - v) * 17
      p(n % 2 ? lit : cream, 22 + R(r * Math.cos(n * 2.1 + v * 7)), 24 + R(12 * (1 - v)), 2, 1)
    }
    for (let v = 0; v < 12; v++) p(lit, 22 + R(S(v + u * 30)), -v, 1, 1)
    p(dark, 36, 22 + R(6 * there(u)), 5, 3)
  },
}
const cage = {
  wide: 26,
  tall: 40,
  lasts: 3,
  prompt: 'Whistle',
  sound: 'lark',
  moves(p, { u, t, w }) {
    // Whoever left has been back. A fish sits on the perch, for as long as one does not look too hard.
    const inside = u !== null && u > 0.15 && u < 0.85
    if (!inside) return
    const flap = w.reduced ? 0 : R(t * 5) % 2
    p(dark, 8, 12, 10, 7)
    p(edge, 9, 13, 8, 5)
    p(lit, 9, 16, 6, 2)
    p(edge, 5, 13 + flap, 4, 3)
    p(ink, 15, 15, 1, 2)
  },
}
const anchor = {
  wide: 38,
  tall: 44,
  lasts: 1.6,
  prompt: 'Heave',
  sound: 'chain',
  moves(p, { u }) {
    if (u === null) return
    // It has never had anything to hold on to here. It nods, and stays.
    for (const [x, y] of [
      [0, 17],
      [33, 17],
    ])
      p(lit, x, y + R(2 * S(u * 12)), 5, 1)
    bubbles(p, u, 18, 40, 5)
  },
}
const boots = {
  wide: 76,
  tall: 18,
  lasts: 2.2,
  prompt: 'Peep',
  sound: 'bubble',
  moves(p, { u, it }) {
    if (u === null) return
    // In one of the five somebody lives, never in the same one twice running.
    const x = 2 + 15 * ((it.times * 2) % 5)
    const up = R(9 * there(u, 0.2))
    p(dark, x, 12, 5, up)
    p(rose[2], x + 1, 12, 3, Math.max(0, up - 1))
    if (up < 6) return
    p(cream, x - 1, 10 + up, 3, 3)
    p(cream, x + 3, 10 + up, 3, 3)
    p(ink, x, 11 + up)
    p(ink, x + 4, 11 + up)
  },
}

export const lake = [
  lost('bell', 97.4, false, bell),
  lost('bicycle', 100.2, false, bicycle),
  lost('piano', 106.4, false, piano),
  lost('bath', 111.9, false, bath),
  lost('boots', 98.6, true, boots),
  lost('anchor', 105.4, true, anchor),
  lost('cage', 107.8, true, cage),
  // A band of tiles in the rock over the lower shore. Its letters have slipped, all but for the handheld.
  at(
    91,
    24,
    sign({ id: 'tiles', text: broken(signs.tiles), look: 'panel', width: 200, free: true, up: 0 }),
  ),
]
