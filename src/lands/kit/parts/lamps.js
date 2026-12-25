import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { warm, gold, cool } from '@hermretro/hermatic-engine/rendering/batch'
import { brush, ink, plum, violet, rose, red, peach, cream } from '../../../brush.js'
import { emit } from '../../../lighting/lights.js'
import { flame } from './fire.js'

// Lamps, and small living lights. Every one is drawn twice, lit and out, and
// fades between the two; `light` tells the rules what `emit` shows the eye.
const R = Math.round
const S = Math.sin

function picture(look, lit, way) {
  const image = canvas(look.w, look.h)
  const b = brush(image.getContext('2d'), 71)
  look.paint(b, look.w / 2, look.h, lit, way)
  return image
}
const pictures = new Map()
function shown(name, lit, way) {
  const key = name + lit + way
  if (!pictures.has(key)) pictures.set(key, picture(looks[name], lit, way))
  return pictures.get(key)
}

function post({ d }, x, y, tall) {
  d(ink, x - 2, y - tall, 5, tall)
  d('#694459', x - 1, y - tall, 3, tall)
  d(rose, x - 1, y - tall, 1, tall)
}

// `at` is where the light sits, from the foot of the thing (or of the lamp at
// the end of its cord). `mount` draws what holds it up.
const looks = {
  paper: {
    w: 20,
    h: 24,
    at: -12,
    radius: 78,
    hangs: true,
    paint({ d }, x, y, lit) {
      const ribs = lit ? ['#c5553f', '#ff8a4d', '#ffd98a'] : ['#4b2f47', '#6b4456', '#8a5a62']
      for (let v = 0; v < 17; v++) {
        const half = R(8.4 * Math.sqrt(1 - ((v - 8) / 9.4) ** 2))
        d(ink, x - half - 1, y - 21 + v, 2 * half + 2)
        d(ribs[v % 4 === 3 ? 0 : 1], x - half, y - 21 + v, 2 * half)
        if (v % 4 < 3) d(ribs[2], x - half + 2, y - 21 + v, half)
        if (lit && v > 4 && v < 13 && v % 4 < 3) d(cream, x - 3, y - 21 + v, 5)
      }
      for (const v of [23, 4]) {
        d(ink, x - 5, y - v, 10, 3)
        d(rose, x - 4, y - v + 1, 8)
        d(peach, x - 4, y - v + 1, 3)
      }
      d(red, x - 1, y - 2, 2, 2)
    },
  },
  storm: {
    w: 18,
    h: 22,
    at: -9,
    radius: 90,
    paint({ d }, x, y, lit) {
      d(ink, x - 5, y - 21, 10, 1)
      d(ink, x - 7, y - 20, 2, 14)
      d(ink, x + 5, y - 20, 2, 14)
      d('#8a7f9e', x - 6, y - 19, 1, 13)
      d(violet, x + 5, y - 19, 1, 13)
      d(ink, x - 4, y - 19, 8, 5)
      d('#8a7f9e', x - 3, y - 18, 6, 3)
      d(peach, x - 3, y - 18, 3)
      d(ink, x - 5, y - 14, 10, 9)
      d(lit ? '#ff994c' : '#2b3050', x - 4, y - 14, 8, 8)
      d(lit ? '#ffdf85' : '#3d4668', x - 3, y - 13, 5, 6)
      if (lit) d(cream, x - 1, y - 12, 2, 5)
      else d('#8da0c0', x - 3, y - 13, 1, 4)
      d(ink, x - 8, y - 6, 16, 6)
      d(red, x - 7, y - 5, 14, 4)
      d('#cf6a5d', x - 7, y - 5, 5, 4)
      d(peach, x - 7, y - 5, 14)
      d(ink, x + 7, y - 4, 2, 2)
    },
  },
  bulb: {
    w: 12,
    h: 16,
    at: -5,
    radius: 74,
    color: gold,
    hangs: true,
    paint({ d }, x, y, lit) {
      d(ink, x - 3, y - 15, 6, 6)
      d('#8a7f9e', x - 2, y - 14, 4, 4)
      d(peach, x - 2, y - 14, 2)
      d(ink, x - 2, y - 12, 4)
      for (let v = 0; v < 10; v++) {
        const half = [2, 3, 4, 4, 4, 4, 4, 3, 2, 1][v]
        d(ink, x - half - 1, y - 10 + v, 2 * half + 2)
        d(lit ? '#ffc75e' : '#3d4668', x - half, y - 10 + v, 2 * half)
        if (v > 1 && v < 8) d(lit ? '#fff3bb' : '#2b3050', x - half + 2, y - 10 + v, 2 * half - 3)
      }
      d(lit ? '#ff8a4d' : '#8a5a62', x - 2, y - 7, 1, 3)
      d(lit ? '#ff8a4d' : '#8a5a62', x + 1, y - 7, 1, 3)
      d(lit ? '#ff8a4d' : '#8a5a62', x - 1, y - 6, 2)
      d(lit ? '#ffffff' : '#8da0c0', x - 3, y - 7, 1, 2)
    },
  },
  lantern: {
    w: 18,
    h: 22,
    at: -10,
    radius: 82,
    hangs: true,
    // The lantern of the old caves.
    paint({ d }, x, y, lit) {
      d(ink, x - 6, y - 19, 13, 17)
      d(lit ? '#87404a' : violet, x - 5, y - 17, 11, 13)
      d(lit ? '#ff994c' : plum, x - 4, y - 16, 9, 11)
      if (lit) {
        d('#ffdf85', x - 3, y - 15, 7, 9)
        d(cream, x - 2, y - 14, 5, 6)
      }
      for (const v of [19, 5]) {
        d(ink, x - 7, y - v, 15, 3)
        d(rose, x - 5, y - v, 11)
        d(peach, x - 4, y - v, 5)
      }
      d(ink, x - 2, y - 3, 5, 3)
      d(rose, x - 1, y - 2, 3)
    },
  },
  candle: {
    w: 16,
    h: 14,
    at: -15,
    radius: 56,
    fire: 0.2,
    paint({ d }, x, y) {
      d(ink, x - 7, y - 3, 14, 3)
      d('#8a7f9e', x - 6, y - 2, 12)
      d(peach, x - 6, y - 2, 5)
      d(ink, x + 5, y - 5, 3, 4)
      d(ink, x - 3, y - 12, 7, 10)
      d('#e3b98f', x - 2, y - 11, 5, 9)
      d(cream, x - 2, y - 11, 2, 9)
      d('#fff9df', x - 2, y - 11, 5)
      d(cream, x - 3, y - 9, 1, 4)
      d('#c08a6a', x + 2, y - 8, 1, 6)
      d(ink, x, y - 13, 1, 2)
    },
  },
  mushroom: {
    w: 34,
    h: 32,
    at: -20,
    radius: 66,
    color: 0x67e6cf,
    paint({ d, disk }, x, y, lit) {
      const cap = lit
        ? ['#295773', '#26767f', '#4ab29e', '#a8f4cb']
        : ['#1f3350', '#25455a', '#2f6067', '#4d8580']
      for (let v = 0; v < 17; v++) {
        const u = x + R(S((v / 17) * Math.PI) * 1.4)
        d('#17263d', u - 3, y - 17 + v, 7)
        d('#4f8295', u - 2, y - 17 + v, 5)
        d(lit ? '#b9efdc' : '#6a93a0', u - 2, y - 17 + v)
      }
      disk(ink, x, y - 18, 14, 7)
      disk(cap[0], x, y - 18, 13, 5)
      for (let i = -3; i <= 3; i++) d(lit ? '#a8f4cb' : '#3f7a80', x + i * 3, y - 18, 1, 4)
      disk(ink, x, y - 21, 13, 7)
      disk(cap[1], x, y - 21, 12, 6)
      disk(cap[2], x - 1, y - 23, 10, 4)
      d(cap[3], x - 6, y - 27, 9, 1)
      for (const [u, v] of [
        [-8, -21],
        [-3, -24],
        [2, -20],
        [6, -23],
      ])
        d(lit ? cream : '#6a93a0', x + u, y + v, 3, 2)
      // A small one beside it.
      d('#17263d', x + 10, y - 7, 4, 7)
      d('#8cbab6', x + 11, y - 7, 1, 7)
      disk(ink, x + 11, y - 8, 5, 3)
      disk(cap[2], x + 11, y - 9, 4, 2)
      d(cap[3], x + 8, y - 11, 4)
    },
  },
  crystal: {
    w: 34,
    h: 34,
    at: -15,
    radius: 70,
    color: cool,
    paint({ d }, x, y, lit) {
      const tone = lit
        ? ['#26537a', '#3aa6bd', '#97f5e7', '#e9fffb']
        : ['#232d50', '#2f4a6a', '#4c7691', '#8da0c0']
      for (const [u, tall, wide, tilt] of [
        [-8, 19, 4, -5],
        [9, 16, 4, 5],
        [1, 31, 5, 1],
        [-3, 11, 3, -3],
      ])
        for (let v = 0; v < tall; v++) {
          const half = R(Math.min(v * 0.8, wide, wide * 0.6 + (tall - v) * 0.2))
          const at = x + u + R((tilt * (tall - v)) / tall)
          d(ink, at - half - 1, y - tall + v, 2 * half + 3)
          d(tone[0], at - half, y - tall + v, 2 * half + 1)
          d(tone[1], at - half, y - tall + v, half + 1)
          d(tone[2], at - half, y - tall + v)
          if (v < tall * 0.7 && v > 2) d(tone[3], at, y - tall + v)
        }
      d(ink, x - 13, y - 2, 27, 2)
      d('#3d4f6e', x - 11, y - 2, 23)
    },
  },
  street: {
    w: 30,
    h: 66,
    at: -57,
    radius: 104,
    paint(b, x, y, lit) {
      const { d } = b
      post(b, x, y, 50)
      d(ink, x - 6, y - 5, 13, 5)
      d('#694459', x - 5, y - 4, 11, 3)
      d(peach, x - 5, y - 4, 11)
      d(ink, x - 4, y - 28, 9, 3)
      d('#d48a59', x - 3, y - 27, 7)
      d(ink, x - 9, y - 50, 19, 4)
      d(rose, x - 8, y - 49, 17, 2)
      d(peach, x - 8, y - 49, 8)
      d(ink, x - 7, y - 62, 15, 13)
      d(lit ? '#ffad54' : '#3d4668', x - 5, y - 61, 11, 11)
      d(lit ? cream : '#2b3050', x - 3, y - 59, 7, 8)
      d(ink, x, y - 61, 1, 11)
      d(lit ? '#ffdf85' : '#8da0c0', x - 5, y - 61, 1, 6)
      for (let v = 0; v < 4; v++) {
        d(ink, x - 9 + v * 2, y - 63 - v, 19 - v * 4, 2)
        d(v ? '#694459' : peach, x - 8 + v * 2, y - 63 - v, 17 - v * 4)
      }
      d(peach, x, y - 66, 1, 2)
    },
  },
  sign: {
    w: 48,
    h: 62,
    at: -47,
    radius: 84,
    color: 0xff8f6a,
    paint(b, x, y, lit, way) {
      const { d } = b
      for (const u of [-9, 9]) post(b, x + u, y, 36)
      d(ink, x - 21, y - 61, 43, 28)
      d('#6d3746', x - 20, y - 60, 41, 26)
      d('#30243c', x - 17, y - 57, 35, 20)
      d(peach, x - 20, y - 60, 41)
      d(rose, x - 20, y - 36, 41, 2)
      // An arrow of glass tubes.
      const tube = lit ? ['#ff8051', '#fff3bb'] : ['#5a4150', '#7f6876']
      for (const [n, tone] of tube.entries()) {
        const w = n ? 1 : 3
        const o = n ? 1 : 0
        d(tone, x - 11 + o, y - 49 + o, 22 - 2 * o, w)
        for (let i = 0; i < 6; i++) {
          const u = x + way * (10 - i) + o - (way < 0 ? 1 : 0)
          d(tone, u, y - 49 - i + o, w, w)
          d(tone, u, y - 49 + i + o, w, w)
        }
      }
      for (let i = 0; i < 9; i++)
        for (const v of [-59, -36]) {
          d(ink, x - 18 + i * 4.4, y + v, 3, 3)
          d(lit ? (i % 2 ? cream : '#ffc75e') : '#7f6876', x - 17 + i * 4.4, y + v + 1)
        }
    },
  },
  moss: {
    w: 40,
    h: 12,
    at: -5,
    radius: 48,
    color: 0x9be88b,
    paint({ d }, x, y, lit) {
      const tone = lit ? ['#2f6b5c', '#57a878', '#b4f493'] : ['#22384a', '#2c5355', '#3f7262']
      for (let u = -18; u <= 18; u++) {
        const tall = R(3 + 3 * Math.cos(u * 0.085) + 1.6 * S(u * 0.9) + S(u * 2.3))
        d(ink, x + u, y - tall - 1, 1, tall + 1)
        d(tone[0], x + u, y - tall, 1, tall)
        d(tone[1], x + u, y - tall, 1, Math.max(1, tall - 3))
        if (u % 5 === 0) {
          d(tone[1], x + u, y - tall - 3, 1, 3)
          d(tone[2], x + u - 1, y - tall - 4, 2, 2)
        }
      }
    },
  },
  firefly: {
    w: 10,
    h: 8,
    at: -4,
    radius: 40,
    color: 0xeeff78,
    paint({ d }, x, y, lit) {
      d(ink, x - 3, y - 5, 5, 3)
      d(plum, x - 2, y - 5, 2, 2)
      d(ink, x, y - 5, 4, 4)
      d(lit ? '#eeff78' : '#59624f', x + 1, y - 4, 2, 2)
    },
  },
}

