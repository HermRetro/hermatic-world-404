import { emit } from '../../../../lighting/lights.js'
import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { mood, since, beat } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, sided, limb } from './art.js'

const body = [
  '......KKKKKKKK......',
  '....KKvvvvvvvvKK....',
  '...KvvYYvvvvYYvvK...',
  '..KvVVYYYVVYYYVVvK..',
  '.KVVVVVYYYYYYVVVVVK.',
  '.KVVVVVVVVVVVVVVVVK.',
  'KVVVKKKVVVVVVKKKVVVK',
  'KPVKCCKKVKKVKCCKKVPK',
  'KPVKCKKKVKKVKCKKKVPK',
  'KPPVKKKVVVVVVKKKVPPK',
  '.KPPVVVVKRRKVVVVPPK.',
  '..KPPPVVVKKVVVPPPK..',
  '...KKPPPPPPPPPPKK...',
  '.....KKKKKKKKKK.....',
]
const colors = { v: '#7d6a94' }
const awake = pose(body, { colors })
const shut = pose(
  [
    ...body.slice(0, 6),
    'KVVVVVVVVVVVVVVVVVVK',
    'KPVVVVVVVVVVVVVVVVPK',
    'KPVKKKKVVKKVKKKKVVPK',
    ...body.slice(9),
  ],
  { colors },
)

const kind = animal('spider', {
  layer: 2,
  // Whoever comes rushing at it. A leap straight up beside it is how one gets on.
  alarms: (h) => Math.abs(h.vx) > 110,
  box: (it) => ({
    left: Math.round(it.x) - 11,
    right: Math.round(it.x) + 11,
    top: Math.round(it.y) - 13,
    bottom: Math.round(it.y),
    ledge: true,
  }),
  start(it) {
    it.y = it.homeY + it.h + 2
    it.out = 0
    mood(it, 'up')
  },
  step(it, w, dt) {
    const load = w.load(it)
    const top = it.homeY + it.h + 2
    const bottom = it.homeY + it.drop
    if (beat(it, w, 8)) it.shone = w.lit(it.x, it.y - 7) > 0.3
    const upset = it.shone || it.fear > 0.5
    if (load) {
      // A guest! It waits a moment, bows and carries her up.
      if (!it.guest) it.guest = it.clock
      if (it.clock - it.guest > 0.5) move(it, w, top, 52 * dt)
    } else {
      it.guest = null
      if (upset) {
        mood(it, 'up')
        it.moodAt = it.clock
        move(it, w, top, 130 * dt)
      } else if (it.mood === 'up' && since(it) > 1.6) mood(it, 'down')
      else if (it.mood === 'down' && since(it) > 1.2) move(it, w, bottom, 34 * dt)
    }
    if (load) it.moodAt = it.clock
  },
  paint(it, b, w, t) {
    const y = Math.round(it.y)
    const x = Math.round(it.x)
    b.d('#c5b6b1', x, it.homeY - 2, 1, y - it.homeY - 10)
    for (let v = it.homeY + 9; v < y - 14; v += 17) b.d('#fff5d9', x, v, 1, 3)
    // Legs drawn in means it is not sure about this.
    const tucked = it.mood === 'up'
    for (const side of [-1, 1]) {
      const d = sided(b, it.x, it.y, side)
      for (let n = 0; n < 4; n++) {
        const sway = w.reduced ? 0 : Math.round(Math.sin(t * 2.2 + n * 1.3 + side) * 1.2)
        const u = tucked ? 11 + (n % 2) * 2 : 13 + n * 2
        const knee = tucked ? -14 + n * 3 : -17 + n * 4 + sway
        const foot = tucked ? knee + 6 : knee + 9 - (n === 0 ? 14 : 0)
        const far = tucked ? u - 4 : u + (n === 0 ? 1 : 3)
        limb(d, '#11172f', 7, -9 + n, u, knee, 2)
        limb(d, '#11172f', u, knee, far, foot, 2)
        d('#7d6a94', u, knee, 1, 2)
        d('#a45658', far, foot, 1, 1)
      }
    }
    ;(it.shone || blinks(it, t) ? shut : awake)(b, it.x, it.y, 1, it.dye)
  },
})

function move(it, w, y, step) {
  const next = it.y + Math.max(-step, Math.min(step, y - it.y))
  if (next !== it.y && !w.glide(it, it.x, next)) it.moodAt = it.clock
}

/**
 * A spider on its thread, to be hung from a roof; `drop` is how far below it hangs, in pixels. It comes
 * down only in the dark and in peace, and her weight on its back sends it slowly up again, with her:
 * a lift that hates lanterns. Light and noise make it fold its legs and climb away.
 */
export const spider = (options = {}) => ({
  kind,
  hang: true,
  w: 22,
  h: 14,
  drop: 96,
  shy: 56,
  ...options,
})

