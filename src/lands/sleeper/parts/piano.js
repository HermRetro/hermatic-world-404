import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { prompts } from '../../words.js'

// An upright piano on the gallery of the Dining Car. One of its keys has gone. With the key back in its place it
// has somebody to play with: whatever she plays, it says after her, one bar later.
const R = Math.round
const notes = 6
const bar = 2

const body = still(76, 50, ({ d }, w, h) => {
  d(ink, 1, 2, w - 2, h - 2)
  d('#5c344a', 2, 3, w - 4, h - 4)
  d(ink, 0, 0, w, 4)
  d('#c57351', 1, 1, w - 2, 1)
  d('#7c4650', 1, 2, w - 2, 1)
  // The panel over the keys, with fretwork before red silk.
  d(ink, 6, 7, w - 12, 13)
  d('#7a4260', 7, 8, w - 14, 11)
  for (let x = 9; x < w - 9; x += 6) d('#a85c50', x, 8, 2, 11)
  // Its feet, and the panel below.
  d('#41234b', 6, 32, w - 12, h - 36)
  d('#a85c50', 6, 32, w - 12, 1)
  for (const x of [3, w - 9]) d('#7c4650', x, 28, 6, h - 30)
  // Candles on both sides.
  for (const x of [4, w - 7]) {
    d('#ffcc87', x, 11, 3, 1)
    d(cream, x, 7, 3, 4)
  }
})

const whole = (w) => w.found.has('home:sleeper-2')
const keyAt = (it, x) => Math.max(0, Math.min(notes - 1, Math.floor(((x - it.x + 33) / 66) * notes)))

function sound(it, w, note, soft) {
  it.down[note] = w.time + 0.3
  w.play(it, note, { name: 'piano', sound: 'pluck', over: soft ? 0 : 34, aside: -27 + note * 11 })
}

const kind = {
  layer: -1,
  reach: 6,
  touchedBy: {fork:true, key:true},
  start: (it) => Object.assign(it, { after: [], down: Array(notes).fill(0) }),
  prompt: () => prompts.press,
  use(it, w, h) {
    const note = keyAt(it, h.x)
    // The one that has gone says nothing but wood.
    if (!whole(w) && note === 2) {
      it.down[note] = w.time + 0.3
      w.noise('knock', it.x, it.y - 24, { soft: true })
      return 'operate'
    }
    sound(it, w, note)
    if (whole(w)) it.after.push({ note, at: w.time + bar })
    return 'operate'
  },
  step(it, w) {
    while (it.after.length && it.after[0].at <= w.time) sound(it, w, it.after.shift().note, true)
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    body(b.ctx, x, y)
    const top = y - 28
    d(ink, x - 37, top - 1, 74, 9)
    for (let n = 0; n < 22; n++) {
      const u = x - 33 + n * 3
      const down = w.time < it.down[Math.floor((n * notes) / 22)] ? 1 : 0
      if (!whole(w) && (n === 9 || n === 10)) d('#21162a', u, top, 3, 6)
      else d(down ? peach : cream, u, top + down, 2, 6)
      if (n % 7 !== 2 && n % 7 !== 6) d(ink, u + 2, top, 1, 3)
    }
    d('#a85c50', x - 36, top + 7, 72, 1)
  },
}

/** Its square is the one over its floor; which key she presses depends on where she stands. */
export const piano = (more = {}) => ({
  kind,
  id: 'piano',
  era: 'now',
  w: 76,
  h: 50,
  free: true,
  ...more,
})