// How bright a light wants to be, from 0 to 1, by its mood.
const moods = {
  // Draws back from her, unless she sits still.
  shy: (it, w, away) => Math.max(w.quiet, Math.min(1, (away - 44) / 70)),
  // Wakes when she comes.
  bold: (it, w, away) => Math.max(0.12, Math.min(1, (150 - away) / 80)),
  // Only when all is quiet.
  calm: (it, w) => (w.quiet > 0.5 ? (w.quiet - 0.5) * 2 : 0),
}

const cordOf = (it) => (it.hang ? it.cord : 0)
const lampX = (it) => it.x + it.sway
const lampY = (it) => it.y + (it.hang ? it.cord + looks[it.look].h : 0)

/**
 * A lamp. `look` is 'paper', 'storm', 'bulb', 'lantern', 'candle', 'mushroom', 'crystal', 'street', 'sign',
 * 'moss' or 'firefly'.
 *
 * - `when` the signal it waits for; without one it always shines
 * - `radius`, `color` (a number such as 0xff9a51) if its own do not suit
 * - `hang` hangs it from the roof on a cord `cord` px long. Paper lanterns, bulbs and lanterns do so by
 *   themselves; they swing when she bumps into them
 * - `mood` 'shy' dims when she comes near, 'bold' wakes when she does, 'calm' shines while she sits still
 * - `faulty` stutters now and then, like a bad contact
 * - `left` turns an arrow sign round
 *
 * @param {Record<string, any>} [options]
 */
