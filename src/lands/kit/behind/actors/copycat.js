import { sense } from '../../sense.js'
import { poses, stamp } from '../marks.js'
import { behindOf, groundAt } from '../stage.js'

const R = Math.round

const hair = [
  '....KKK....',
  '..KKwwKKK..',
  '.KKwKKKKKK.',
  '.KwKKKKKwK.',
  '.KKKKwwwwK.',
  '.KKKKwKwK..',
  '.KKKKwwww..',
  'KKKKKKww...',
  'KKKKKKK....',
]
const small = {
  stand: [
    ...hair,
    '.KK.KwwK...',
    '....KKKK...',
    '...KKKKK...',
    '....w.w....',
    '....w.w....',
    '....K.K....',
    '....KKKKK..',
  ],
  walk: [
    ...hair,
    '.KK.KwwK...',
    '....KKKKw..',
    '...KKKKK...',
    '...ww.ww...',
    '..ww...ww..',
    '..KK....KK.',
    '..K......KK',
  ],
  pass: [
    ...hair,
    '.KK.KwwK...',
    '....KKKK...',
    '...KKKKK...',
    '....www....',
    '...Kw.w....',
    '...KK.K....',
    '......KK...',
  ],
  leap: [
    ...hair,
    '.KK.KwwKw..',
    '....KKKK...',
    '..wKKKKKw..',
    '.Kww..www..',
    '.KK.....KK.',
    '...........',
  ],
  sit: [
    '...........',
    '...........',
    '...........',
    ...hair,
    '.KK.KwwK...',
    '...KKKKKww.',
    '...KKKKwwKK',
  ],
  crawl: [
    '...........',
    '...........',
    '...........',
    '...........',
    ...hair,
    'KKKKKKwwK..',
    '.KKKKKKwwK.',
    '.Kw.Kw..K..',
  ],
  // It has turned round and looks out of the picture.
  look: [
    '...KKKKK...',
    '..KKwKKKK..',
    '.KKwKKKKKK.',
    '.KKKKKKKKK.',
    '.wKwwwwwKw.',
    '.wKwKwKwKw.',
    '.KKwwwwwKK.',
    '.KKKwwwKKK.',
    '..KKKKKKK..',
    '....KwK....',
    '...KKKKK...',
    '...KKKKK...',
    '....w.w....',
    '....w.w....',
    '....K.K....',
    '...KK.KK...',
  ],
}
const names = Object.keys(small)

/**
 * A small shape on a far ledge that does what she does, half a second late. It walks, jumps, ducks and
 * sits with her, as far as its ledge goes (`span` pixels either way). After `until` seconds of that it
 * stops, turns to look at her, or at the `hint`, and only then goes on. With `wall` 1 or -1 it does all of
 * that on a wall to its left or right: her steps to the right lead it down there, or up.
 */
export function copycat({
  until = 26,
  span = 90,
  late = 0.5,
  skin = '#8f86a8',
  wall = 0,
  ...rest
} = {}) {
  const inks = { K: '#0f1229', w: skin }
  const upright = poses(
    16,
    20,
    (b, n) => {
      const rows = small[names[n]]
      stamp(b, rows, inks, -5, -rows.length)
    },
    19,
  )
  // Lying drawings cannot be mirrored from left to right, so each way has its own.
  const lying = poses(
    40,
    20,
    ({ d }, n) => {
      const rows = small[names[n >> 1]]
      for (const [j, row] of rows.entries())
        for (const [i, sign] of [...row].entries()) {
          const along = n % 2 ? 5 - i : i - 5
          if (inks[sign]) d(inks[sign], wall > 0 ? rows.length - 1 - j : j - rows.length, along * wall)
        }
    },
    10,
  )
  const show = (ctx, x, y, n, mirrored) =>
    wall ? lying(ctx, x, y, 2 * n + (mirrored ? 1 : 0)) : upright(ctx, x, y, n, mirrored)
  // Without any delay it is a reflection: what she does now is seen in the next moment.
  const steps = Math.max(1, R(late * 120))
  return {
    act: {
      name: 'copycat',
      start(it) {
        it.past = Array.from({ length: steps }, () => ({ dx: 0, up: 0, pose: 0, dir: 1 }))
        it.at = 0
        it.up = it.pose = it.copied = it.strange = 0
        it.dir = 1
        it.gone = 0
      },
      hold(it, w) {
        // It stands still and looks out, or shows the way once she sits.
        const shows = it.hint && w.quiet >= 1
        it.pose = names.indexOf(shows ? 'stand' : 'look')
        if (shows) it.dir = Math.sign(behindOf(it, w, it.hint).x - it.x) || 1
      },
      step(it, w, dt) {
        const h = w.hero
        const now = it.past[it.at]
        // What she did half a second ago comes out where it goes in now.
        const { dx, up, pose, dir } = now
        now.dx = h.vx * dt
        now.up = h.ground || h.hold || h.swimming ? 0 : Math.max(0, (h.lastFloor - h.y) * sense(h))
        now.dir = h.dir
        const walking = Math.abs(h.vx) > 12
        const step = Math.floor(w.time * 7) % 2 ? 'walk' : 'pass'
        const low = h.sit > 0.2 ? 'sit' : 'crawl'
        const next = now.up > 3 ? 'leap' : h.low ? low : walking ? step : 'stand'
        now.pose = names.indexOf(next)
        it.at = (it.at + 1) % steps
        if (it.strange > 0) {
          it.strange -= dt
          it.up = Math.max(0, it.up - 60 * dt)
          it.pose = names.indexOf('look')
          if (it.strange <= 0) it.copied = 0
          return
        }
        const { rate } = it.layer
        const x = it.x + dx * rate
        const blocked = Math.abs(x - it.homeX) > span
        if (!blocked) it.x = x
        it.up = up * rate
        it.pose = blocked && pose !== names.indexOf('leap') ? 0 : pose
        it.dir = dir
        if (Math.abs(dx) > 0.1 || up) it.copied += dt
        if (it.copied > until) it.strange = 4.5
      },
      paint(it, { ctx, d }, s) {
        const gone = it.x - it.homeX
        const x = wall ? it.homeX + wall * it.up : it.x
        const foot = wall ? R(it.homeY + wall * gone) : R(groundAt(it, it.x))
        const look = names.indexOf('look')
        let mirrored = it.pose !== look && it.dir < 0
        let { pose } = it
        // Towards the end of its long look it shows where, by facing there.
        if (it.strange > 0 && it.strange < 2.4 && it.hint) {
          pose = 0
          mirrored = behindOf(it, s.w, it.hint).x < it.x
        }
        show(ctx, x, wall ? foot : foot + 1 - it.up, pose, mirrored)
        if (pose !== look) return
        if (wall) {
          for (const v of [-1, 1]) d('#fff3bb', x + (wall > 0 ? 10 : -11), foot + v)
          return s.shine(x + wall * 10, foot, 10, '#fff3bb', 0.3)
        }
        d('#fff3bb', it.x - 2, foot - 10)
        d('#fff3bb', it.x, foot - 10)
        s.shine(it.x, foot - 10, 10, '#fff3bb', 0.3)
      },
    },
    ...rest,
  }
}
