import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { load } from '../../kit/parts/loads/load.js'

// Luz's boots in a row on a rack, and one that stands beside it. They are far too small for a hat, and anything
// is large enough to stand in a wall that wants to come back.
const R = Math.round
/** @type {[string, string, string][]} */
const leathers = [
  ['#5a3540', '#8a4d45', '#c98446'],
  ['#2f3f63', '#4b6591', '#8da0c0'],
  ['#3e5a4a', '#5f8a63', '#a9b86a'],
]

function boot(d, x, y, [dark, mid, light]) {
  d(ink, x, y, 8, 12)
  d(ink, x, y + 6, 14, 8)
  d(mid, x + 1, y + 1, 6, 11)
  d(mid, x + 1, y + 7, 12, 4)
  d(light, x + 1, y + 1, 6, 2)
  d(light, x + 2, y + 4, 1, 6)
  d(dark, x + 8, y + 9, 5, 2)
  d(dark, x + 1, y + 11, 12, 1)
  d('#e9c39a', x + 5, y + 4, 2, 1)
  d('#e9c39a', x + 5, y + 6, 2, 1)
}

/** The one she can take. What it is called is what Luz calls it. */
export const looseBoot = {
  ...load({
    name: 'boot',
    w: 14,
    h: 14,
    weight: 0.4,
    paint: ({ d }) => boot(d, 0, 0, leathers[0]),
  }),
  id: 'boot',
}

const rack = still(64, 34, ({ d }) => {
  for (const x of [1, 59]) {
    d(ink, x, 4, 4, 30)
    d('#8a4d45', x + 1, 5, 2, 28)
  }
  for (const y of [14, 31]) {
    d(ink, 0, y, 64, 3)
    d('#b0805a', 1, y, 62, 1)
  }
  boot(d, 6, 0, leathers[1])
  boot(d, 23, 0, leathers[1])
  boot(d, 42, 0, leathers[2])
  // Of this pair one stands on the floor.
  boot(d, 9, 17, leathers[0])
  boot(d, 40, 17, leathers[2])
  d('#d9b58a', 28, 29, 10, 1)
})
const row = {
  layer: -4,
  paint: (it, b) => rack(b.ctx, R(it.x), R(it.y)),
}
export const bootRack = { kind: row, w: 64, h: 34 }

// A window painted on paper, beside the wall that is not always there. Nobody sees out of it.
// Once a lantern has gone through where it hangs, there is light in it.
const near = 30
const pane = {
  always: true,
  layer: -3,
  step(it, w) {
    if (w.kept(it)) return
    const { lamp } = it
    if (!lamp) return void (it.lamp = it.land.things.find((one) => one.name === it.wants))
    if (!lamp.lit || Math.abs(lamp.y - it.y) > 60) return void (it.side = 0)
    const gap = lamp.x - it.x
    const side = Math.abs(gap) < near ? 0 : Math.sign(gap)
    if (Math.abs(gap) > 120) it.side = 0
    else if (side > 0) it.side = 1
    // It came from the cliff and has gone on into the hill.
    else if (side < 0 && it.side > 0) done(w, it, { y: it.y - 60 })
  },
  paint(it, { d }, w) {
    const [x, y] = [R(it.x) + 12, R(it.y) - 74]
    const lit = w.kept(it)
    const glass = lit ? ['#ffe0a0', '#ffcc87', '#ed965b'] : ['#3b4a73', '#4a5c86', '#2a3558']
    d(ink, x, y, 34, 34)
    d('#e9dfc4', x + 1, y + 1, 32, 32)
    d('#b8a888', x + 1, y + 31, 32, 2)
    d(ink, x + 4, y + 4, 26, 26)
    d(glass[0], x + 5, y + 5, 24, 24)
    d(glass[1], x + 5, y + 14, 24, 9)
    d(glass[2], x + 5, y + 23, 24, 6)
    d('#e9dfc4', x + 16, y + 4, 2, 26)
    d('#e9dfc4', x + 4, y + 16, 26, 2)
    // A hill with a lamp on it, painted one square too far to the right.
    d(lit ? '#8a4d45' : '#1c2446', x + 20, y + 22, 9, 7)
    d(lit ? cream : '#6d7aa0', x + 24, y + 20, 2, 2)
    d(peach, x + 1, y + 1, 32, 1)
    // The nail and its two strips of paste.
    d(ink, x + 16, y - 4, 2, 5)
  },
}
/** The square is the wall itself; `wants` is the lantern. */
export const paperWindow = (options) => ({ kind: pane, w: 16, h: 128, free: true, side: 0, ...options })
