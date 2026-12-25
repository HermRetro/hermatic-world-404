import { swing } from '../../../kit/parts/movers/swing.js'
import { flown } from '../flags/grammar.js'

// SHE HOLD. As long as it is said, a rope is made fast under the gantry, and whoever goes through its boards there
// does not fall: she hangs in it, and it swings.
const made = swing({ long: 5 })

function said(it) {
  const { read, obeyed } = flown(it.land, it.mast) ?? {}
  return (
    obeyed !== undefined && read?.thing === 'she' && !read.except && read.act === 'hold' && !read.turned
  )
}

const tetherKind = {
  ...made.kind,
  prompt: () => null,
  use: () => null,
  start(it, w) {
    made.kind.start(it, w)
    // It hangs from the boards themselves.
    it.rise = 0
    it.on = false
  },
  touch(it, w, h) {
    if (it.on) made.kind.touch(it, w, h)
  },
  step(it, w, dt) {
    const on = said(it)
    // Nobody lets go of a rope with somebody in it.
    if (it.on && !on && it.rider) return made.kind.step(it, w, dt)
    if (on !== it.on) w.noise('ropes', it.x, it.y)
    it.on = on
    if (on) made.kind.step(it, w, dt)
  },
  paint(it, b, w, t) {
    if (it.on) made.kind.paint(it, b, w, t)
  },
}

/** The rope for HOLD at a mast; its square is the one under the boards. */
export const tether = ({ mast, ...more }) => ({
  ...made,
  kind: tetherKind,
  mast,
  hang: false,
  free: true,
  ...more,
})
