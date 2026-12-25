import { airs } from '../tones.js'
import { halo, poses, stamp } from '../marks.js'
import { toward } from '../../numbers.js'
import { behindOf, groundAt, seen, sound } from '../stage.js'
import { described } from '../../../words.js'

const R = Math.round
const S = Math.sin

const coat = [
  '....KKK....',
  '...KccKK...',
  '..KcccccK..',
  '..KccffcK..',
  '..KccffK...',
  '...KccKK...',
  '..KcccccK..',
  '..KccccLK..',
  '.KcccccLK..',
  '.KcccccLK..',
  '.KccccccLK.',
  '.KccccccLK.',
  'KcccccccLK.',
  'KcccccccLK.',
  'KccccccccLK',
  'KKKKKKKKKKK',
]

/**
 * Somebody with a lantern on a far ridge. Walks when she walks and stops when she stops; when she sits
 * down the lantern goes up. With a `hint` it is then held out that way, and he sets off towards it.
 * `span` is how far he strays, in pixels of his layer.
 */
export function wanderer({ span = 260, air = airs.dusk.near, lamp = '#ffc46f', ...rest } = {}) {
  // 0 to 3 walking, 4 standing.
  const body = poses(
    20,
    26,
    (b, n) => {
      const { d } = b
      const [a, c] = [
        [-3, 2],
        [-1, 1],
        [2, -3],
        [1, -1],
        [-2, 1],
      ][n]
      d('#0f1229', a, -5, 2, n === 1 ? 4 : 5)
      d('#0f1229', c, -5, 2, n === 3 ? 4 : 5)
      d('#0f1229', a, -1, 3)
      d('#0f1229', c, -1, 3)
      stamp(b, coat, { K: '#0f1229', c: air.shade, L: '#a86a5a', f: '#d99a72' }, -5, -20 - (n % 2))
    },
    25,
  )
  return {
    act: {
      name: 'wanderer',
      start(it) {
        it.dir = 1
        it.walked = it.raised = it.idle = 0
      },
      hold(it, w) {
        it.raised = w.quiet > 0.5 ? 1 : 0
        if (it.hint && w.quiet >= 1) it.dir = Math.sign(behindOf(it, w, it.hint).x - it.x) || 1
      },
      step(it, w, dt) {
        const h = w.hero
        const { rate } = it.layer
        const pace = Math.max(-46, Math.min(46, h.vx * rate))
        const quiet = w.quiet >= 1
        let v = Math.abs(h.vx) > 20 ? pace : 0
        // Left alone, he comes back to about where she is.
        const off = seen(it, w).x
        if (!quiet && !v && Math.abs(off) > 150 && it.idle > 2.5) v = -24 * Math.sign(off)
        it.idle = Math.abs(h.vx) > 20 ? 0 : it.idle + dt
        it.raised = toward(it.raised, w.quiet > 0.35 ? 1 : 0, dt * 1.6)
        if (it.hint && quiet && it.idle > 5) {
          const gap = behindOf(it, w, it.hint).x - it.x
          v = Math.abs(gap) > 8 ? 13 * Math.sign(gap) : 0
        }
        if (Math.abs(it.x + v * dt - it.homeX) > span) v = 0
        // He never starts or stops at once.
        it.v = toward(it.v ?? 0, v, 90 * dt)
        it.x += it.v * dt
        it.walked += Math.abs(it.v) * dt
        if (Math.abs(it.v) > 3) it.dir = Math.sign(it.v)
        else if (it.hint && quiet) it.dir = Math.sign(behindOf(it, w, it.hint).x - it.x) || 1
      },
      paint(it, b, s) {
        const { d, line } = b
        const foot = R(groundAt(it, it.x)) + 1
        const walking = Math.abs(it.v ?? 0) > 3
        const n = walking ? Math.floor(it.walked / 5) % 4 : 4
        const { dir, x } = it
        const swing = walking ? S(it.walked * 0.31) * 1.4 : S(s.t * 1.3) * 0.7
        const lx = x + dir * (9 + 2 * it.raised) + swing
        const ly = foot - 13 - 13 * it.raised
        halo(b.ctx, lx, ly + 4, 27, lamp)
        body(b.ctx, x, foot, n, dir < 0)
        line('#0f1229', x + dir * 2, foot - 12, lx, ly - 2, 2)
        d('#0f1229', lx - 2, ly, 5, 8)
        d(lamp, lx - 1, ly + 2, 3, 5)
        d('#fff3bb', lx, ly + 3, 1, 3)
        s.shine(lx, ly + 4, 30, lamp, 0.8)
      },
    },
    ...rest,
  }
}

