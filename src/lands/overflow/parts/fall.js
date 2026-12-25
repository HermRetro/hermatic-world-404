import { ride } from '../../kit/parts/rides/ride.js'

// The hole in the floor of the burrows. Rock lies between the two lands, and there she falls slowly, as
// one does when it goes on for longer than expected. Below she is let go with the speed the shelves of
// the Fall were reckoned with.
const letGo = 120
// The dug way reaches so far into the open, or its end would be drawn as a floor across the hole.
const over = 16
const calm = 2.6
const drift = 90

function plunge(it, w, h) {
  const [from, to] = it.ends
  const [left, right] = [from.x - it.w / 2 + 9, from.x + it.w / 2 - 9]
  const rewound = h.rewound
  w.noise('wind', h.x, h.y)
  h.ground = h.hold = null
  h.low = false
  h.sit = 0
  h.ride = {
    land: it.land.id,
    stance: 'stand',
    safe: true,
    step(own, input, dt) {
      // Wound back or put elsewhere, she is on her own feet again.
      if (own.rewound !== rewound) return void (own.ride = null)
      const side = Number(!!input.right) - Number(!!input.left)
      if (side) own.dir = side
      own.vx = side * drift
      own.vy += (letGo - own.vy) * Math.min(1, calm * dt)
      own.x = Math.max(left, Math.min(right, own.x + own.vx * dt))
      own.y += own.vy * dt
      own.lastFloor = own.y - 12
      own.trail.length = 0
      if (own.y < to.y + 36 - over) return
      own.ride = null
      own.vy = letGo
    },
  }
}

const way = ride({
  w: 96,
  h: 16,
  rooted: true,
  oneway: true,
  bare: true,
  word: () => null,
  bore: { w: 96, h: 24, open: true },
  step(it, w) {
    const h = w.hero
    const [{ x, y }] = it.ends
    if (h.ride || h.hold || !(h.vy > 0) || Math.abs(h.x - x) > it.w / 2) return
    if (h.y > y - 24 && h.y < y + 24) plunge(it, w, h)
  },
})

/** The way through the rock. Whoever comes falling into its upper end is taken; it takes nobody up. */
export const fall = ({ to, ...more }) => way({ ...more, to: { x: to.x, y: to.y + over } })
