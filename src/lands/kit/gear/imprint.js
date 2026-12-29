import { ink, cream, peach } from '../../../art/brush.js'
import { sense } from '../sense.js'

// Her weight stays behind as a wet pair of footprints. It goes wherever the floor goes.
// Nothing solid is added. A second impression always takes the old one back.
export function imprint(w) {
  let print = null

  function place(h, floor = h.ground, x = h.x, y = h.y) {
    if (!floor || h.swimming) return 'locked'
    const take = print && print.floor === floor && Math.abs(print.x - x) < 12
    print = take ? null : {
      floor, x, y, dir: h.dir, side: sense(h), at: w.time,
      stamp: w.carried?.kind.stamp?.(w.carried,w),
      offset: { x: x - floor.x, y: y - floor.y },
    }
    w.call(take ? 'ink-drip' : 'ink-thud', x, y, h, 110)
    return 'operate'
  }

  function step(h) {
    if (!print) return
    const { floor, offset } = print
    if (floor.land && (floor.gone || !w.here(floor) || !w.awake.includes(floor))) print = null
    else {
      if (floor.land) {
        print.x = floor.x + offset.x
        print.y = floor.kind.floor?.(floor, print.x, w) ?? floor.y + offset.y
      }
      if (Math.hypot(h.x - print.x, h.y - print.y) > 400 || w.time - print.at > 16) print = null
    }
  }

  function paint(b) {
    if (!print) return
    const {d} = b
    print.stamp?.paint(b, w, print)
    const { x, y, dir, side, at } = print
    for (const i of [-1, 1]) {
      const u = x + dir * i * 5
      const v = y - side * (2 + i)
      d(ink, u - 4, v - 1, 9, 4)
      d('#5589db', u - 3, v, 7, 2)
      d(cream, u - 2, v, 3)
    }
    // As it dries the beads disappear, one at a time.
    for (let i = 0; i < 4 - Math.floor((w.time - at) / 4); i++)
      d(peach, x + 4 * i - 7, y - side * 8, 2, 2)
  }

  return {
    place, step, paint,
    weight: (floor) => print && print.floor === floor ? 1 : 0,
    clear: () => { print = null },
    get print() { return print },
  }
}
