import { ink } from '../../../art/brush.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { at } from '../../kit/place.js'

// It has made all the holes in the pale tree. Whoever knocks anywhere near gets an answer, always as many as were
// asked for.
const rows = [
  '....KKK....',
  '...KRRRK...',
  'KKKKwRNK...',
  'YYYKKwNK...',
  '..KwwwNK...',
  '..KwwNNNK..',
  '..KwNwNNK..',
  '..KwNNwNK..',
  '...KRNNNK..',
  '...KKNNNK..',
  '.....KNNK..',
  '......KNNK.',
  '.......KKK.',
]
const back = [
  '....KKK....',
  '....KRRRK..',
  '..KKKwRNK..',
  '.YYYKKwNK..',
  '...KwwwNK..',
  ...rows.slice(5),
]
const colors = { N: '#262a4c', R: '#e0483f', w: '#fff3d6', Y: '#c5b6b1' }
const poses = [pose(rows, { colors }), pose(back, { colors })]
const gap = 0.16

const kind = {
  layer: 2,
  start: (it) => void Object.assign(it, { heard: 0, last: -9, owes: 0, next: 6, hit: -9 }),
  hear(it, w, { name, by }) {
    if (name !== 'knock' || by === it) return
    it.heard = Math.min(9, w.time - it.last > 1 ? 1 : it.heard + 1)
    it.last = w.time
    it.owes = 0
  },
  step(it, w) {
    if (it.heard && w.time - it.last > 0.8) {
      it.owes = it.heard
      it.heard = 0
      it.next = w.time
    }
    if (!it.owes && !it.heard && w.time > it.next + 11) it.owes = 5
    if (!it.owes || w.time < it.next) return
    it.owes--
    it.next = w.time + gap
    it.hit = w.time
    w.noise('knock', it.x, it.y - 10, { pitch: 1.6, volume: 0.55 })
    w.puff({ x: it.x - 8, y: it.y - 10, vx: -12, vy: -10, count: 2, life: 0.6, gravity: 160, colors: ['#ffcc87'] }) // prettier-ignore
  },
  paint(it, b, w) {
    const near = w.time - it.hit < 0.08
    b.d(ink, it.x - 9, it.y - 12, 3, 4)
    poses[near || w.reduced ? 0 : 1](b, it.x, it.y, 1)
  },
}
export const woodpecker = at(146, 27, { kind, id: 'woodpecker', free: true, w: 14, h: 14, dx: 0 })
