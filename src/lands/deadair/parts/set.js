import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { decor } from '../../kit/paint/decor.js'
import { channelOf, tune } from '../channels.js'
import { figure } from '../look/numerals.js'

const [wide, tall] = [46, 62]

// Iron, on a stand of its own, and an aerial bent by somebody who gave up.
const box = decor({
  w: wide,
  h: tall,
  layer: -3,
  paint({ d, line }) {
    for (const x of [8, 34]) {
      d(ink, x - 1, 46, 6, 16)
      d('#7d7497', x, 46, 4, 15)
      d('#a9a2c0', x, 46, 1, 15)
    }
    d(ink, 7, 54, 32, 4)
    d('#605878', 8, 55, 30, 2)
    line(ink, 22, 16, 10, 1, 3)
    line(ink, 23, 16, 37, 4, 3)
    line('#a9a2c0', 23, 16, 11, 2, 1)
    line('#a9a2c0', 24, 16, 38, 5, 1)
    d(ink, 1, 14, 44, 34)
    d('#605878', 2, 15, 42, 32)
    d('#a9a2c0', 2, 15, 42, 1)
    d('#7d7497', 3, 16, 40, 2)
    d('#3a3656', 2, 44, 42, 3)
    d('#242644', 5, 19, 28, 24)
    d(ink, 6, 20, 26, 22)
    // The knob, and slots for the sound.
    for (const y of [32, 35, 38]) d('#3a3656', 36, y, 6, 1)
    d(ink, 35, 20, 8, 8)
  },
}).paint

// Where the mark of the knob points, a click at a time.
const marks = [
  [1, 5],
  [1, 2],
  [3, 1],
  [5, 2],
  [5, 5],
]
const showing = 4

// Since the whole of it was turned on once, the knob has some play: with Up held it is pulled out for the colour of
// the land, and pushed in again for the snow.
const pulls = (it, w) => !!w.on(it.land, 'knock') && !!it.land.state.up

// A loop around the knob draws it back one notch. The spring turns forward
// when it runs out, long enough to be somewhere else as a staircase returns.
function turn(it, w, backwards = false) {
  const last = w.on(it.land, 'fifth') ? 5 : 4
  const back = it.land.state.knob - 1 || last
  if (!tune(it.land, w, backwards ? back : null)) return 'locked'
  w.noise('key-ratchet', it.x + 14, it.y - 38, { volume: 0.7 })
  return 'operate'
}

const kind = {
  touchedBy: { bobbin: (it, w) => turn(it, w, true), key: (it, w) => turn(it, w) },
  reach: 18,
  layer: -3,
  sign: { y: -4 },
  start(it) {
    it.near = 0
  },
  prompt: (it, w) => (pulls(it, w) ? (w.on(it.land, 'colour') ? 'Push' : 'Pull') : 'Turn'),
  use(it, w) {
    if (!pulls(it, w)) return turn(it, w)
    w.set(it.land, 'colour', !w.on(it.land, 'colour'), true)
    w.noise('switch', it.x + 14, it.y - 38)
    return 'operate'
  },
  step(it, w, dt) {
    const close = Math.abs(w.hero.x - it.x) < 70 && Math.abs(w.hero.y - it.y) < 60
    if (close || w.time - it.land.state.turned < showing) it.near = showing
    else it.near = Math.max(0, it.near - dt)
  },
  light: (it) => ({ x: it.x - 4, y: it.y - 31, radius: 46 }),
  paint(it, b, w, t) {
    box(it, b, w, t)
    const [x, y] = [Math.round(it.x) - wide / 2, Math.round(it.y) - tall]
    const channel = channelOf(it.land.state)
    b.d('#c57351', x + 36, y + 21, 6, 6)
    b.d('#ffcc87', x + 35 + marks[channel - 1][0], y + 20 + marks[channel - 1][1], 1, 1)
    if (w.on(it.land, 'colour')) {
      // Pulled out: one sees its neck, and its rim stands before the box.
      b.d(ink, x + 44, y + 22, 6, 6)
      b.d('#c57351', x + 43, y + 21, 6, 6)
      b.d('#ffcc87', x + 43, y + 21, 6, 1)
    } else if (w.on(it.land, 'knock')) b.d('#ffcc87', x + 38, y + 17, 2, 2)
    // The picture itself is too small to follow from outside: a light tone, and its number on it.
    b.d('#3f5f7d', x + 7, y + 21, 24, 20)
    for (let v = 0; v < 20; v += 4) b.d('#4d7292', x + 7, y + 21 + v, 24, 1)
    if (it.near) figure(b, channel, x + 14, y + 23, 3, '#fff3bb')
    emit(b.ctx, it.x - 4, it.y - 31, 46, '#8fb4d0', 0.5)
  },
}

/** A television with a knob: E turns the whole land one channel on. It stands on every one of them. */
export const set = (options = {}) => ({ kind, w: 40, h: 46, clears: 34, ...options })
