import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, violet, red, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { speck } from '../../paint/raster.js'
import { boxFits } from '../../boxes.js'
import { measure, write } from '../../text/write.js'
import { pose, quarter } from '../creatures/art.js'
import { make, plate, away, mend, inside } from './shared.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { prompts } from '../../../words.js'

const R = Math.round
const S = Math.sin

const arrow = [
  'KK.........',
  'KWK........',
  'KWWK.......',
  'KWWWK......',
  'KWWWWK.....',
  'KWWWWWK....',
  'KWWWWWWK...',
  'KWWWWWWWK..',
  'KWWWWWWWWK.',
  'KWWWWWKKKK.',
  'KWWKWWK....',
  'KWK.KWWK...',
  'KK..KWWK...',
  '.....KK....',
]
const paperwhite = { colors: { W: '#fffdf2', K: ink, G: '#ffb45c' } }
const upright = pose(arrow, { ...paperwhite, foot: 0 })
const lying = pose(quarter(arrow), paperwhite)
const hourglass = pose(
  [
    'KKKKKKKKK',
    'KWWWWWWWK',
    'KKKKKKKKK',
    '.KWWWWWK.',
    '.KGGGGGK.',
    '..KGGGK..',
    '...KGK...',
    '..KWGWK..',
    '.KWWGWWK.',
    '.KWGGGWK.',
    'KKKKKKKKK',
    'KWWWWWWWK',
    'KKKKKKKKK',
  ],
  paperwhite,
)
const pointer = {
  layer: 1,
  start(it) {
    it.poked = it.busy = -9
    it.pokes = 0
  },
  prompt: (it, w) => (w.time < it.busy ? null : prompts.poke),
  use(it, w, h) {
    it.poked = w.time
    it.pokes++
    // Too many clicks at once.
    if (it.pokes % 5 === 0) it.busy = w.time + 3
    w.noise('switch', it.x, it.y - 4)
    const other = it.clicks && it.land.things.find((one) => !one.gone && one.name === it.clicks)
    if (!other?.kind.use || other.kind.prompt?.(other, w) === null) return 'operate'
    if (Math.hypot(other.x - h.x, other.y - h.y) > 200) w.glance(other.x, other.y - 20)
    return other.kind.use(other, w, h) ?? 'operate'
  },
  paint(it, b, w) {
    const x = R(it.x)
    const { y } = it
    const age = w.time - it.poked
    const busy = w.time < it.busy
    if (busy) hourglass(b, x, y, 1)
    else lying(b, x, y + 1 - (age < 0.12 ? 2 : 0), it.pokes % 2 ? -1 : 1)
    if (age < 0.4) {
      const far = w.reduced ? 11 : 8 + R(age * 14)
      for (const [u, v] of [
        [-1, -0.35],
        [-0.6, -0.9],
        [0, -1.15],
        [0.6, -0.9],
        [1, -0.35],
      ])
        b.line(cream, x + u * far, y - 4 + v * far, x + u * (far + 4), y - 4 + v * (far + 4))
    }
    if (busy) return
    // The grass has begun to grow over it.
    for (const [u, n] of [
      [-9, 4],
      [-4, 3],
      [6, 5],
      [8, 3],
    ]) {
      b.d(red, x + u, y - n + 1, 1, n)
      b.d(peach, x + u, y - n, 1, 1)
    }
  },
}
/**
 * The arrow of a mouse, lying in the grass. When she pokes it, it still clicks: with `clicks` the `id` of
 * another thing in this land, that thing is used, wherever it stands. The fifth click in a row is too
 * much for it for a while.
 */
export const lostPointer = make(pointer, { w: 16, h: 11 })

