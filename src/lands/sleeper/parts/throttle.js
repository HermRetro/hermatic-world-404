import { cream, ink } from '../../../art/brush.js'
import { spring } from '../../kit/parts/movers/machinery.js'
import { mention, sizeOfText } from '../../kit/parts/notes/shared.js'
import { write } from '../../kit/text/write.js'
import { lineOf, paceOf } from '../line.js'

// The lever in the cab, with two notches. In the second one the country goes by twice as fast, for as long as
// she likes; nobody on board minds.
const R = Math.round

const kind = {
  layer: -1,
  touchedBy: {bobbin:true, key:true},
  start(it) {
    it.lean = it.land.kept.express ? 1 : -1
    it.leanV = 0
  },
  step(it, w, dt) {
    mention(it, w, it.text)
    const goal = it.land.kept.express ? 1 : -1
    if (w.reduced) it.lean = goal
    else spring(it, 'lean', goal, dt, 150, 12)
  },
  prompt: () => 'Pull',
  use(it, w) {
    const { land } = it
    land.kept.express = !land.kept.express
    lineOf(land).pace = paceOf(land)
    w.save()
    w.noise('lever', it.x, it.y - 20)
    w.call('bell', it.x, it.y - 50, it, 200)
    return 'operate'
  },
  paint(it, b, w) {
    const { d, disk, line } = b
    const [x, y] = [R(it.x), R(it.y)]
    const half = it.wide >> 1
    // A quadrant with two notches on a brass column.
    d(ink, x - 5, y - 24, 11, 24)
    d('#a5643c', x - 4, y - 23, 9, 23)
    d('#ffcc87', x - 4, y - 23, 2, 23)
    d(ink, x - 9, y - 4, 19, 4)
    disk(ink, x, y - 26, 12, 9)
    disk('#c57351', x, y - 26, 11, 8)
    disk('#41234b', x, y - 26, 7, 5)
    const a = 0.75 * it.lean
    const [u, v] = [R(x + 27 * Math.sin(a)), R(y - 24 - 27 * Math.cos(a))]
    line(ink, x, y - 25, u, v, 5)
    line('#a9b4c4', x, y - 25, u, v, 3)
    disk(ink, u, v, 5)
    disk('#cf3d42', u, v, 4)
    d(cream, u - 2, v - 2, 2, 2)
    // Its plate, with a lamp over the half that holds.
    const top = y - 74
    d(ink, x - half - 1, top - 1, it.wide + 2, 13)
    d('#e8dcc0', x - half, top, it.wide, 11)
    write(b, it.text, x - half + 4, top + 3, { font: 'small', color: '#2a2140' })
    for (const way of [-1, 1]) {
      const on = way > 0 === !!it.land.kept.express
      d(ink, x + way * (half - 12) - 2, top - 6, 5, 5)
      d(on ? '#ffcc87' : '#5c344a', x + way * (half - 12) - 1, top - 5, 3, 3)
    }
  },
}

export const throttle = ({ text, ...more }) => ({
  kind,
  text,
  wide: sizeOfText(text, 'small', 200).w + 8,
  w: 24,
  h: 52,
  ...more,
})
