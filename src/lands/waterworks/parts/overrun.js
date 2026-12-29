import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { conduit } from './conduit.js'
import { levelOf, named } from './house.js'

// Too much is right for once. When the pool stands at its brim it runs over at the shallow end, and the gutter
// takes it down through the rock into the mouth of the laundry chute.
const R = Math.round
const brim = (it) => levelOf(it.land, 'b') <= it.lip

const gully = {
  always: true,
  layer: -1,
  start(it) {
    // Loaded with a pool that is too full, it has been running for a long time.
    const full = it.land.kept.b > 1
    it.since = full ? -99 : null
    it.lip = it.y + 8
    it.soaked = Number(full)
  },
  step(it, w, dt) {
    const over = brim(it)
    if (over && it.since === null) {
      it.since = w.time
      w.call('splash', it.x, it.y - 6, it, 120)
    } else if (!over) it.since = null
    it.soaked += (Number(over) - it.soaked) * Math.min(1, dt * (over ? 4 : 0.03))
    if (over) w.hold('water', { id: it.id, gain: 0.6, x: it.x, y: it.y, range: 300 })
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y - it.h)]
    // A grating let into the rim, its lip bright and wet even in a dry year.
    d(ink, x - 18, y - 1, 36, 9)
    d('#0a1a26', x - 17, y, 34, 7)
    for (let u = -15; u < 16; u += 5) d('#7fb5ab', x + u, y, 2, 6)
    d('#cfeadb', x - 17, y, 34, 1)
    d('#5fb7c6', x + 14, y + 1, 4, 5)
    d('#a5f3ee', x + 15, y + 1, 2, 3)
    // Below it a slot goes through the rim, just as high as the pool can stand.
    const v = R(it.y)
    d(ink, x + 6, v, 26, 9)
    d('#0a1a26', x + 7, v + 1, 24, 7)
    d(it.soaked > 0.1 ? '#a5f3ee' : '#4f9c92', x + 7, v + 7, 24, 1)
    d('#cfeadb', x + 24, v + 8, 8, 1)
    if (!w.on(it.land,'chute')) {
      d('#c4848c', x-12,y,9,6)
      for(const u of [-10,-6]) d('#cfeadb',x+u,y,2,6)
    }
    if (it.since === null) return
    const run = w.reduced ? 0 : w.time * 90
    d('#2f7f97', x + 7, v + 3, 26, 5)
    d('#5fb7c6', x + 7, v + 3, 26, 2)
    for (let n = 0; n < 3; n++) d('#d8f4ff', x + 27 - ((run + n * 9) % 22), v + 3, 5, 1)
  },
}

/** The grating in the rim, and the pipe that begins under it. `path` as for a conduit. */
export const gutter = ({ path, ...more }) => [
  // The overflow opens the chute. Tugging the loose washing never does.
  { kind: gully, id: 'gutter', sets:'chute', w: 36, h: 16, free: true, ...more },
  conduit({
    moves: 'gutter',
    path,
    collars: 1,
    begins: (_w, it) => named(it.land, 'gutter').since,
  }),
]

// A sleeve and a sock hang out of the chute. They stretch, and spring back.
const stuffed = {
  touchedBy:{ bobbin:true },
  always: true,
  layer: 1,
  reach: 20,
  first: () => 30,
  start(it, w) {
    it.pull = it.pullV = it.squeeze = 0
    it.gone = false
    it.free = w.on(it.land, 'chute') || w.on(it.land, 'peg') ? 9 : 0
  },
  prompt: (it) => (it.free ? null : 'Pull'),
  use(it, w) {
    // A pull draws one last drop from the supply. The same striped sleeve
    // is still caught in the grate at the high-water line upstairs.
    it.squeeze = w.time + 1.5
    it.pullV = 210
    w.noise('cloth', it.x, it.y - 14)
    return 'operate'
  },
  step(it, w, dt) {
    if (it.free) {
      it.free += dt
      return
    }
    it.pullV += (-it.pull * 190 - it.pullV * 7) * dt
    const before = it.pull
    it.pull += it.pullV * dt
    if (before > 9 && it.pull <= 9 && it.pullV < 0) w.noise('sproing', it.x, it.y - 12, { soft: true })
    if (w.on(it.land, 'peg') || w.on(it.land, 'chute')) it.free = 0.01
    const pipe = named(it.land, 'pipe-gutter')
    if (!pipe.flow || pipe.flow.at < pipe.whole) return
    // First it swells, then everything goes down with one long slurp.
    it.swells = (it.swells ?? 0) + dt
    if (it.swells < dt * 1.5) {
      w.call('gurgle', it.x, it.y, it, 160)
      // Whoever has followed the water sees what it does here.
      if (w.gaze) w.glance(it.x, it.y - 20, 3)
    }
    if (it.swells < 1.2) return
    it.free = 0.01
    w.call('suck', it.x, it.y - 10, it, 200)
    w.puff({ x: it.x, y: it.y - 14, count: 26, spread: 90, vy: -110, life: 0.7, colors: ['#d8f4ff', '#5fb7c6', '#a5f3ee'] }) // prettier-ignore
    done(w, it, { sets: 'chute' })
  },
  paint(it, b, w) {
    if (it.free > 0.7) return
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const gulp = it.free ? R(it.free * 40) : 0
    const big = it.swells ? R(3 * Math.min(1, it.swells) + (w.reduced ? 0 : Math.sin(w.time * 17))) : 0
    const long = R(Math.max(-3, it.pull * 0.8)) - gulp
    if(it.squeeze > w.time) {
      const v = w.reduced ? 16 : R(24*((it.squeeze-w.time)%0.5)*2)
      d('#a5f3ee', x-6,y-28-v,2,4)
      d('#cfeadb', x-5,y-26-v,2,2)
    }
    // The heap that fills the mouth.
    b.disk(ink, x, y - 14 + gulp, 13 + big, 10 + big)
    b.disk('#9fb9c4', x, y - 14 + gulp, 12 + big, 9 + big)
    b.disk('#c4848c', x - 5, y - 18 + gulp, 6)
    b.disk('#cfeadb', x + 5, y - 16 + gulp, 6, 5)
    if (gulp) return
    // The sleeve.
    d(ink, x - 9, y - 13, 9, 14 + long)
    d('#5a86b8', x - 8, y - 13, 7, 12 + long)
    d('#9fc4dd', x - 8, y - 13, 2, 12 + long)
    d('#fff3e6', x - 8, y - 3 + long, 7, 3)
    // The sock, striped as they were that year.
    d(ink, x + 3, y - 12, 8, 11 + long)
    for (let v = 0; v < 9 + long; v++) d(v % 4 < 2 ? '#c4545c' : '#fff3bb', x + 4, y - 12 + v, 6, 1)
    d(ink, x + 3, y - 3 + long, 12, 5)
    d('#c4545c', x + 4, y - 3 + long, 10, 3)
  },
}
export const laundry = (more = {}) => ({
  kind: stuffed,
  id: 'laundry',
  w: 24,
  h: 26,
  ...more,
})
