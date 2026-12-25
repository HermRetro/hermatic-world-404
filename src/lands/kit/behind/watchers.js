import { speck } from '../paint/raster.js'
import { airs } from './tones.js'
import { halo, once, poses, stamp, toward } from './marks.js'
import { behindOf, frontOf, groundAt, seen } from './stage.js'

const R = Math.round
const S = Math.sin
const loud = new Set(['thud', 'bell', 'crack', 'roar', 'splash', 'whistle', 'pop'])

/**
 * Pairs of eyes that open in the dark one after another, follow her and blink. They shut when light
 * comes near or something is loud. When she has sat still for a while they all turn to the `hint`.
 * `many` pairs lie in a patch of `w` by `h` pixels around the place, `every` seconds apart. They live
 * in a hollow in a rock; `hollow: false` leaves only the eyes, for a layer that is dark enough by
 * itself.
 */
export function eyes({
  many = 7,
  w: wide = 190,
  h: high = 84,
  every = 0.9,
  color = '#ffe08a',
  air: rock = airs.dusk.mid,
  hollow = true,
  seed = 1,
  ...rest
} = {}) {
  // What the dark is made of: a round head, long ears, horns, a tuft of hair.
  const head = poses(
    40,
    44,
    ({ d, disk, line }, n) => {
      const fur = '#161b38'
      const r = n > 3 ? 10 : 7
      for (const side of [-1, 1]) {
        if (n % 4 === 0) disk(fur, side * r * 0.8, -r * 0.8, r * 0.36)
        if (n % 4 === 1)
          for (let k = 0; k < 13; k++) d(fur, side * (r * 0.5 + k * 0.25) - 2, -r - k, 4 - k * 0.15)
        if (n % 4 === 2) {
          line(fur, side * r * 0.6, -r * 0.7, side * (r + 4), -r - 2, 2)
          line(fur, side * (r + 4), -r - 2, side * (r + 3), -r - 8, 2)
        }
        if (n % 4 === 3)
          for (let k = 0; k < 3; k++) line(fur, side, -r, side * (2 + k * 2), -r - 7 + k * 2)
      }
      disk(fur, 0, 0, r, r * 0.9)
      disk(fur, 0, r * 1.5, r * 1.3, r)
    },
    24,
  )
  // A hollow in a rock. The rock stands on the ground, the dark goes a long way in.
  const mouth = once(wide + 90, high + 110, (b) => {
    const { d, rnd } = b
    b.ctx.translate((wide + 90) / 2, high + 80)
    const hump = (x) => (1 - Math.abs(x / (wide / 2 + 44)) ** 2.6) ** 0.8
    for (let x = -wide / 2 - 43; x < wide / 2 + 43; x++) {
      const top = (high + 58) * hump(x) + 5 * S(x * 0.06) + 3 * S(x * 0.17) + S(x * 0.5)
      if (top < 1) continue
      d(rock.shade, x, -top, 1, top + 14 * hump(x))
      d(
        rock.body,
        x,
        -top,
        1,
        x < wide * 0.2 ? top + (4 + 3 * S(x * 0.2)) * hump(x) : top * (0.3 + 0.1 * S(x * 0.2)),
      )
      if (rnd() < 0.88) d(rock.rim, x, -top, 1, x < 0 ? 2 : 1)
      if (rnd() < 0.2) d(rock.shade, x, -top * (0.3 + 0.6 * rnd()), 6 + rnd() * 9)
    }
    for (const [grow, color] of [
      [6, rock.shade],
      [0, '#0b0f24'],
    ])
      for (let x = -wide / 2 - 8 - grow; x < wide / 2 + 8 + grow; x++) {
        const u = x / (wide / 2 + 9 + grow)
        const open = Math.sqrt(Math.max(0, 1 - u * u)) ** 0.8
        const top = (high / 2 + 12 + grow) * open + 3 * S(x * 0.13) + 2 * S(x * 0.41)
        const low = (high / 2 + 7 + grow * 0.5) * open + 2 * S(x * 0.2)
        d(color, x, -high / 2 - 22 - top, 1, top + low)
        if (!grow && rnd() < 0.6) d(rock.rim, x, -high / 2 - 22 + low, 1, 1)
      }
  })
  // Rows of three keep them apart; each strays a little from its place.
  const pairs = Array.from({ length: many }, (_, n) => {
    const row = ((n * 2) % 3) - 1
    return {
      // The outer rows are shorter, as the hollow is round.
      x: (((n + 0.5) / many - 0.5) * wide + (speck(n, seed, 1) - 0.5) * 14) * (row && hollow ? 0.72 : 1),
      y: row * high * (hollow ? 0.34 : 0.5) + (speck(n, seed, 2) - 0.5) * 12,
      big: speck(n, seed, 3) > 0.62,
      order: speck(n, seed, 4),
      blink: speck(n, seed, 5) * 4,
    }
  })
  pairs.sort((a, b) => a.order - b.order)
  return {
    act: {
      name: 'eyes',
      start(it) {
        // The hollow stands on the ground, and they look out of the middle of it.
        if (hollow) it.y = groundAt(it, it.x) - high / 2 - 22
        it.lids = pairs.map(() => 0)
        it.awake = 0
        it.shy = 0
      },
      hear(it, name) {
        if (loud.has(name)) it.shy = 6
      },
      step(it, w, dt) {
        const at = frontOf(it, w)
        if (w.lit(at.x, at.y) > 0.12) it.shy = Math.max(it.shy, 2.5)
        it.shy = Math.max(0, it.shy - dt)
        const { x, y } = seen(it, w)
        const there = Math.abs(x) < 330 && Math.abs(y) < 200
        it.awake = it.shy || !there ? 0 : it.awake + dt
        for (let n = 0; n < pairs.length; n++) {
          const up = it.awake > 1.2 + n * every
          it.lids[n] = toward(it.lids[n], up ? 1 : 0, dt * (up ? 2.2 : 7))
        }
        it.hinting = !!it.hint && w.quiet >= 1
      },
      paint(it, { ctx, d }, s) {
        const { hero } = s.w
        if (hollow) ctx.drawImage(mouth(), R(it.x) - (wide + 90) / 2, R(it.y - high / 2) - 58)
        const goal = it.hinting ? it.hint : { x: hero.x, y: hero.y - 20 }
        const spot = behindOf(it, s.w, goal)
        for (const [n, one] of pairs.entries()) {
          const lid = it.lids[n]
          if (lid <= 0) continue
          const x = R(it.x + one.x)
          const y = R(it.y + one.y)
          if (lid > 0.4) head(ctx, x, y, (Math.floor(one.order * 97) % 4) + (one.big ? 4 : 0))
          const wide = one.big ? 5 : 4
          const gap = one.big ? 5 : 4
          // Each blinks in its own time, and slowly, like a cat that trusts you.
          const beat = (s.t + one.blink) % (4.5 + one.order * 4)
          const shut = s.t > 0 && beat < 0.16
          const tall = shut ? 1 : Math.max(1, R(lid * (one.big ? 5 : 4)))
          const lookX = Math.max(-1, Math.min(1, R((spot.x - x) / 60)))
          const lookY = Math.max(-1, Math.min(1, R((spot.y - y) / 60)))
          for (const side of [-1, 1]) {
            const left = x + side * gap - (wide >> 1)
            const top = y - (tall >> 1)
            d(shut ? '#8d7650' : color, left, top, wide, tall)
            if (tall < 3) continue
            d('#161b38', left, top)
            d('#161b38', left + wide - 1, top + tall - 1)
            d(
              '#0b0f22',
              left + (wide >> 1) - (one.big ? 1 : 0) + lookX,
              y - 1 + lookY,
              one.big ? 2 : 1,
              2,
            )
          }
          if (!shut) s.shine(x, y, 13, color, 0.45 * lid)
        }
      },
    },
    ...rest,
  }
}

