import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { toward } from '../../kit/parts/machinery.js'
import { callOf, lengthOf } from '../../kit/tunes.js'
import { chalk, ink, light, silk, wood } from '../look/tones.js'
import { swing } from './toy.js'

// The lamp at the end of the road hangs from one arm of a beam and a weight of bricks from the other. A brick
// is out of the weight, so the lamp hangs its head and sleeps. In balance it burns, and listens: there is a
// paper cone at its post, for the one tune that asks for stars.
const R = Math.round
const tune = callOf('starlight')
const earshot = 280
const lasts = 20
// Along the beam, seen from the post: the lamp, and the weight out over the drop.
const [head, weight] = [-38, 64]
const high = 76
// A swallow is drawn so much above the place it sits on.
const claws = 3
/** How high a bird sits on the beam so far from the post: it goes up and down with it. */
export const beamOver = (u) => (w) => {
  const it = w.awake.find((one) => one.name === 'ear')
  return high - claws + (it ? R((dips(it) * u) / 50) : 0)
}
const well = (w) => w.found.has('home:edge-1')
/** How far down the lamp's end of the beam hangs. The other goes up by as much. */
const dips = (it) => 9 * (1 - it.even)

const kind = {
  layer: -5,
  reach: 14,
  start: (it, w) => Object.assign(it, { even: well(w) ? 1 : 0, at: -99, due: null }),
  step(it, w, dt) {
    const goal = well(w) ? 1 : 0
    if (goal && it.even === 0) w.noise('creak', it.x, it.y - high)
    it.even = toward(it.even, goal, dt / 1.4)
    if (it.due === null || w.time < it.due) return
    it.due = null
    it.land.state.asked = w.time + lasts
    w.noise('beam-chime', it.x, it.y - high)
    done(w, it, { x: it.x + 10, y: it.y - 44 })
  },
  hear(it, w, { name, x, y }) {
    if (name !== tune || !well(w) || Math.hypot(x - it.x, y - it.y) > earshot) return
    // It hears it to the end first.
    it.due = w.time + lengthOf(tune) + 0.4
  },
  prompt: (it, w) => (w.time - it.at > 3 ? (well(w) ? 'Listen' : 'Push') : null),
  wants: () => null,
  first: () => -6,
  use(it, w) {
    it.at = w.time
    if (well(w)) w.noise(tune, it.x, it.y - 44, { notes: 2, soft: true })
    else w.noise('creak', it.x, it.y - high)
    return 'operate'
  },
  light: (it) =>
    it.even === 1 ? { x: it.x + head, y: it.y - high + 26, radius: 110, hot: false } : null,
  paint(it, b, w, t) {
    const { d, line, disk, ctx } = b
    const [x, y] = [R(it.x), R(it.y)]
    const now = { w, age: w.time - it.at }
    const low = R(dips(it) + (it.even < 1 ? 3 * swing(now, 5, 1) : 0))
    const beam = (u) => y - high + R((-low * u) / 50)
    d(ink, x - 4, y - high - 6, 8, high + 6)
    d(wood[2], x - 3, y - high - 5, 6, high + 5)
    d(wood[0], x - 3, y - high - 5, 1, high + 5)
    d(ink, x - 8, y - 5, 16, 5)
    d(chalk[4], x - 7, y - 4, 14, 4)
    line(ink, x + head - 6, beam(head - 6), x + weight + 6, beam(weight + 6), 5)
    line(wood[1], x + head - 5, beam(head - 5), x + weight + 5, beam(weight + 5), 3)
    line(wood[0], x + head - 5, beam(head - 5) - 1, x + weight + 5, beam(weight + 5) - 1)
    disk(ink, x, beam(0), 4)
    disk(silk[1], x, beam(0), 2)
    brick(b, x + weight, y, beam(weight))
    cone(b, x, y - 44, it.even, it.due !== null && !w.reduced ? R(Math.sin(t * 6)) : 0)
    lantern(b, x + head, beam(head) + 3, it.even === 1)
    if (it.even === 1) emit(ctx, x + head, y - high + 26, 110, 0xffcc87, 0.9)
  },
}

function lantern({ d, line }, x, y, burns) {
  line(ink, x, y, x, y + 10, 2)
  d(ink, x - 7, y + 10, 14, 4)
  d(chalk[4], x - 6, y + 11, 12, 2)
  d(ink, x - 6, y + 14, 12, 16)
  d(burns ? silk[0] : chalk[4], x - 5, y + 14, 10, 15)
  d(burns ? light : chalk[3], x - 3, y + 17, 6, 9)
  d(ink, x - 1, y + 14, 2, 4)
  d(ink, x - 7, y + 29, 14, 3)
  d(chalk[3], x - 6, y + 29, 12, 1)
}

/** Bricks in an iron strap, on a chain. Its place never changes, only the chain is slack or not. */
function brick({ d }, x, y, from) {
  for (let v = from + 2; v < y - 40; v += 3) d(v % 2 ? chalk[3] : chalk[5], x - 1, v, 2, 2)
  d(ink, x - 11, y - 41, 22, 43)
  for (let row = 0; row < 5; row++)
    for (let n = -1; n < 3; n++) {
      const u = n * 10 + (row % 2) * 5 - 10
      const a = Math.max(-10, u)
      const e = Math.min(10, u + 9)
      if (e > a) d((n + row) % 3 ? '#b98a7c' : '#c9a08f', x + a, y - 40 + row * 8, e - a, 7)
    }
  d(ink, x - 11, y - 20, 22, 2)
}

/** `up` 0 to 1, limp until there is something to listen for. */
function cone({ d }, x, y, up, nod) {
  for (let n = 0; n < 13; n++) {
    const wide = 2 + R(n * 0.8)
    const v = y - R(n * 0.7 * (up * 2 - 1)) + (n > 6 ? nod : 0)
    d(ink, x + 3 + n, v - (wide >> 1) - 1, 1, wide + 2)
    d(n > 10 ? chalk[2] : chalk[0], x + 3 + n, v - (wide >> 1), 1, wide)
  }
}

/** `at` its post. The hole of the brick that is out lies four squares to its right. */
export const nightLamp = () => ({ kind, id: 'ear', era: 'now', w: 16, h: 80 })
