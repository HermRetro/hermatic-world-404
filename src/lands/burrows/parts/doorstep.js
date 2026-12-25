import { ink } from '../../../art/brush.js'
import { rabbitHead } from './rabbithead.js'

const R = Math.round
// From the knock to the door that opens, and how long somebody looks out of it.
const [waits, stays] = [0.7, 2.6]
const ease = (u) => u * u * (3 - 2 * u)

const doors = (it) => it.land.things.filter((one) => one.kind === kind).toSorted((a, b) => a.n - b.n)

function call(it, w) {
  const all = doors(it)
  it.tries++
  // Whoever insists gets to see that somebody is in here as well.
  const wrong = it.tries % 4 ? all[(it.n + 1) % all.length] : it
  wrong.opens = w.time + waits
  wrong.to = w.hero.x
}

const kind = {
  layer: -3,
  reach: 11,
  start(it) {
    it.opens = -99
    it.rung = -99
    it.on = false
    it.tries = 0
  },
  prompt: (it, w) => (w.time > it.opens + stays ? 'Knock' : null),
  use(it, w) {
    w.noise('knock', it.x, it.y - it.half)
    call(it, w)
    return 'operate'
  },
  step(it, w) {
    const since = w.time - it.opens
    if (since >= 0 && since <= stays && !it.open) {
      it.open = true
      w.noise('creak', it.x, it.y - it.half, { soft: true })
    } else if (since > stays && it.open) {
      it.open = false
      w.noise('shut', it.x, it.y - it.half, { soft: true })
    }
    if (!it.bell) return
    const h = w.hero
    const on = !!h.ground && Math.abs(h.x - it.x) < it.half && Math.abs(h.y - it.y) < 6
    if (on && !it.on && w.time - it.rung > 4) {
      it.rung = w.time
      w.noise('chime', it.x, it.y)
      call(it, w)
    }
    it.on = on
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y) - it.half - 2]
    if (it.bell) {
      const swing = w.time - it.rung < 1 && !w.reduced ? R(2 * Math.sin((w.time - it.rung) * 22)) : 0
      const u = x + it.half + 6
      b.d(ink, u - 1, y - it.half + 2, 2, 5)
      b.d(ink, u - 3 + swing, y - it.half + 6, 7, 6)
      b.d('#ffcf6d', u - 2 + swing, y - it.half + 7, 5, 4)
      b.d('#a65d4a', u + swing, y - it.half + 12, 1, 2)
    }
    const since = w.time - it.opens
    if (since < 0 || since > stays) return
    const wide = Math.min(1, since / 0.18, (stays - since) / 0.14)
    const r = it.half - 1
    b.disk(ink, x, y, r, r)
    b.disk('#35203a', x + 1, y + 1, r - 2, r - 2)
    // It looks the wrong way first.
    const way = Math.sign(it.to - it.x) || 1
    const seen = w.reduced ? 13 : R(13 * ease(Math.max(0, Math.min(1, (since - 0.25) / 0.2, (stays - 0.3 - since) / 0.2)))) // prettier-ignore
    rabbitHead(b, x, y + r - 1, { dir: since < 1.3 ? -way : way, wide: since > 1.4, shown: seen })
    // The door itself, swung inwards against the left side of its frame.
    const leaf = Math.max(2, R(r * (1 - 0.75 * wide)))
    b.disk(ink, x - r + leaf, y, leaf, r - 1)
    b.disk('#6d3945', x - r + leaf, y, leaf - 1, r - 2)
  },
}

/**
 * What answers behind a round door, number `n` of the row and `half` as wide as the door it is laid over: somebody
 * opens, but it is the next door that does. With `bell` there is one at the mat, and stepping on it is enough.
 */
export const doorstep = ({ n, half = 13, bell = false, ...more }) => ({
  kind,
  n,
  half,
  bell,
  w: 2 * half,
  h: 2 * half + 4,
  ...more,
})
