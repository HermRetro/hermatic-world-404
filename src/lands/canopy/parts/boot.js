import { ink } from '../../../art/brush.js'
import { entrust, load, release } from '../../kit/parts/loads/load.js'
import { plot } from '../../kit/parts/loads/pictures.js'
import { done } from '../../kit/parts/finds/done.js'

// A boot at the end of a small bough. Thrown up, it turns over twice and hangs itself on a nail in the trunk, as if
// that had always been its place.
const R = Math.round
export const upright = [
  '..KKKKKKK.....',
  '.KRRRRRRRK....',
  '.KPSSSSSDK....',
  '..KSSSSSDK....',
  '..KSSLLSDK....',
  '..KSSSSSDK....',
  '..KSSLLSDK....',
  '..KSSSSSDK....',
  '..KSSLLSSKKK..',
  '..KSSSSSSSSSK.',
  '..KSSSSSSSSSSK',
  '..KDDDDDDDDDDK',
  '..KBBKKBBBBBBK',
  '..KKK..KKKKKK.',
]
export const bootTones = {
  K: ink,
  R: '#e0483f',
  P: '#ffcc87',
  S: '#a45658',
  D: '#6d3945',
  L: '#ffcc87',
  B: '#2a1c33',
}
const turn = (rows) => rows.map((_, y) => rows.map((row, x) => rows[13 - x][y]).join(''))
const poses = [upright, turn(upright), turn(turn(upright)), turn(turn(turn(upright)))]

/** She finds it on the tip again whenever she comes back into the land. */
export const boot = (more = {}) =>
  load({
    name: 'boot',
    w: 14,
    h: 14,
    weight: 0.5,
    paint: poses.map((rows) => (b) => plot(b, rows, bootTones)),
    thrown(it, w) {
      const nail = it.land.things.find((one) => one.catches === it.name)
      if (!nail || nail.has) return
      nail.from = [it.x, it.y]
      nail.flown = 0
      entrust(w, it, nail)
    },
    ...more,
  })

const flight = 0.9
const nailed = {
  always: true,
  layer: 1,
  start(it) {
    it.has = null
    it.flown = 1
    it.from = [it.x, it.y]
  },
  seat(it) {
    const u = it.flown
    const [x, y] = it.from
    return [R(x + (it.x - x) * u), R(y + (it.y + 12 - y) * u - 46 * 4 * u * (1 - u))]
  },
  step(it, w, dt) {
    if (!it.has) return
    if (it.flown < 1) {
      it.flown = Math.min(1, it.flown + dt / flight)
      it.has.pose = it.flown < 1 && !w.reduced ? Math.floor(it.flown * 8) % 4 : 0
      if (it.flown === 1) {
        w.call('knock', it.x, it.y, it, 200)
        done(w, it)
      }
      return
    }
    // Next time it lies out there again.
    const h = w.hero
    if (!h || w.landOf(h.x, h.y - 8) === it.land) return
    const { has } = it
    release(w, has)
    has.placed = null
    w.begin(has)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    // Somebody small has taken to the place since.
    if (w.kept(it)) {
      b.disk(ink, x + 9, y + 9, 10, 5)
      b.disk('#9f514b', x + 9, y + 9, 9, 4)
      for (let n = 0; n < 8; n++) b.line(n % 2 ? '#ffcc87' : '#c57351', x + n * 2, y + 7 + (n % 3), x + 5 + n * 2, y + 11 - (n % 2)) // prettier-ignore
      b.d('#a5d8d8', x + 7, y + 3, 4, 3)
      b.d('#a5d8d8', x + 12, y + 4, 3, 2)
    }
    b.d(ink, x - 6, y - 2, 9, 5)
    b.d('#8a86a6', x - 5, y - 1, 7, 3)
    b.d('#fff3bb', x - 5, y - 1, 2, 1)
  },
}
/** The nail that catches the load with the name `catches`. */
export const nail = ({ catches, ...more }) => ({
  kind: nailed,
  catches,
  free: true,
  w: 8,
  h: 8,
  ...more,
})
