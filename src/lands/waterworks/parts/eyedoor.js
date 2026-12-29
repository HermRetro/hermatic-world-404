import { ink, cream } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { reveal } from '../../kit/parts/movers/machinery.js'
import { toward } from '../../kit/numbers.js'
import { doors, gives, linesOf } from '../doors.js'
import { rows } from '../waters.js'

// A round door of brass with two panes. In each stands a line, as high as the water on that side, and the
// door gives only when both are one line. It never closes on anybody.
const R = Math.round
const brass = { dark: '#3a2530', base: '#6d3945', mid: '#a85c50', light: '#ed965b', rim: '#ffcc87' }
const wet = ['#0e2c4a', '#2f7f97', '#a5f3ee']

function bounds(it) {
  const { w, h } = it
  return { left: it.x - w / 2, top: it.y - h, right: it.x + w / 2, bottom: it.y }
}

function free(it, w) {
  const { left, top, right, bottom } = bounds(it)
  const h = w.hero
  // The big one is on its way through.
  if (it.land.state.crossing) return false
  if (h.x + 10 > left && h.x - 10 < right && h.y > top && h.y - 36 < bottom) return false
  // The car of the lift that stands level with the hole is no hindrance: the flaps close under it.
  const level = (o) => it.lies && o.thing?.name === 'lift' && Math.abs(o.top - top) < 1
  return !w.boxes.some(
    (o) =>
      o.thing !== it &&
      !level(o) &&
      o.left < right &&
      o.right > left &&
      o.top < bottom &&
      o.bottom > top,
  )
}

// One pane: dark glass, and the water behind it up to its line.
function pane(b, x, y, wide, tall, part) {
  b.d(ink, x - 1, y - 1, wide + 2, tall + 2)
  b.d('#0a1a26', x, y, wide, tall)
  b.d('#16414a', x, y, 1, tall)
  if (part === null) return
  const v = y + Math.max(1, Math.min(tall - 2, R(tall * part)))
  b.d(wet[0], x, v, wide, y + tall - v)
  b.d(wet[1], x, v, wide, 3)
  b.d(wet[2], x, v, wide, 1)
}

function rivets(b, x, y, wide, tall) {
  for (const u of [2, wide - 3]) for (const v of [2, tall - 3]) b.d(brass.rim, x + u, y + v)
}

function leaf(it, b, w) {
  const { left, top } = bounds(it)
  const { d } = b
  const [wide, tall] = [it.w, it.h]
  const [x, y] = [R(left), R(top)]
  const open = w.reduced ? Number(!it.solid) : it.open
  // Both panes use the same scale all the way up to the highest possible
  // flood. At the Throat even the lowest mark is above the lintel.
  const {sides,sill} = doors[it.eye]
  const high = Math.min(...sides.flatMap(side=>rows[side] ?? side ?? sill))
  const parts = linesOf(it.eye, it.land.kept).map((row) =>
    row === null ? null : 0.1 + 0.8*(row-high)/(sill-high),
  )
  // The frame is let into the wall and stays; the leaf goes back into it.
  for (const [u, v, w1, h1] of [
    [x - 3, y - 2, wide + 6, 4],
    [x - 3, y + tall - 2, wide + 6, 4],
    [x - 3, y - 2, 4, tall + 4],
    [x + wide - 1, y - 2, 4, tall + 4],
  ]) {
    d(ink, u, v, w1, h1)
    d(brass.base, u + 1, v + 1, w1 - 2, h1 - 2)
  }
  d(brass.light, x - 2, y - 1, wide + 4, 1)
  if (it.lies) {
    const long = Math.max(3, R((wide / 2 - 1) * (1 - open)))
    for (const [n, u] of [x + 1, x + wide - 1 - long].entries()) {
      d(brass.mid, u, y + 1, long, 11)
      d(brass.light, u, y + 1, long, 2)
      d(brass.dark, u, y + 10, long, 2)
      if (long > 8) pane(b, u + 3, y + 4, long - 6, 5, parts[0] === null ? null : n ? null : 0.2)
    }
    rivets(b, x - 2, y - 1, wide + 4, 14)
    return
  }
  const long = Math.max(5, R((wide - 2) * (1 - open)))
  const [u, v] = [x + 1, y + 1]
  d(ink, u, v, long, tall - 2)
  d(brass.mid, u, v, long - 1, tall - 2)
  d(brass.light, u, v, 2, tall - 2)
  d(brass.dark, u + long - 3, v, 2, tall - 2)
  for (const at of [0.06, 0.5, 0.92]) {
    d(ink, u, v + R((tall - 4) * at), long, 3)
    d(brass.rim, u, v + R((tall - 4) * at), long, 1)
  }
  if (long > 20) {
    const half = R((long - 9) / 2)
    pane(b, u + 3, v + 7, half, tall - 16, parts[0])
    pane(b, u + 5 + half, v + 7, half, tall - 16, parts[1])
    // The two teeth meet at the surface. A dry pane rests on the bottom stop.
    for (const side of [0,1]) {
      const height=R((parts[side]??1)*(tall-16))
      d(cream, u+half+2+side*3,v+6+height,3,2)
    }
  }
}

// Shut it stands before the water on both sides, so that its panes alone say how high that is.
const place = (it) => (it.solid ? 6 : -1)

const kind = {
  returns: true,
  always: true,
  mark: (it) => (it.solid ? 'left' : null),
  start(it, w) {
    it.goal = gives(it.eye, it.land.kept)
    it.open = it.goal ? 1 : 0
    it.solid = !it.goal
    it.layer = place(it)
  },
  box: (it) => (it.solid ? bounds(it) : null),
  step(it, w, dt) {
    // While water runs nothing has been decided yet.
    const goal = it.land.state.moving ? it.goal : gives(it.eye, it.land.kept)
    if (goal !== it.goal) {
      it.goal = goal
      if (goal) reveal(w, it)
    }
    if (goal && it.solid) {
      it.solid = false
      w.call('creak', it.x, it.y - it.h / 2, it, 160)
    } else if (!goal && !it.solid && free(it, w)) {
      it.solid = true
      w.call('thud', it.x, it.y - it.h / 2, it, 160)
    }
    it.layer = place(it)
    it.open = toward(it.open, it.solid ? 0 : 1, dt / 0.5)
  },
  paint(it, b, w) {
    if (!it.solid) leaf(it, b, w)
  },
  over(it, b, w) {
    if (it.solid) leaf(it, b, w)
  },
}

/**
 * An eye door. `eye` is its name in doors.js, `wide` and `tall` its opening in squares. Its square is the
 * lowest left one of the opening. With `lies` it closes a hole in a floor.
 */
export const eyeDoor = ({ eye, wide = 2, tall = 4, ...more }) => ({
  kind,
  eye,
  id: eye,
  w: wide * size,
  h: tall * size,
  dx: ((wide - 1) * size) / 2,
  lies: false,
  free: true,
  ...more,
})