export function lamp({
  look = 'lantern',
  when,
  radius,
  color,
  hang,
  cord = 26,
  mood,
  faulty,
  left,
  ...more
} = {}) {
  const own = looks[look]
  const far = radius ?? own.radius
  const tone = color ?? own.color ?? warm
  return {
    ...more,
    when,
    look,
    cord,
    hang: hang ?? !!own.hangs,
    w: own.w,
    h: own.h,
    kind: {
      layer: own.hangs || hang ? 1 : -1,
      start(it, w) {
        it.sway = it.speed = 0
        it.level = w.meets(it) && !moods[mood] ? 1 : 0
      },
      step(it, w, dt) {
        const h = w.hero
        const away = Math.hypot(it.x - h.x, lampY(it) + own.at - h.y + 18)
        let goal = w.meets(it) ? (moods[mood]?.(it, w, away) ?? 1) : 0
        // Two short gaps in a few seconds, never a flicker.
        if (faulty && !w.reduced && (w.time + it.homeX * 0.37) % 5.3 < 0.9)
          goal *= (w.time * 2.2) % 1 < 0.5 ? 0.25 : 1
        it.level += Math.max(-dt * 5, Math.min(dt * 5, goal - it.level))
        if (it.hang) swing(it, w, h, dt)
      },
      light: (it) =>
        it.level > 0.05
          ? {
              x: lampX(it),
              y: lampY(it) + own.at,
              radius: far * (0.4 + 0.6 * it.level),
              hot: !!own.fire,
            }
          : null,
      paint(it, b, w, t) {
        const { ctx } = b
        const x = R(lampX(it))
        const y = R(lampY(it))
        if (it.hang) {
          b.d(ink, it.x - 3, it.y - 2, 7, 5)
          b.d(violet, it.x - 2, it.y - 1, 5, 2)
          b.line(ink, it.x - 1, it.y + 2, x - 1, y - own.h + 1, 2)
          for (let u = 0; u <= it.cord; u += 5)
            b.d(
              it.level > 0.3 ? rose : violet,
              it.x + (it.sway * u) / (it.cord || 1),
              it.y + 2 + u,
              1,
              3,
            )
        }
        const put = (lit) => ctx.drawImage(shown(look, lit, left ? -1 : 1), x - own.w / 2, y - own.h)
        if (it.level < 1) put(false)
        if (it.level <= 0.02) return
        ctx.globalAlpha = it.level
        put(true)
        ctx.globalAlpha = 1
        if (own.fire && it.level > 0.3)
          flame(b, x, y + own.at + 4, own.fire * it.level, w.reduced ? 0 : t + it.homeX)
        emit(ctx, x, y + own.at, far * (0.4 + 0.6 * it.level), tone, 1.1 * it.level)
      },
    },
  }
}

