import { ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'
import { done } from '../../kit/parts/finds/done.js'

// Ren's tin mug. It lies in the second pond, on the middle line, as everything that was dropped into water here,
// and takes the side of whoever lifts it. Where his kettle stands there is a ring from its foot.
const enamel = ['#24506a', '#dfe8c4', '#fff3bb', '#e0706a']

function draw({ d }, x, y) {
  d(ink, x - 5, y - 9, 9, 9)
  d(enamel[1], x - 4, y - 8, 7, 7)
  d(enamel[2], x - 4, y - 8, 2, 7)
  d(enamel[3], x - 4, y - 8, 7, 1)
  d(ink, x + 4, y - 7, 3, 5)
  d(enamel[1], x + 4, y - 6, 1, 3)
}

const cup = load({
  name: 'mug',
  w: 10,
  h: 9,
  weight: 0.5,
  paint: (b) => draw(b, 5, 9),
})
export const mug = (more = {}) => ({
  ...cup,
  kind: {
    ...cup.kind,
    // It is at home for good once he has it.
    start(it, w) {
      cup.kind.start(it, w)
      if (w.on(it.land, 'mug')) it.gone = true
    },
    use(it, w) {
      if (!w.carried && w.levelAt(it.x, it.y - 4) !== null) w.turn(it, !!w.hero.turned)
      return cup.kind.use(it, w)
    },
  },
  id: 'mug',
  free: true,
  ...more,
})

const place = {
  layer: 0,
  reach: 16,
  prompt: () => null,
  wants: (it, w, one) => (w.meets(it) && one.name === 'mug' ? 'Put down' : null),
  use(it, w) {
    const cup = w.carried
    w.carried = null
    cup.gone = true
    w.noise('spoon', it.x, it.y)
    done(w, it, { sets: 'mug' })
    return 'drop'
  },
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    if (!w.on(it.land, 'mug')) return b.d(enamel[0], x - 4, y - 1, 9, 1)
    draw(b, x, y)
    const up = w.reduced ? 4 : Math.floor(t * 5) % 9
    b.d('#8cc7b0', x - 1 + (up > 4 ? 1 : 0), y - 11 - up, 1, 2)
  },
}
/** Where it belongs, as long as `when` says that he lives here. */
export const mugRing = (more) => ({ kind: place, w: 14, h: 12, ...more })