const masonry = plate(50, 26, (b) => {
  const { d } = b
  d(ink, 2, 4, 46, 22)
  for (let j = 0; j < 3; j++)
    for (let i = -1; i < 4; i++) {
      const x = 3 + i * 13 + (j % 2 ? 6 : 0)
      const from = Math.max(3, x)
      const w = Math.min(47, x + 12) - from
      if (w < 2) continue
      const y = 9 + j * 6
      d(speck(i, j, 9) < 0.35 ? '#494564' : violet, from, y, w, 5)
      d('#857d96', from, y, w, 1)
    }
  d(ink, 0, 2, 50, 7)
  d('#857d96', 1, 3, 48, 4)
  d('#c5b6b1', 1, 3, 48, 1)
  for (const x of [12, 25, 37]) d(ink, x, 3, 1, 5)
})
const well = {
  layer: -1,
  start(it, w) {
    it.got = w.kept(it) ? 1 : 0
  },
  light: (it) => (it.got === 1 ? { x: it.x, y: it.y - 28, radius: 40 } : null),
  step(it, w, dt) {
    if (it.got === 1 || w.quiet < 1 || away(it, w) > 60) return
    const before = Math.floor(it.got * 8)
    it.got = Math.min(1, it.got + dt / it.takes)
    if (Math.floor(it.got * 8) !== before) w.noise('drip', it.x, it.y - 20)
    if (it.got < 1) return
    mend(it, w, 'splash')
    w.puff({
      x: it.x,
      y: it.y - 24,
      wide: 12,
      vy: -60,
      count: 12,
      colors: ['#a5f3ee', cream],
      life: 0.8,
    })
  },
  paint(it, b, w) {
    const { d, disk } = b
    const x = R(it.x)
    const { y } = it
    b.ctx.drawImage(masonry(), x - 25, y - 26)
    disk(ink, x, y - 26, 21, 6)
    disk('#0b1030', x, y - 26, 19, 5)
    if (it.got === 1) {
      disk('#1f5a7d', x, y - 25, 18, 4)
      disk('#ffdc94', x + 4, y - 25, 6, 2)
      const sway = w.reduced ? 0 : R(1.6 * S(w.time * 1.3))
      d('#5fb7c6', x - 13 + sway, y - 26, 9, 1)
      d('#1f5a7d', x + 1 + sway, y - 25, 6, 1)
      return emit(b.ctx, x, y - 28, 40, cool, 0.6)
    }
    const turn = Math.floor(w.time * (w.reduced ? 1 : 2.4)) % 8
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * Math.PI - Math.PI / 2
      const late = (turn - i + 8) % 8
      const done = i < Math.floor(it.got * 8)
      const tone = done ? '#a5f3ee' : ([cream, '#a59cb4', '#6d6685'][late] ?? '#3a3f6c')
      d(tone, x - 1 + R(13 * Math.cos(a)), y - 27 + R(3.4 * S(a)), 3, 2)
    }
  },
}
/**
 * An old well in which nothing but eight dots go round: whatever should be in it is still loading. It
 * goes on only while she sits beside it, `takes` seconds in all, one drop for every dot. Then the
 * water is there, and the moon in it. `sets`
 */
export const loadingWell = make(well, { w: 50, h: 32, takes: 6 })