// Three quiet seconds in this place, and no farther from it than this.
const patience = 3
const seat = 44
const stroll = 34

/**
 * The same somebody, one land farther off: a figure of nine pixels with one lamp, going up and down on the
 * most distant ridge. Sit three seconds where `from` is, and it stops, lifts the lamp and turns to `hint`.
 * That is kept as found, and it does it again whenever she sits there. It never comes any nearer.
 *
 *     lanternFar({ on: 'far', id: 'lantern:marsh', from: { x: -7048, y: 132 }, hint: { x: -6920, y: 132 } })
 *
 * - `id` 'lantern:<land>'
 * - `from` the seat, `hint` what the lamp is held out to, both places in the world
 * - `x` a place in the world it is seen behind; by itself a little to that side of the seat
 * - `air`, `lamp` its colours, `sets` a signal once it was seen
 *
 * @param {{ id: string, from: { x: number, y: number }, hint: { x: number, y: number }, on?: string,
 *   air?: any, lamp?: string, [more: string]: any }} options
 */
export function lanternFar({ id, from, hint, air = airs.dusk.near, lamp = '#ffc46f', ...rest }) {
  return {
    act: { ...farther, name: 'lanternFar', paint: (it, b, s) => tiny(it, b, s, air, lamp) },
    ...rest,
    id,
    from,
    hint,
    beside: rest.x === undefined,
    keeps: true,
  }
}

const sits = ({ from }, h) =>
  h.sit >= patience && Math.abs(h.x - from.x) < seat && Math.abs(h.y - from.y) < seat

const farther = {
  start(it) {
    it.side = Math.sign(it.hint.x - it.from.x) || 1
    // Beside her head and not behind it, also on a narrow picture.
    if (it.beside) it.homeX = it.from.x * it.layer.rate + it.side * 54
    it.x = it.homeX
    it.dir = it.side
    it.v = it.walked = it.raised = 0
    it.held = false
  },
  step(it, w, dt) {
    show(it, w)
    const off = it.x - it.homeX
    if (off * it.dir > stroll) it.dir = -it.dir
    it.v = toward(it.v, it.held ? 0 : 7 * it.dir, 14 * dt)
    it.x += it.v * dt
    it.walked += Math.abs(it.v) * dt
    if (it.held && Math.abs(it.v) < 1) it.dir = it.side
    it.raised = toward(it.raised, it.held && Math.abs(it.v) < 1 ? 1 : 0, dt * 1.3)
  },
  // Without motion it stands where it is; the lamp is down, or up.
  hold(it, w) {
    show(it, w)
    it.v = 0
    if (it.held) it.dir = it.side
    it.raised = it.held ? 1 : 0
  },
}

function show(it, w) {
  const held = sits(it, w.hero)
  if (held && !it.held) {
    sound(it, w, 'lantern-far')
    w.beside = { text: described.lampFar(it.side < 0), until: w.time + 6 }
    if (!it.done && !w.kept(it)) w.event ??= 'found'
    it.done = true
  }
  it.held = held
}

function tiny(it, b, s, air, lamp) {
  const { d } = b
  const x = R(it.x)
  const foot = R(it.layer.art ? groundAt(it, it.x) : it.y) + 1
  const dark = air.shade
  const walking = Math.abs(it.v) > 1
  const step = walking ? Math.floor(it.walked / 3) % 2 : 0
  d(dark, x - 1, foot - 9, 3, 3)
  d(dark, x - 1, foot - 6, 3, 4)
  d(dark, x - 2, foot - 5, 5, 3)
  d(dark, x - 2 + step, foot - 2, 1, 2)
  d(dark, x + 2 - step, foot - 2, 1, 2)
  d(air.rim, x - 1, foot - 9, 2)
  d('#d99a72', x + it.dir, foot - 8)
  // Down beside the knee, or as high as the arm goes and out to that side.
  const lx = x + it.dir * (3 + R(it.raised))
  const ly = foot - 4 - R(8 * it.raised)
  if (it.raised > 0.3) b.line(dark, x + it.dir, foot - 6, lx, ly + 1)
  halo(b.ctx, lx, ly, 7 + R(5 * it.raised), lamp)
  d(lamp, lx - 1, ly - 1, 2, 3)
  d('#fff3bb', lx - 1, ly, 2)
  s.shine(lx, ly, 14 + 12 * it.raised, lamp, 0.5 + 0.4 * it.raised)
}
