import { hands } from '../../kit/stance.js'
import { load } from '../../kit/parts/loads/load.js'
import { still } from '../../kit/paint/decor.js'
import { beaten } from '../look/gear.js'
import { drawWheel } from '../look/wheel.js'

// A wheel she can lift. On the ground it is as wide as a crate, but it is drawn as large as it is: two squares. Its
// middle is 16 px over its foot, so on her headphones it turns 50 px above her feet and, when she sits, 36.
const R = Math.round

export const radius = 16
/** Where the middle of a wheel is. */
export const middleOf = (it) => ({ x: it.x, y: it.y - radius })

const ribbon = still(16, 14, ({ d }) => {
  d('#17101c', 1, 0, 14, 8)
  d('#9f514b', 2, 1, 12, 6)
  d('#c57351', 2, 1, 12, 1)
  d('#fff3bb', 5, 2, 1, 4)
  d('#fff3bb', 10, 2, 1, 4)
  d('#fff3bb', 6, 3, 1, 2)
  d('#fff3bb', 9, 3, 1, 2)
  d('#fff3bb', 7, 4, 2, 1)
  d('#9f514b', 3, 8, 3, 5)
  d('#9f514b', 10, 8, 3, 5)
})

function live(it, b, w, t, x, y) {
  const { drive } = it
  let [u, v] = [x, y - radius]
  if (drive?.at && w.carried === it) {
    // It snaps into its place, wherever her head is just now.
    const { load: held } = hands(w.hero)
    ;[u, v] = [drive.at.x - held.x + it.x, drive.at.y - held.y + it.y]
  }
  const shiver = drive?.stuck && drive.tries && !w.reduced && w.time % 1 < 0.12 ? 1 : 0
  drawWheel(b, u + shiver, v, {
    r: radius,
    tone: it.tone,
    shape: it.shape,
    turned: R(it.turnedBy ?? 0),
    lean: drive?.way ?? 0,
    bare: !drive && !it.pin,
  })
  if (it.ribbon) ribbon(b.ctx, R(u), R(v) + 18)
  it.kind.ornament?.(it, b, w, t, R(u), R(v))
}

/**
 * The hooks of a wheel as a load. A wheel of another matter adds its own.
 * @param {any} options
 */
export const wheelLoad = ({ start = null, step = null, more = null, ...rest } = {}) => {
  /** @type {any} */
  const made = load({
    name: 'cog',
    w: 16,
    h: 16,
    paint: () => {},
    live,
    start(it, w) {
      it.atHome = true
      it.drive = it.pin = null
      it.turnedBy = 0
      it.beaten = beaten(w)
      start?.(it, w)
    },
    step(it, w, dt) {
      if (w.carried === it) it.atHome = false
      // Whatever train it belongs to renews this every few steps.
      if (it.drive && w.ticks > it.drive.until) it.drive = null
      const now = beaten(w)
      if (it.drive?.way) it.turnedBy += it.drive.way * (it.drive.gone ?? now - it.beaten)
      it.beaten = now
      step?.(it, w, dt)
    },
    ...rest,
  })
  // Its picture is larger than its box, which a wheel leaning on a wall may show.
  made.kind.sign = { x: 0, y: -20 }
  made.kind.ornament = more
  return made
}
// Ink takes the silhouette on her headphones too. Its spindle stays at
// the height of that pose. The print cannot be picked up or saved as a cog.
function stamp(it,w) {
  // A bare spindle takes the impression exactly where it would hang.
  const target = w.target(w.hero)?.it
  const hub = target?.kind.spindle?.(target) ?? middleOf(it)
  const dx = hub.x - w.hero.x
  const up = w.hero.y - hub.y
  return {
    what:'ink-cog', dx,
    up, x:it.x, y:it.y, turnedBy:it.turnedBy,
    paint(b,w,print) {
      const u = R(print.x+dx)
      const v = R(print.y-up)
      if (w.carried?.what==='cog' && Math.hypot(w.carried.x-u,w.carried.y-radius-v)<24) return
      b.d('#1b2144',u-2,v,5,up-3)
      b.d('#5589db',u,v,1,up-4)
      const way = this.drive?.until>=w.ticks ? this.drive.way : 0
      drawWheel(b,u,v,{r:radius, tone:'ink',turned:way*R(beaten(w)),lean:way})
    }
  }
}
const plain = wheelLoad()
plain.kind.stamp = stamp

/**
 * A middle wheel, 16 teeth.
 * - `hangs` the pin it hangs on at first and goes home to, by name
 * - `tone` 'brass', 'dark', 'polished' or 'wood'; `ribbon` a ribbon hangs from it
 * - `after` a signal: from then on it is at home on the floor below that pin
 * @param {any} options
 */
export const cog = ({ hangs = null, tone = 'brass', ...more }) => ({ ...plain, hangs, tone, ...more })
