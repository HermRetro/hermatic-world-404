import { alongOf, groundAt, seen, sound } from '../../kit/behind/stage.js'
import { toward } from '../../kit/behind/marks.js'
import { dotAt, dotted } from '../look/figure.js'

// Four squares go home over the nearest hills. The last one always climbs over the others and comes down in front.
// Everything here turns into something when a lamp shines on it, only these stay what they are, and hold still.

const size = 16
const steps = [
  ['aa', 'aa'],
  [' ab', 'aa '],
  [' a ', 'aaa'],
  [' aa', 'aa '],
  [' aa', ' aa'],
]
// How far each of these is, in dots, and how long it takes.
const beat = 0.27

const act = {
  name: 'four',
  passes: true,
  fade: 0.4,
  lasts: 14,
  begin(it, w) {
    it.x = alongOf(it, w) * it.layer.rate - it.way * (w.reduced ? 90 : 340)
    it.n = it.wait = 0
    it.speed = 1
  },
  hear(it, name) {
    if (name === 'bell' || name === 'thud' || name === 'knock') it.speed = 2.4
  },
  hold() {},
  step(it, w, dt) {
    it.speed = toward(it.speed, 1, dt * 0.3)
    // It stands as one block while she sits: nobody is there.
    if (it.n === 0 && w.quiet >= 1) return
    it.wait += dt * it.speed
    if (it.wait < beat) return
    it.wait -= beat
    it.n++
    if (it.n === steps.length - 1) {
      it.n = 0
      it.x += it.way * size
      sound(it, w, 'step square', { volume: 0.5 })
      if (seen(it, w).x * it.way > 400) it.over = true
    }
  },
  paint(it, b, s) {
    const foot = groundAt(it, it.x)
    const rows = steps[it.n]
    const inks = { a: '#e9dfc4', b: '#fff3bb' }
    const [col, row] = dotAt(s, it.x, foot, size)
    // The last of them stays where it was while the others go on.
    const back = it.n && it.way < 0 ? 1 : 0
    dotted(b, s, it.land, { at: [col - back, row], size, rows, inks, flip: it.way < 0, ever: true })
  },
}

export const four = (options) => ({ act, way: 1, ...options })
