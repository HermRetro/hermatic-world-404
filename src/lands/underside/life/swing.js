import { ink } from '../../../art/brush.js'
import { duckTones, floating } from '../parts/ducks.js'
import { trinket } from '../parts/trinket.js'
import { seat } from '../parts/seat.js'
import { biscuit } from './biscuit.js'
import { brass, cream, glass, plum, rose } from './tones.js'

// The cave where somebody comes to listen, and what has been falling through the trough for days.
const R = Math.round
const S = Math.sin

const small = (p, rows, x, y, tones) => {
  for (const [j, row] of rows.entries())
    for (const [i, sign] of [...row].entries()) if (tones[sign]) p(tones[sign], x + i, y - j, 1, 1)
}
const whale = [
  '.........#...#',
  '..#####...###.',
  '.#######...#..',
  '#o#######.##..',
  '###########...',
  '.#########....',
]
const train = ['##........', '.#..#####.', '######.##.', '#######.#.', '##########', '.oo..oo.o.']
// What each of the shells has kept, and where it lies: its sound, and a small picture of what makes it.
const kept = [
  { x: 11, y: 28, sound: 'splash', draw: (p, x, y) => wave(p, x, y) },
  { x: 41, y: 26, sound: 'quack', draw: (p, x, y) => small(p, floating, x - 7, y + 8, duckTones) },
  { x: 24, y: 44, sound: 'bell', draw: (p, x, y) => bell(p, x, y) },
  {
    x: 37,
    y: 47,
    sound: 'whale',
    draw: (p, x, y) => small(p, whale, x - 7, y + 6, { '#': glass[2], o: ink }),
  },
  {
    x: 53,
    y: 43,
    sound: 'far-train',
    draw: (p, x, y) => small(p, train, x - 5, y + 6, { '#': rose[2], o: brass[3] }),
  },
]
function wave(p, x, y) {
  for (let u = -8; u < 9; u++) {
    const v = R(3 * S(u * 0.7))
    p(glass[3], x + u, y + 3 + v, 1, 2)
    p(glass[1], x + u, y + v, 1, 3)
  }
}
function bell(p, x, y) {
  for (let v = 0; v < 9; v++) p(brass[v ? 2 : 3], x - 5 + R(v * 0.45), y + v, 11 - 2 * R(v * 0.45), 1)
  p(brass[3], x - 1, y - 2, 3, 2)
}

/** The shells on their boards. Every one of them is held to an ear in turn. */
const shells = {
  wide: 72,
  tall: 46,
  lasts: 2.4,
  layer: 1,
  prompt: 'Listen',
  sound: kept.map((one) => one.sound),
  moves(p, { u, it }) {
    if (u === null) return
    const { x, y, draw } = kept[(it.times - 1) % kept.length]
    // Two short lines out of its mouth, and over them what it remembers.
    for (const s of [-1, 1]) for (let n = 0; n < 4; n++) p(cream, x + s * (4 + n), y + n, 1, 1)
    if (u > 0.08 && u < 0.92) draw(p, x, y + 6 + R(10 * Math.min(1, u * 2)))
  },
}

const cushion = {
  wide: 26,
  tall: 9,
  high: 5,
  stands(p) {
    p(ink, 1, 0, 24, 8)
    p(ink, 0, 1, 26, 6)
    p(rose[1], 1, 1, 24, 6)
    p(rose[2], 2, 5, 22, 2)
    p(rose[3], 5, 6, 12, 1)
    for (const x of [0, 24]) p(brass[3], x, 6, 2, 2)
    p(plum[1], 11, 5, 3, 1)
  },
}

export const swing = [
  trinket({ id: 'shells-heard', col: 11, floor: 24, ...shells }),
  seat({ id: 'cushion', col: 5.6, floor: 24, ...cushion }),
  biscuit({ land: { at: [1200, 2564] }, col: 25, rows: [30, 34] }),
]
