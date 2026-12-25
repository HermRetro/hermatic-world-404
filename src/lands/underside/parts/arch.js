import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'

// An arch that was built into a pillar and stands on the ceiling. As long as one stone of its jamb is missing its
// shutter is down, and behind the shutter is rock. Once the stone is back it rolls away from the ground, which is
// to say downwards.
const R = Math.round
const [joint, plum, rose, glaze, rim] = ['#24152f', '#41234b', '#5f3258', '#8f4d63', '#ffe2b0']
const slats = ['#7a3357', '#b34a5f', '#4a2445']
const [wide, tall] = [48, 48]
const [narrow, stone] = [8, 16]
const pause = 0.9
const takes = 1.5

const block = ({ d }, x, y, w, h) => {
  d(joint, x, y, w, h)
  d(rose, x, y, w - 1, h - 1)
  d(glaze, x, y, w - 1, 1)
  d(glaze, x, y, 1, h - 1)
  d(plum, x + 2, y + h - 3, w - 4, 1)
}
/** The two jambs and what lies across them, with a gap where the stone belongs. */
const frame = still(narrow + wide + stone, tall + 9, (b) => {
  for (let n = 0; n < 6; n++) block(b, 0, n * 8, narrow, 8)
  for (const y of [0, 32]) block(b, narrow + wide, y, stone, stone)
  // The lintel, and the box of the shutter in it.
  for (let x = 0; x < narrow + wide + stone; x += 18) block(b, x, tall, 18, 9)
  b.d(rim, 0, tall + 8, narrow + wide + stone, 1)
  b.d(ink, narrow, tall - 1, wide, 2)
})

const kind = {
  always: true,
  layer: 1,
  start(it, w) {
    it.open = w.kept(it) || w.found.has(it.waits) ? 1 : 0
    it.since = 0
    it.free = it.open > 0
  },
  box(it) {
    if (it.open >= 1) return null
    const top = R(it.top + tall * it.open)
    return { left: it.x - 8, right: it.x + 8, top, bottom: it.top + tall }
  },
  step(it, w, dt) {
    if (it.open >= 1 || !w.found.has(it.waits)) return
    it.since += dt
    if (it.since < pause) return
    it.free ||= w.plane.put(it.land, it.ground)
    if (!it.free) return
    if (!it.open) w.call('creak', it.x, it.top + 24, it, 320)
    const before = it.open
    it.open = Math.min(1, it.open + dt / takes)
    // One knock for every other slat that goes into the box.
    if (Math.floor(before * 6) !== Math.floor(it.open * 6))
      w.noise('rattle', it.x, it.top + tall, { volume: 0.5 })
    if (it.open < 1) return
    w.call('clank', it.x, it.top + tall, it, 260)
    done(w, it, { y: it.top + 24 })
  },
  paint(it, b) {
    const left = R(it.x) - wide / 2
    const from = R(tall * it.open)
    if (it.open < 1) {
      b.d(ink, left, it.top + from, wide, tall - from)
      for (let v = tall - 6; v > from - 6; v -= 6) {
        const y = Math.max(v, from)
        const high = v + 6 - y
        b.d(slats[0], left + 1, it.top + y, wide - 2, high)
        b.d(slats[1], left + 1, it.top + v + 4, wide - 2, 1)
        if (high > 4) b.d(slats[2], left + 1, it.top + v, wide - 2, 1)
      }
      // The rail by which one would pull it.
      b.d('#ffcc87', left + 1, it.top + from, wide - 2, 2)
    }
    frame(b.ctx, it.x + (stone - narrow) / 2, it.top + tall + 9)
  },
}

/**
 * Three squares wide and high under the ceiling, its upper left one at `col`, `row`. `waits` is the name in the
 * save that opens it, `ground` what `w.plane.put` then does to the rock.
 */
export const arch = ({ land, col, row, ...more }) => ({
  id: 'arch',
  kind,
  x: land.at[0] + (col + 1.5) * size,
  y: land.at[1] + (row + 3) * size + 9,
  top: land.at[1] + row * size,
  w: narrow + wide + 2 * stone,
  h: tall + 9,
  ...more,
})