// A lamp on a cord is a slow pendulum. Whoever bumps it sets it going.
function swing(it, w, h, dt) {
  const y = lampY(it)
  const near = Math.abs(lampX(it) - h.x) < it.w / 2 + 8 && h.y > y - it.h && h.y - 36 < y
  if (near && Math.abs(it.speed) < 30) it.speed += h.vx * 0.3 + (h.vy < 0 ? h.dir * 24 : 0)
  if (w.reduced) return (it.sway = 0)
  it.speed += -it.sway * (900 / (it.cord + 20)) * dt - it.speed * 0.9 * dt
  it.sway += it.speed * dt
  const most = cordOf(it) * 0.5
  if (Math.abs(it.sway) > most) {
    it.sway = Math.sign(it.sway) * most
    it.speed *= -0.4
  }
}

/**
 * A small living light with a mind of its own: 'moss', 'mushroom', 'crystal' or 'firefly'.
 *
 * - `mood` as for `lamp`; 'shy' by itself
 * - `follow` a firefly that comes along with her, never further than this many pixels from home
 *
 * @param {Record<string, any>} [options]
 */
export function glow({ look = 'moss', mood = 'shy', follow = 0, ...more } = {}) {
  if (look !== 'firefly') return lamp({ look, mood, ...more })
  const spec = lamp({ look, mood: follow ? undefined : mood, ...more })
  const { kind } = spec
  return {
    ...spec,
    free: true,
    kind: {
      ...kind,
      always: !!follow,
      layer: 4,
      step(it, w, dt) {
        kind.step(it, w, dt)
        wander(it, w, dt, follow)
      },
    },
  }
}

