import { ink } from '../../../art/brush.js'
import { mention, sizeOfText } from '../../kit/parts/notes/shared.js'
import { valve } from '../../kit/parts/switches/valve.js'
import { write } from '../../kit/text/write.js'

// The wheel that turns the rain off. It is on the pipe that feeds all the pipes along the roofs, and what it
// says is written down: `land.kept.dry`.
const base = valve({ sets: 'tap' }).kind
const R = Math.round
// Up the wall to the gallery, over behind the bell, and out through the roof.
const [bend, aside, roof] = [109, 58, 212]

function pipe(d, x, top, w, h) {
  d(ink, x - 1, top - 1, w + 2, h + 2)
  d('#4d5a86', x, top, w, h)
  d('#a9b4c4', x, top, w > h ? w : 1, w > h ? 1 : h)
}

const kind = {
  ...base,
  layer: -2,
  start(it, w) {
    base.start(it, w)
    it.on = !!it.land.kept.dry
    it.turn = it.on ? 1 : 0
    it.shiver = 0
  },
  step(it, w, dt) {
    mention(it, w, it.text)
    const { land } = it
    it.shiver = Math.max(0, it.shiver - dt)
    if (it.on === !!land.kept.dry) return
    land.kept.dry = it.on
    w.save()
    it.shiver = 1.2
    // Hammering in the pipe, and then one hears how quiet it is, or how it sets in again.
    w.call('knock', it.x, it.y - 90, it, 240)
    w.noise(it.on ? 'drip' : 'pour', it.x, it.y - 120)
    if (it.on)
      w.puff({ x: it.x, y: it.y - 30, vy: 20, count: 5, colors: ['#c9dcf0', '#8fb0d8'], speed: 20 })
  },
  paint(it, b, w, t) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const shake = it.shiver && !w.reduced ? R(Math.sin(t * 50) * it.shiver) : 0
    pipe(d, x + aside - 3 + shake, y - roof, 6, roof - bend)
    pipe(d, x - 3 + shake, y - bend, 6, bend - 40)
    pipe(d, x - 3, y - bend - 6, aside + 6, 6)
    for (const [u, v] of [
      [-5, bend + 8],
      [aside - 5, bend + 8],
      [-5, 58],
    ]) {
      d(ink, x + u, y - v, 10, 11)
      d('#c57351', x + u + 1, y - v + 1, 8, 9)
      d('#ffcc87', x + u + 1, y - v + 1, 8, 1)
    }
    // Whether there is anything in it can be seen through a small glass.
    d(ink, x - 5, y - 82, 10, 20)
    d('#1d2f60', x - 4, y - 81, 8, 18)
    if (!it.on) {
      const run = w.reduced ? 0 : Math.floor(t * 40)
      d('#2f7f97', x - 4, y - 81, 8, 18)
      for (let n = 0; n < 4; n++)
        d('#c9dcf0', x - 3 + ((n * 3) % 7), y - 81 + ((run + n * 7) % 16), 1, 3)
    }
    base.paint(it, b)
    const left = x + 26
    d(ink, left - 1, y - 60, it.wide + 2, 13)
    d('#e8dcc0', left, y - 59, it.wide, 11)
    d('#fff6dc', left, y - 59, it.wide, 1)
    write(b, it.text, left + 5, y - 56, { font: 'small', color: '#2a4a78' })
  },
}

/** Stands on a floor; `text` is what is written on its plate. */
export const tap = ({ text, ...more }) => ({
  ...valve({ sets: 'tap', turns: 1.6 }),
  kind,
  text,
  wide: sizeOfText(text, 'small', 100).w + 9,
  era: 'now',
  ...more,
})
