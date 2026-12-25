import { once } from '../../kit/behind/marks.js'
import { behindOf } from '../../kit/behind/stage.js'

// The windows of the town behind the square. While she runs they go dark ahead of her, one after the other, and
// when she sits they come back. The last one that burns has somebody in it. And when the bell rings, everybody
// in every house sits down to supper, whichever way their floor points.
const R = Math.round
const size = 26
const [wide, tall] = [12, 18]
const lamp = '#ffcc87'

// Seen from the lower left corner of the pane: who sits at table, who stands and looks out.
const shapes = {
  empty: () => false,
  supper: (u, v) =>
    v < 4 ||
    Math.hypot(u - 3.5, v - 10) < 2 ||
    (v < 9 && Math.abs(u - 3) < 2.6) ||
    (v < 7 && u > 8 && u < 10),
  alone: (u, v) => Math.hypot(u - 6, v - 11.5) < 2.7 || (v < 9 && Math.abs(u - 6) < 4),
}

/** A pane that has turned with its house. */
function pane({ d }, c, s, lit, inside) {
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const [dx, dy] = [x - size / 2 + 0.5, y - size / 2 + 0.5]
      const u = Math.floor(dx * c + dy * s + wide / 2)
      const v = Math.floor(dx * s - dy * c + tall / 2)
      if (u < 0 || v < 0 || u >= wide || v >= tall) continue
      const bar = u === wide >> 1 || v === 11
      d(bar ? '#33264a' : inside(u, v) ? '#4b2b43' : v > 12 ? '#ffe29c' : lit, x, y)
    }
}

const pictures = new Map()
function picture({ c, s }, lit, name) {
  const key = c.toFixed(3) + s.toFixed(3) + lit + name
  if (!pictures.has(key))
    pictures.set(
      key,
      once(size, size, (b) => pane(b, c, s, lit, shapes[name])),
    )
  return pictures.get(key)()
}

const pause = 0.35
const suppers = 45

/**
 * For a layer with a `town`. `lit` is the tone of its light. With a `hint` the window in front of that place in the
 * world is the last to go dark.
 */
export function windows({ lit = lamp, ...rest }) {
  return {
    act: {
      name: 'windows',
      // They are all round her, so a bell is heard wherever she is.
      passes: true,
      start(it) {
        it.off = {}
        it.next = it.supper = 0
      },
      hear(it, name) {
        if (name === 'bell') it.supper = suppers
      },
      hold(it, w, dt) {
        it.supper = Math.max(0, it.supper - dt)
        it.off = {}
      },
      step(it, w, dt) {
        it.supper = Math.max(0, it.supper - dt)
        if (w.time < it.next || it.supper) return
        const { vx } = w.hero
        const running = Math.abs(vx) > 60
        if (!running && w.quiet < 0.5) return
        it.next = w.time + pause
        const { panes, period } = it.layer.art
        const { x } = behindOf(it, w, w.hero)
        const goal = it.hint ? behindOf(it, w, it.hint).x : null
        let [best, far] = [null, 260]
        for (let lap = Math.floor((x - 300) / period); lap * period < x + 300; lap++)
          for (const [n, one] of panes.entries()) {
            const key = n + ':' + lap
            if (!one.lit || !it.off[key] !== running) continue
            const at = one.x + lap * period
            if (running && goal !== null && Math.abs(at - goal) < 40) continue
            const ahead = (at - x) * (running ? Math.sign(vx) : 1)
            const away = running ? (ahead < -20 ? Infinity : ahead) : Math.abs(ahead)
            if (away < far) [best, far] = [key, away]
          }
        if (best) it.off[best] = running
      },
      paint(it, { ctx }, s) {
        const { panes, period } = it.layer.art
        const goal = it.hint && behindOf(it, s.w, it.hint)
        for (let lap = Math.floor(s.left / period); lap * period < s.right; lap++)
          for (const [n, one] of panes.entries()) {
            const x = R(one.x) + lap * period
            const y = R(one.y) + s.foot
            if (x < s.left - size || x > s.right + size || y < s.top - size || y > s.bottom + size)
              continue
            // One house after the other hears the bell.
            const eats =
              it.supper > 2 + ((n * 7) % 9) * 0.3 && it.supper < suppers - ((n * 5) % 11) * 0.25
            if (!eats && (!one.lit || it.off[n + ':' + lap])) continue
            const alone = !eats && goal && Math.abs(x - goal.x) < 40
            ctx.drawImage(
              picture(one, lit, eats ? 'supper' : alone ? 'alone' : 'empty'),
              x - size / 2,
              y - size / 2,
            )
            s.shine(x, y, 17, lamp, 0.3)
          }
      },
    },
    ...rest,
  }
}