// It never flies straight, and hangs back a little above her shoulder.
function wander(it, w, dt, leash) {
  const h = w.hero
  const n = it.homeX * 0.7
  const beside = leash && Math.hypot(h.x - it.homeX, h.y - it.homeY) < leash
  const slow = w.reduced ? 0.3 : 1
  const x = (beside ? h.x - h.dir * 20 : it.homeX) + 13 * S(w.time * 0.9 * slow + n)
  const y = (beside ? h.y - 40 : it.homeY) + 9 * S(w.time * 1.3 * slow + n * 2)
  const ease = Math.min(1, dt * 2.4)
  it.x += (x - it.x) * ease
  it.y += (y - it.y) * ease
}

const people = {
  walker: [
    '....HHHHH...',
    '...HHHHHHH..',
    '...HHHHHHH..',
    '...HHHHHH...',
    '....HHHH....',
    '...HHHHHH...',
    '..HHHHHHHH..',
    '..HHHHHHHHH.',
    '..HHHHHHHHH.',
    '..HHHHHHHHH.',
    '..HHHHHHHHH.',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
  ],
  reader: [
    '.....HHHH...',
    '....HHHHHH..',
    '....HHHHHHH.',
    '...HHHHHHHH.',
    '....HHHHHH..',
    '.....HHHHH..',
    '....HHHHHHH.',
    'HH.HHHHHHHHH',
    'HHHHHHHHHHHH',
    '.HHHHHHHHHHH',
    '..HHHHHHHHHH',
    '...HHHHHHHHH',
    '...HHHHHHHHH',
    '...HHHHHHHHH',
  ],
  cat: [
    '.H...H......',
    '.HH.HH......',
    '.HHHHH......',
    '.HHHHH......',
    '..HHHHH.....',
    '..HHHHHHH...',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
  ],
}