// ---------------------------------------------------------------------------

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
 * stops, turns to look at her, or at the `hint`, and only then goes on.
 */
export function copycat({ until = 26, span = 90, late = 0.5, skin = '#8f86a8', ...rest } = {}) {
  const show = poses(
    16,
    20,
    (b, n) => {
      const rows = small[names[n]]
      stamp(b, rows, { K: '#0f1229', w: skin }, -5, -rows.length)
    },
    19,
  )
  const steps = R(late * 120)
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
        now.up = h.ground || h.hold || h.swimming ? 0 : Math.max(0, h.lastFloor - h.y)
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
        const foot = R(groundAt(it, it.x))
        const look = names.indexOf('look')
        let mirrored = it.pose !== look && it.dir < 0
        let { pose } = it
        // Towards the end of its long look it shows where, by facing there.
        if (it.strange > 0 && it.strange < 2.4 && it.hint) {
          pose = 0
          mirrored = behindOf(it, s.w, it.hint).x < it.x
        }
        show(ctx, it.x, foot + 1 - it.up, pose, mirrored)
        if (pose !== look) return
        d('#fff3bb', it.x - 2, foot - 10)
        d('#fff3bb', it.x, foot - 10)
        s.shine(it.x, foot - 10, 10, '#fff3bb', 0.3)
      },
    },
    ...rest,
  }
}

// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------

const bird = {
  sit: ['..KK..', '.KKKr.', '.KKK..', 'KKKK..', 'KKKK..', 'KKK...', 'KK....', 'K.....'],
  up: ['KK...KK', '.KKKKK.', '..KKKr.', '...K...'],
  down: ['..KKK..', '.KKKKr.', 'KK.K.KK', 'K.....K'],
}
const flights = Object.keys(bird)

/**
 * A row of birds on a wire between two poles. All of them look at her, wherever she goes; when she sits
 * still they all look at the `hint`. Something loud sends them up, and they come back one by one.
 */
export function perchers({ many = 9, wide = 130, high = 58, air = airs.dusk.near, ...rest } = {}) {
  const ink = '#0f1229'
  const show = poses(
    12,
    12,
    (b, n) => {
      const rows = bird[flights[n]]
      stamp(b, rows, { K: ink, r: air.rim }, -3, -rows.length)
    },
    11,
  )
  const sag = (u) => 7 * 4 * u * (1 - u)
  return {
    act: {
      name: 'perchers',
      start(it) {
        it.fled = -99
        it.dir = 1
      },
      hear(it, name, w) {
        if (loud.has(name)) it.fled = w.time
      },
      step(it, w) {
        const goal = it.hint && w.quiet >= 1 ? it.hint : w.hero
        it.dir = behindOf(it, w, goal).x < it.x ? -1 : 1
        it.since = w.time - it.fled
      },
      paint(it, { ctx, d }, s) {
        const left = it.x - wide / 2
        const top = it.y - high
        for (const x of [left, left + wide]) {
          d(ink, x - 1, top - 5, 3, R(groundAt(it, x)) + 9 - top)
          d(air.rim, x - 1, top - 4, 1, high * 0.7)
          d(ink, x - 6, top - 2, 13, 2)
        }
        for (let u = 0; u <= 1; u += 3 / wide) d(ink, left + u * wide, top + sag(u), 3)
        for (let n = 0; n < many; n++) {
          const u = (n + 0.6 + 0.5 * speck(n, 3, 8)) / (many + 0.3)
          const x = left + u * wide
          const y = top + sag(u) + 2
          // Up in a loose cloud, round once, and down again, the bravest first.
          const back = 7 + 9 * speck(n, 5, 8)
          const since = it.since ?? 99
          if (since > back) {
            const hop = s.t && (s.t * 0.4 + speck(n, 7, 8) * 9) % 9 < 0.12 ? 2 : 0
            show(ctx, x, y - hop, 0, it.dir < 0)
            continue
          }
          const p = since / back
          const away = S(p * Math.PI)
          const a = p * 7 + n
          const fx = x + away * (90 * Math.cos(a * 0.8) + 30 * (u - 0.5))
          const fy = y - away * (70 + 26 * S(a))
          show(ctx, fx, fy, Math.floor(since * 5 + n * 0.7) % 2 ? 1 : 2, Math.cos(a) < 0)
        }
      },
    },
    ...rest,
  }
}