const bricks = (b, w, h) => {
  const { d } = b
  d('#463148', 0, 0, w, h)
  for (let j = 0; j * 8 < h; j++)
    for (let i = 0; i * 16 < w + 8; i++) {
      const x = i * 16 - (j % 2 ? 8 : 0)
      d(speck(i, j, 3) < 0.4 ? '#5a3a4c' : '#714052', x, j * 8, 15, 7)
      d(j ? '#ad6059' : peach, x, j * 8, 15, 1)
    }
}
const chosen = {
  returns: true,
  reach: 12,
  layer: -1,
  start(it) {
    it.held = false
    it.off = 0
    it.v = 0
  },
  both: true,
  prompt: (it) => (it.held ? prompts.letGo : prompts.drag),
  use(it, w, h) {
    it.held = !it.held
    it.off = it.x - h.x
    w.noise(it.held ? 'lift' : 'switch', it.x, it.y - it.h / 2)
    return 'operate'
  },
  step(it, w, dt) {
    const { hero: h } = w
    if (it.held && (Math.abs(h.x + it.off - it.x) > 72 || Math.abs(h.y - it.y) > 90 || h.ride))
      it.held = false
    if (it.held) return drag(it, w, dt)
    // Let go, it comes down square by square until something holds it.
    it.v = fits(it, w, it.x, it.y + 1) ? it.v + 700 * dt : 0
    for (let n = Math.floor(it.v * dt + 0.5); n > 0 && fits(it, w, it.x, it.y + 1); n--)
      w.glide(it, it.x, it.y + 1)
  },
  // A floor for whoever jumps onto it, and no wall for whoever is behind it.
  box: (it) => ({
    left: R(it.x) - it.w / 2,
    right: R(it.x) + it.w / 2,
    top: R(it.y) - it.h,
    bottom: R(it.y),
    ledge: true,
  }),
  paint(it, b, w) {
    const { d, ctx } = b
    const x = R(it.x) - it.w / 2
    const y = R(it.y) - it.h
    if (Math.abs(it.x - it.homeX) > 1) empty(d, R(it.homeX) - it.w / 2, it.homeY - it.h, it.w, it.h)
    it.image ??= plate(it.w, it.h, (own) => (it.paint ?? bricks)(own, it.w, it.h))
    ctx.drawImage(it.image(), x, y)
    const march = w.reduced ? 0 : Math.floor(w.time * 5)
    marching(d, x - 1, y - 1, it.w + 2, it.h + 2, march)
    if (!it.held) return
    const side = it.off < 0 ? x + it.w : x
    upright(b, side, y + it.h / 2 + 14, 1)
  },
}
const fits = (it, w, x, y) => boxFits(w, it, R(x) - it.w / 2, y - it.h, R(x) + it.w / 2, y)
function drag(it, w, dt) {
  const want = it.homeX + 16 * R((w.hero.x + it.off - it.homeX) / 16)
  const goal = clamp(want, it.homeX - it.range, it.homeX + it.range)
  for (let n = Math.min(Math.abs(goal - it.x), 2); n > 0; n--) {
    const x = it.x + Math.sign(goal - it.x)
    // Over a step of one square it is lifted, everything else stops it.
    const up = [0, 16].find((one) => fits(it, w, x, it.y - one))
    if (up === undefined) return
    w.glide(it, x, it.y - up)
  }
  if (it.y < it.homeY && fits(it, w, it.x, it.y + 1)) w.glide(it, it.x, it.y + Math.ceil(90 * dt))
}
// What is there when something has been taken away: the grey squares of nothing.
function empty(d, x, y, w, h) {
  d('#4c4866', x, y, w, h)
  for (let v = 0; v < h; v += 4) for (let u = v % 8; u < w; u += 8) d('#6d6685', x + u, y + v, 4, 4)
  d(ink, x, y, w, 1)
  d(ink, x, y, 1, h)
}
function marching(d, x, y, w, h, shift) {
  const dash = (n) => (((n - shift) % 6) + 6) % 6 < 3
  const edge = (n, u, v) => d(dash(n) ? '#fffdf2' : ink, u, v, 1, 1)
  for (let i = 0; i < w; i++) {
    edge(i, x + i, y)
    edge(-i, x + i, y + h - 1)
  }
  for (let j = 0; j < h; j++) {
    edge(w + j, x + w - 1, y + j)
    edge(-j, x, y + j)
  }
  for (const u of [x, x + (w >> 1), x + w - 1])
    for (const v of [y, y + h - 1]) {
      d(ink, u - 2, v - 2, 5, 5)
      d('#fffdf2', u - 1, v - 1, 3, 3)
    }
}
/**
 * Something that is still selected: a dashed line runs round it. E takes hold of it, and it slides along
 * with her a square at a time, up to `range` pixels from its place, over steps of one square; E lets go
 * and it drops onto whatever is there. She can stand on it and walk through it, and where it was there
 * is nothing at all. `w` and `h` in pixels (whole squares), `paint(b, w, h)` for your own piece.
 */
export const selection = make(chosen, { w: 48, h: 32, range: 96 })

const tag = {
  layer: 3,
  start(it) {
    it.wait = 0
  },
  step(it, w, dt) {
    const still = Math.abs(w.hero.vx) < 1 && w.hero.ground && inside(it, w.hero, 6)
    it.wait = still ? it.wait + dt : 0
  },
  near(it, b, w) {
    if (it.wait < 1.1) return
    const wide = measure(it.text, 'plain') + 8
    const x = R(w.hero.x) + 12
    const y = R(w.hero.y) - 50
    b.d(ink, x - 1, y - 1, wide + 2, 15)
    b.d('#ffe9ac', x, y, wide, 13)
    b.d('#fffdf2', x, y, wide, 1)
    write(b, it.text, x + 4, y + 3, { color: '#3a3656' })
  },
}
/**
 * The small yellow label that comes up when somebody rests on a thing for a second: `text` is what the
 * page called it. Put it over anything that stands there, `w` by `h` pixels.
 */
export const tooltip = make(tag, { w: 32, h: 40, text: 'untitled' })