/**
 * A lit window in a wall, with somebody behind its curtain. E knocks: they come to look, the light
 * goes out for a moment, and then life goes on.
 *
 * - `who` 'walker' paces the room, 'reader' sits and turns pages, 'cat' sits on the sill, or null
 * - `w`, `h` the glass; `when` the signal that somebody is at home
 * - `onKnock(it, w)` when she knocks
 *
 * @param {Record<string, any>} [options]
 */
export function window({
  who = 'walker',
  w = 30,
  h = 36,
  when,
  color = warm,
  onKnock = null,
  ...more
} = {}) {
  const shape = people[who]
  let frame = null
  return {
    ...more,
    when,
    w: w + 10,
    h: h + 10,
    free: more.free ?? true,
    kind: {
      layer: -3,
      reach: 10,
      start(it, world) {
        it.knocked = -99
        it.level = world.meets(it) ? 1 : 0
        it.at = 0
        it.way = 1
      },
      prompt: (it, world) => (world.meets(it) ? 'Knock' : null),
      use(it, world, hero) {
        it.knocked = world.time
        it.from = hero.x
        world.call('knock', it.x, it.y - h / 2, it, 200)
        onKnock?.(it, world)
        return 'operate'
      },
      step(it, world, dt) {
        const age = world.time - it.knocked
        // First they come closer, then it is dark, then an eye at the curtain.
        const goal = world.meets(it) && !(age > 1.1 && age < 3.6) ? 1 : 0
        it.level += Math.max(-dt * 4, Math.min(dt * 2, goal - it.level))
        if (who !== 'walker') return
        const reach = w / 2 - 5
        if (age < 4 || world.quiet > 0.9) {
          it.at += Math.max(-dt * 30, Math.min(dt * 30, 0 - it.at))
          return
        }
        // Up and down the room, with a stop now and then.
        if ((world.time * 0.31 + it.homeX * 0.01) % 1 < 0.3) return
        it.at += it.way * dt * 11
        if (Math.abs(it.at) > reach) it.way = -Math.sign(it.at)
      },
      light: (it) => (it.level > 0.1 ? { x: it.x, y: it.y - h / 2, radius: 62 * it.level } : null),
      paint(it, b, world, t) {
        const { ctx, d } = b
        const x = R(it.x) - w / 2
        const y = R(it.y) - h - 5
        const age = world.time - it.knocked
        d('#141a33', x, y, w, h)
        ctx.globalAlpha = it.level
        d('#c5653f', x, y, w, h)
        d('#ff994c', x, y + 2, w, h - 5)
        d('#ffc271', x + 3, y + 6, w - 6, h - 15)
        ctx.save()
        ctx.beginPath()
        ctx.rect(x, y, w, h)
        ctx.clip()
        if (shape) inhabitant(b, it, world, t, x + w / 2, y + h)
        ctx.restore()
        // Thin curtains, gathered at the sides.
        for (const u of [0, 2, 5]) {
          d('#ffdf9b', x + u, y, 1, h)
          d('#e07f4a', x + u + 1, y, 1, h)
          d('#ffdf9b', x + w - 1 - u, y, 1, h)
          d('#e07f4a', x + w - 2 - u, y, 1, h)
        }
        ctx.globalAlpha = 1
        if (who !== 'cat' && age > 1.9 && age < 3.5) {
          // Somebody is standing in the dark, looking out at her.
          const side = it.from < it.x ? -1 : 1
          const eye = x + w / 2 + side * (w / 2 - 8)
          const shut = age > 2.6 && age < 2.75
          if (!shut) for (const u of [-2, 2]) d(cream, eye + u, y + h * 0.42, 2, 2)
        }
        frame ??= sash(w, h)
        ctx.drawImage(frame, x - 7, y - 6)
        if (it.level > 0.1) emit(ctx, it.x, y + h / 2, 62, color, 0.8 * it.level)
      },
    },
  }

  function inhabitant(b, it, world, t, x, y) {
    const flip = who === 'walker' ? it.way < 0 : it.homeX % 2 === 0
    const bob = who === 'walker' ? 0 : !world.reduced && S(t * 1.1) > 0.4 ? 1 : 0
    const left = R(x + it.at) - 6
    const top = y - shape.length - (who === 'reader' ? 2 : 0) + bob
    for (const [j, row] of shape.entries())
      for (let i = 0; i < 12; i++)
        if (row[flip ? 11 - i : i] === 'H') b.d(j > 5 ? '#6b3346' : '#5a2c42', left + i, top + j)
    if (who === 'reader') {
      const page = (t * 0.23) % 1 < 0.08 && !world.reduced
      b.d('#fff3bb', left + (flip ? 9 : -2), top + 6 - (page ? 2 : 0), 4, page ? 3 : 2)
    }
    if (who === 'cat') {
      const tail = world.reduced ? 0 : R(2 * S(t * 1.3))
      b.line('#6b3346', left + (flip ? 2 : 9), y - 2, left + (flip ? -2 : 13), y - 6 + tail, 2)
    }
  }
}

function sash(w, h) {
  const image = canvas(w + 14, h + 14)
  const { d } = brush(image.getContext('2d'))
  const x = 7
  const y = 6
  /** @type {[number, string][]} */
  const rims = [
    [4, ink],
    [3, '#6d3746'],
    [1, '#30243c'],
  ]
  for (const [a, tone] of rims) {
    d(tone, x - a, y - a, a, h + 2 * a)
    d(tone, x + w, y - a, a, h + 2 * a)
    d(tone, x - a, y - a, w + 2 * a, a)
    d(tone, x - a, y + h, w + 2 * a, a)
  }
  d(peach, x - 3, y - 3, w + 6)
  d(rose, x - 3, y - 2, 1, h + 4)
  d('#4b2a3d', x + w / 2 - 1, y, 2, h)
  d('#4b2a3d', x, y + R(h * 0.4), w, 2)
  d(rose, x, y + R(h * 0.4), w)
  d(ink, x - 7, y + h + 2, w + 14, 6)
  d('#9f514b', x - 6, y + h + 3, w + 12, 3)
  d(peach, x - 6, y + h + 3, w + 12)
  return image
}
