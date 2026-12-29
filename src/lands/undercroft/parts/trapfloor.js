import { size } from '../../kit/tiles.js'
import { brass, ink, wood } from '../furniture/piece.js'

const R = Math.round
const thick = 6
const wide = 3 * size
// So long it bears her, so long it takes to swing, and so long it stays open.
const bears = 0.42
const swing = 0.16
const hangs = 3.4

const under = (it, w) => {
  const h = w.hero
  return Math.abs(h.x - it.x) < wide / 2 + 6 && h.y > it.y + 1 && h.y - 36 < it.y + wide / 2
}

const kind = {
  returns: true,
  toolPoint:it=>({x:it.x,y:it.y-2}),
  acceptsTool:it=>it.state==='shut',
  touchedBy: {
    bobbin(it,w) {
      if(!it.holds) it.on=bears+0.1
      w.call(it.holds?'knock':'creak',it.x,it.y,it,100)
      return 'operate'
    },
  },
  layer: 0,
  start(it) {
    it.state = 'shut'
    it.age = 9
    it.on = 0
  },
  // She comes up through it by the rope or with a jump, and then it is a floor.
  box: (it) =>
    it.state === 'shut' && !it.holds
      ? { left: it.x - wide / 2, top: it.y, right: it.x + wide / 2, bottom: it.y + thick, ledge: true }
      : null,
  step(it, w, dt) {
    if (it.holds) return
    it.age += dt
    if (it.state === 'shut') {
      const before = it.on
      it.on = w.load(it) ? it.on + dt : Math.max(0, it.on - dt)
      if (!before && it.on) w.call('creak', it.x, it.y, it, 100)
      if (it.on < bears) return
      it.state = 'open'
      it.age = it.on = 0
      w.call('wood', it.x, it.y, it, 160)
      w.puff({
        x: it.x,
        y: it.y + 8,
        wide: 20,
        count: 5,
        vy: 20,
        life: 0.6,
        colors: ['#857a9f', '#5d5680'],
      })
      return
    }
    if (it.age < hangs || under(it, w)) return
    it.state = 'shut'
    it.age = 0
    w.noise('thud', it.x, it.y)
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const part = Math.min(1, it.age / swing)
    // 0 is shut, 1 hangs straight down.
    const open = it.holds ? 0 : it.state === 'open' ? (w.reduced ? 1 : part) : w.reduced ? 0 : 1 - part
    const long = wide / 2 - 1
    for (const side of [-1, 1]) {
      const hinge = x + (side * wide) / 2
      const turn = (open * Math.PI) / 2
      const tip = [hinge - side * long * Math.cos(turn), y + 3 + long * Math.sin(turn)]
      if (open < 0.05) leaf(d, side < 0 ? hinge : hinge - long, y + (it.on > 0.1 ? 1 : 0), long)
      else {
        b.line(ink, hinge, y + 3, tip[0], tip[1], 8)
        b.line(wood[2], hinge, y + 3, tip[0], tip[1], 6)
        b.line(wood[3], hinge - side, y + 3, tip[0] - side, tip[1], 2)
      }
      plate(d, side < 0 ? hinge : hinge - 9, y, it.holds)
    }
    if (it.holds) web(b, x - wide / 2 + 9, y)
  },
}

// A cupboard door on its back: a pale edge, a panel, and a knob where the two meet.
function leaf(d, x, y, long) {
  d(ink, x, y - 1, long, thick + 2)
  d(wood[2], x, y, long, thick)
  d('#ffd9a8', x, y, long)
  d(wood[1], x, y + thick - 1, long)
}

// Its hinge has holes for two screws. In most of them there is only one.
function plate(d, x, y, both) {
  d(ink, x - 1, y - 1, 11, 11)
  d(brass[2], x, y, 9, 9)
  d(brass[4], x, y, 9)
  d(brass[1], x, y + 8, 9)
  for (const [n, u] of [1, 5].entries()) {
    const there = both || !n
    d(ink, x + u, y + 3, 3, 3)
    if (there) d('#fff0c9', x + u, y + 3, 2, 2)
  }
}

// Nobody has fallen through here, so there was time for this.
function web({ line, d }, x, y) {
  const c = '#8d82a6'
  for (const [u, v] of [[0, -15], [8, -13], [14, -8], [16, -1]]) line(c, x - 9, y - 1, x - 9 + u, y - 1 + v, 1) // prettier-ignore
  for (const r of [6, 11])
    for (const [u, v] of [[0.3, -0.92], [0.62, -0.74], [0.86, -0.42]]) d(c, R(x - 9 + u * r), R(y - 1 + v * r), 2, 1) // prettier-ignore
}

/**
 * A floor of the great cupboard: two doors that lie on their backs. They bear whoever climbs or runs over them,
 * and let go of whoever stands. `holds: true` is one that does not: it only looks almost the same, for the solid
 * wood under it. Its square is the one over the middle of the floor.
 */
export const trapFloor = (options = {}) => ({
  kind,
  w: wide,
  h: 8,
  free: true,
  swings: !options.holds,
  ...options,
})
