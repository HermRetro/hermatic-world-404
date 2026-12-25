import { ink, plum, violet, rose, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import * as art from '../rides/art.js'
import { brass, iron, wood } from '../rides/art.js'
import { attend, entry, send } from './car.js'
import { boardsOf, lay, standOn } from './deck.js'
import { card } from './choose.js'
import { coach, signalArm } from './coach.js'
import { opened } from './stops.js'
import { prompts } from '../../../words.js'

const R = Math.round
// Where the furniture stands, in pixels from the middle.
const half = 96
const clock = -74
const bench = 70
const signal = 90
const rise = 0.7
const coming = 0.9

const locked = (it, w) => !w.meets(it) || !opened(w, entry(it, w))

const kind = {
  net: 'coach',
  mark: () => 'stop',
  layer: -2,
  shaded: true,
  reach: 14,
  box: boardsOf,
  start(it, w) {
    Object.assign(it, { car: null, known: false, raised: 0, due: null, jolt: 0 })
    lay(it, w, -half, half)
  },
  prompt(it, w) {
    if (it.car || it.due !== null) return null
    return locked(it, w) ? prompts.stuck : prompts.raiseSignal
  },
  wants: (it, w) => kind.prompt(it, w),
  use(it, w) {
    if (locked(it, w)) {
      it.jolt = 0.3
      w.noise('knock', it.x + it.side * signal, it.y - 40)
      return 'locked'
    }
    it.due = coming
    w.noise('lever', it.x + it.side * signal, it.y - 40)
    return 'operate'
  },
  step(it, w, dt) {
    attend(it, w)
    it.jolt = Math.max(0, it.jolt - dt)
    // The arm stays up until the coach has gone again.
    const up = it.due !== null || it.car?.mode === 'comes' || (it.car && !it.car.trip)
    it.raised = Math.max(0, Math.min(1, it.raised + ((up ? 1 : -1) * dt) / rise))
    if (it.due === null) return
    it.due -= dt
    if (it.due > 0) return
    it.due = null
    send(coach, it, w)
  },
  light: (it) => ({ x: it.x + it.side * clock, y: it.y - 58, radius: 60 }),
  paint(it, b, w) {
    const { side } = it
    const [x, y] = [R(it.x), R(it.y)]
    const at = (dx) => x + side * dx
    signalArm(b, at(signal), y, -side, it.jolt > 0 && !w.reduced ? 0.12 : it.raised)
    timepiece(b, at(clock), y)
    seat(b, at(bench), y)
    // The name of the place hangs from the clock's own post: a picture of it.
    const board = at(clock) + (side > 0 ? 8 : -36)
    b.d(ink, board - 2, y - 46, 32, 3)
    b.d(peach, board - 1, y - 45, 30, 1)
    for (const u of [2, 25]) b.d(ink, board + u, y - 44, 1, 4)
    b.d(ink, board, y - 41, 28, 20)
    b.d(cream, board + 1, y - 40, 26, 18)
    card(b, entry(it, w), board + 2, y - 39)
  },
  // Two boards deep, with a white edge.
  near(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    standOn(b, it)
    art.boards(b, x - half, y + 1, 2 * half, 5)
    art.boards(b, x - half + 3, y + 7, 2 * half - 6, 5, {
      ...wood,
      face: wood.dark,
      light: wood.face,
      dark: wood.deep,
    })
    b.d(cream, x - half, y + 1, 2 * half, 2)
    for (let u = -half + 11; u < half; u += 22) b.d('#c9b9a8', x + u, y + 1, 1, 2)
    for (const s of [-1, 1]) {
      b.d(ink, x + s * (half - 14) - 4, y + 12, 8, 6)
      b.d(wood.dark, x + s * (half - 14) - 3, y + 12, 6, 5)
    }
  },
}

// A station clock that has everything but hands.
function timepiece(b, x, y) {
  b.d(ink, x - 3, y - 52, 7, 52)
  b.d(plum, x - 2, y - 52, 5, 52)
  b.d(violet, x - 2, y - 52, 1, 52)
  b.d(ink, x - 6, y - 6, 13, 6)
  b.d(violet, x - 5, y - 5, 11, 1)
  b.disk(ink, x, y - 62, 12)
  b.disk(brass.dark, x, y - 62, 11)
  b.disk('#f4e3c4', x, y - 62, 9)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const long = i % 3 ? 1 : 2
    b.d(ink, x + R(Math.sin(a) * 7) - (long >> 1), y - 62 - R(Math.cos(a) * 7) - (long >> 1), long, long)
  }
  b.d(rose, x, y - 62, 1, 1)
  b.d(peach, x - 7, y - 73, 14, 1)
  emit(b.ctx, x, y - 62, 44, undefined, 0.6)
}

function seat(b, x, y) {
  for (const s of [-1, 1]) {
    b.d(ink, x + s * 15 - 2, y - 24, 4, 24)
    b.d(iron.face, x + s * 15 - 1, y - 23, 2, 23)
  }
  for (const [v, h] of [
    [-24, 4],
    [-18, 4],
    [-10, 4],
  ]) {
    b.d(ink, x - 19, y + v - 1, 38, h + 2)
    b.d(wood.face, x - 18, y + v, 36, h)
    b.d(v === -10 ? peach : wood.light, x - 18, y + v, 36, 1)
  }
}

/**
 * A platform of the slip coach. She raises the signal, and the coach comes along its star rails and waits
 * until she gets in. It is twelve squares wide, and the thing stands in its middle.
 *
 * - `stop` its name in the list of stops (net `coach`), where its lines are as well
 * - `side` 1 or -1, on which end the signal stands
 * - `when` signals of its land it needs before the arm moves at all
 * - `sets` a signal of its own land that is on for good once she has come here by coach
 */
export const platform = ({ stop, side = 1, ...more }) => ({
  kind,
  stop,
  side,
  w: 40,
  h: 40,
  ...more,
})
