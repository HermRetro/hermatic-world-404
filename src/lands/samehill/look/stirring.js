import { as, runsOf } from '../parts/herself.js'
import { bare } from './glow.js'

// What the very large things do when something is done to the very small one. Nothing here says so aloud.
const R = Math.round
const hill = (w) => w.lands.get('samehill')
const ease = (u) => u * u * (3 - 2 * u)
const clamp = (u) => Math.max(0, Math.min(1, u))

/** How far the two posts have gone down, in pixels. A fright pulls them in at once, and they take their time. */
export function cowering(w) {
  const { fright = -99 } = hill(w)?.state ?? {}
  const since = w.time - fright
  if (since > 14) return 0
  if (w.reduced) return since < 7 ? 130 : 0
  return 230 * (since < 0.9 ? ease(since / 0.9) : 1 - ease(clamp((since - 3) / 11)))
}

/** Lifted off the ground, the hill sees everything lie a little lower. */
export const lifted = (w) => R(9 * ease(hill(w)?.state.raised ?? 0))

/** How much of the fog is left, 1 to 0. */
export const foggy = (w) => 1 - (hill(w)?.state.clear ?? 0)

const coarse = 8
/** The rows of her from the crown of her head down to her lap. The hill hides the rest. */
const [crown, lap] = [14, 34]
const sitting = runsOf(as.sit({ slip: 0 }), lap)
const [dark, light] = [
  ['#66799f', '#5a6d94', '#506289', '#465880'],
  ['#7288a9', '#6a7fa3', '#62769a', '#5a6d94'],
]

/** The Other One: herself, as large as a hill, sitting behind it, for as long as the snail keeps her company. */
export const otherOne = () =>
  bare((b, s) => {
    const { w } = s
    const { other = 0 } = hill(w).state
    if (!other) return
    // It comes out of the fog tone by tone, and goes back into it.
    const tone = Math.min(3, Math.floor(other * 4))
    const way = w.hero.dir
    const x = R((s.left + s.right) / 2) + 4 * coarse * way
    const y = R(w.hero.y - s.dy) - 146 - R(6 * other)
    for (const [u, v, long, black] of sitting)
      b.d(
        (black ? dark : light)[tone],
        x + coarse * (way < 0 ? u : -u - long),
        y + (v - crown) * coarse,
        long * coarse,
        coarse,
      )
  })
