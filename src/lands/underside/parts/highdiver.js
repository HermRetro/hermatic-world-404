import { ink } from '../../../art/brush.js'
import { plot } from '../../kit/parts/loads/pictures.js'
import { upended } from '../../kit/paint/upended.js'
import { ring } from '../../kit/ring.js'
import { size } from '../../kit/tiles.js'
import { duckTones, floating } from './ducks.js'

// A duck with a hobby. It stands on the boards of the hatch, steps through them, goes right through the lake and
// flies out of it below: as far as it fell, less two. There it looks at the sand beside it for a moment. It has
// no use for sand. Then it falls back and flies up to its boards again.
const R = Math.round
const heavy = 900
const waits = 13
const stands = 1.6
const looks = 0.55
const homeward = 2.2

const wings = [
  ['.KK.....', 'KwwKK...', '.KWWwKK.', '..KWWWWK'],
  ['..KWWWWK', '.KWWwKK.', 'KwwKK...', '.KK.....'],
]

// Seconds after which it is where: over the lake, in it, on its way out below, and there for a moment.
function plan(it) {
  const { from, skins, far } = it
  const fall = Math.sqrt((2 * (skins[0] - from)) / heavy)
  const swim = (skins[1] - skins[0]) / (heavy * fall)
  const rise = Math.sqrt((2 * far) / heavy)
  return { fall, swim, rise, whole: fall + swim + 2 * rise + looks }
}

/** Where it is `u` seconds after it has let go, and whether it is head down. */
function flight(it, u) {
  const { from, skins, far, plan: p } = it
  if (u < p.fall) return { y: from + 0.5 * heavy * u * u, stage: 0 }
  u -= p.fall
  if (u < p.swim) return { y: skins[0] + (skins[1] - skins[0]) * (u / p.swim), stage: 1 }
  u -= p.swim
  const out = skins[1] + far
  if (u < p.rise) return { y: out - 0.5 * heavy * (p.rise - u) ** 2, stage: 2, down: true }
  u -= p.rise
  if (u < looks) return { y: out, stage: 3, down: true }
  u = Math.min(p.rise, u - looks)
  return { y: out - 0.5 * heavy * u * u, stage: 4, down: true }
}

const kind = {
  always: true,
  touchedBy: {
    flag(it, w) {
      // Give her time to stand beside the duck before it takes the plunge.
      it.clock = waits - 0.8
      w.call('quack', it.x, it.y - 7, it, 110)
      return 'talk'
    },
  },
  acceptsTool: (it) => it.stage < 0,
  layer: 6,
  start(it) {
    Object.assign(it, { clock: 0, stage: -1, plan: plan(it), turned: false })
    it.y = it.from
  },
  step(it, w, dt) {
    const near = Math.abs(w.hero.x - it.x) < 520 && Math.abs(w.hero.y - it.skins[0]) < 420
    // Without anybody to see it, it is not half the fun.
    if (it.stage < 0 && !near) return
    it.clock += dt
    const { whole } = it.plan
    if (it.clock < waits) return void Object.assign(it, { stage: -1, y: it.from, turned: false })
    const u = it.clock - waits
    if (u < whole) {
      const now = flight(it, u)
      if (now.stage !== it.stage) {
        if (now.stage === 1 || now.stage === 2) splash(it, w, now.stage - 1)
        if (now.stage === 3) {
          w.call('quack', it.x, now.y, it, 200)
          ring(w, it.land, it.x, now.y - 6, { from: 4, to: 18, lasts: 0.7 })
        }
      }
      return void Object.assign(it, { stage: now.stage, y: now.y, turned: !!now.down })
    }
    if (it.stage === 4) splash(it, w, 1)
    // Through the lake once more, and with its wings up to the boards.
    const back = (u - whole) / homeward
    if (back >= 1) return void Object.assign(it, { clock: 0, stage: -1, y: it.from, turned: false })
    const y = it.skins[1] + (it.from - it.skins[1]) * back
    if (it.y > it.skins[0] && y <= it.skins[0]) splash(it, w, 0)
    Object.assign(it, { stage: 5, y, turned: false })
  },
  paint(it, b, w, t) {
    const { x, stage, clock } = it
    // Leaning over a little before it steps off.
    const peeks = stage < 0 && clock > waits - stands
    const y = R(it.y) + (it.turned ? 9 : 0)
    const draw = () => {
      plot(b, floating, duckTones, R(x) - 7 + (peeks ? 2 : 0), y - 9, false)
      if (stage < 0) for (const u of [-1, 2]) b.d('#e0706a', R(x) + u, y - 1, 1, 1)
      if (stage === 5)
        plot(b, wings[w.reduced ? 0 : Math.floor(t * 7) % 2], duckTones, R(x) - 8, y - 9, false)
      if (stage === 3) b.d(ink, R(x) + 4, y - 7, 1, 2)
    }
    if (it.turned) upended({ y, h: 9 }, b, draw)
    else draw()
  },
}

function splash(it, w, skin) {
  const y = it.skins[skin]
  const s = skin ? 1 : -1
  w.noise('splash', it.x, y, { volume: 0.5 })
  if (!w.reduced)
    w.puff({ x: it.x, y, vy: 90 * s, spread: 50, wide: 7, count: 9, gravity: -260 * s, life: 0.6 })
}

/** `rows` are the boards it stands on, the first row of the lake and the first below it; `far` in squares. */
export const highdiver = ({ land, col, rows, far, ...more }) => ({
  id: 'highdiver',
  kind,
  x: land.at[0] + col * size,
  y: land.at[1] + rows[0] * size,
  from: land.at[1] + rows[0] * size,
  skins: rows.slice(1).map((row) => land.at[1] + row * size),
  far: far * size,
  w: 14,
  h: 9,
  ...more,
})