const net = animal('web', {
  layer: 2,
  start(it, w) {
    it.sag = 0
    it.speed = 0
    it.burnt = w.kept(it) ? 1 : 0
    if (it.burnt && it.sets) w.set(it.land, it.sets, true)
  },
  box: (it) => {
    if (it.burnt) return null
    if (it.upright) return { left: it.x - 3, right: it.x + 3, top: it.y - it.h, bottom: it.y }
    const top = Math.round(it.y + it.sag)
    return { left: it.x - it.w / 2, right: it.x + it.w / 2, top, bottom: top + 4, ledge: true }
  },
  bounds: (it) => ({
    left: it.x - it.w / 2,
    right: it.x + it.w / 2,
    top: it.y - (it.upright ? it.h : 4),
    bottom: it.y + (it.upright ? 0 : 6),
  }),
  cold: (it) => !it.burnt,
  kindle(it, w) {
    if (it.burnt) return false
    it.burnt = 0.01
    w.keep(it)
    if (it.sets) w.set(it.land, it.sets, true, true)
    return true
  },
  step(it, w, dt) {
    if (it.burnt >= 1) return
    if (it.burnt) {
      it.burnt = Math.min(1, it.burnt + dt * 1.4)
      if (w.ticks % 6 === 0)
        w.puff({
          x: it.x,
          y: it.y - (it.upright ? it.h / 2 : 0),
          wide: it.w / 2,
          tall: it.h / 2,
          count: 2,
          vy: -30,
          gravity: -20,
          colors: ['#ffcc87', '#e17c50', '#3a3656'],
          glow: true,
        })
      return
    }
    const h = w.hero
    if (!it.upright && h.ground === it) {
      if (h.impact > 60 || it.sag) it.speed = Math.max(it.speed, 90)
      h.impact = 0
      if (it.sag > 7) {
        h.vy = -it.force
        h.flung = true
        h.ground = null
        it.speed = -150
        w.noise('spring', it.x, it.y)
      }
    }
    if (it.upright && Math.abs(h.x - it.x) < 14 && h.against) it.speed = h.against * 40
    // The threads swing back by themselves.
    it.speed += (-it.sag * 420 - it.speed * 7) * dt
    it.sag += it.speed * dt
    if (h.ground === it && it.sag < 0) it.sag = 0
    if (Math.abs(it.sag) < 0.05 && Math.abs(it.speed) < 1) it.sag = it.speed = 0
  },
  paint(it, b, w, t) {
    if (it.burnt >= 1) return
    const tone = '#c5b6b1'
    const x = Math.round(it.x)
    const y = Math.round(it.y)
    if (it.upright) upright(it, b, x, y, tone)
    else lying(it, b, x, y, tone)
    if (it.burnt) emit(b.ctx, x, y - (it.upright ? it.h / 2 : 4), 60, warm, 1 - it.burnt)
  },
})

// Threads are drawn between points of a net that hangs, sags and burns from its middle.
const gone = (it, u) => it.burnt && Math.abs(u) < it.burnt * 1.05

function lying(it, b, x, y, tone) {
  const half = it.w / 2
  for (let i = -half; i < half; i++) {
    const u = i / half
    if (gone(it, u)) continue
    const bow = Math.round((it.sag + 3) * (1 - u * u))
    b.d('#fff5d9', x + i, y + bow - 3 + (it.sag > 1 ? 0 : 0), 1)
    b.d('#857d96', x + i, y + bow)
    if (i % 3 === 0) b.d('#857d96', x + i, y + Math.round(bow * 1.6) + 4)
    if (((i % 8) + 8) % 8 === 0)
      b.line('#857d96', x + i, y + bow - 2, x + i * 0.9, y + Math.round(bow * 1.6) + 4)
  }
  for (const side of [-1, 1]) {
    b.line(tone, x + side * half, y - 3, x + side * (half + 7), y - 12)
    b.line('#857d96', x + side * half, y, x + side * (half + 7), y + 8)
  }
}

function upright(it, b, x, y, tone) {
  const middle = y - it.h / 2
  const push = Math.round(it.sag)
  const spokes = 10
  const at = (n, r) => {
    const a = (n / spokes) * Math.PI * 2
    return [x + Math.cos(a) * (it.w / 2) * r + push * (1 - r), middle + Math.sin(a) * (it.h / 2) * r]
  }
  for (let n = 0; n < spokes; n++) {
    const from = Math.min(1, it.burnt * 1.1)
    b.line('#857d96', ...at(n, from), ...at(n, 1))
    for (const r of [0.28, 0.5, 0.74, 0.94]) {
      if (r < it.burnt) continue
      b.line(r > 0.6 ? '#857d96' : tone, ...at(n, r), ...at(n + 1, r))
    }
    if (n % 3 === 0 && !it.burnt) b.d('#fff5d9', ...at(n, 0.74))
  }
}

/**
 * A spider's web. Lying, `w` wide, it throws her up like a trampoline (`force` is the speed). With
 * `upright: true` it closes a passage `h` high. Any fire burns it for good and sets the signal `sets`.
 */
export const web = ({ upright = false, ...options } = {}) => ({
  kind: net,
  upright,
  w: upright ? 26 : 64,
  h: upright ? 48 : 8,
  force: 470,
  ...options,
})
