import { halo, limb, once, poses, smooth, stamp } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, groundAt, seen, sound } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'
import { fogOver } from '../parts/sight.js'
import { mid } from './air.js'

const R = Math.round
const S = Math.sin
const loud = ['thud', 'bell', 'crack', 'roar', 'splash', 'whistle']
const X = (col) => -8400 + col * 16

// ---- the island

// An island with a hut and one lit window drifts down the lake. It breathes.
const long = 310
const back = (x) => {
  const u = x / long
  return 62 - 30 * S(Math.PI * Math.min(1, u * 1.04)) ** 0.7 - 13 * Math.exp(-(((u - 0.7) / 0.13) ** 2))
}
const isle = once(long, 90, (b) => {
  const { d, rnd } = b
  for (let x = 2; x < long - 2; x++) {
    const y = R(back(x))
    d(mid.shade, x, y, 1, 88 - y)
    d(mid.body, x, y, 1, 11)
    d(rnd() < 0.7 ? '#6f8a5e' : mid.rim, x, y, 1, 2)
    if (rnd() < 0.3) d('#4f6b5c', x, y - 3 - rnd() * 7, 1, 8)
  }
  // Along its flank, in rows, are what might be ledges.
  for (let row = 0; row < 4; row++)
    for (let x = 30 + row * 9; x < long - 40; x += 17) d(mid.rim, x, back(x) + 15 + row * 6, 9, 1)
  for (const [x, tall, lean] of [
    [62, 44, -12],
    [84, 28, 8],
    [246, 36, 15],
  ])
    for (const [n, tone] of [mid.shade, mid.rim].entries()) {
      const [r, dx] = [3 - 2 * n, -n]
      const y = back(x)
      limb(b, tone, [
        [x + dx, y + 3, r],
        [x + lean * 0.4 + dx, y - tall * 0.6, r * 0.7],
        [x + lean + dx, y - tall, 0.7],
      ])
      limb(b, tone, [
        [x + lean * 0.4 + dx, y - tall * 0.55, r * 0.5],
        [x - lean * 0.5 + dx, y - tall * 0.8, 0.7],
      ])
    }
  const foot = R(back(158)) + 1
  d('#1b2a3a', 141, foot - 21, 35, 23)
  d('#3a3b50', 142, foot - 20, 33, 21)
  for (let n = 0; n < 12; n++)
    d(n ? '#4d4259' : '#8d6f74', 151 - n * 1.3, foot - 32 + n, 15 + n * 2.6, 1)
  d('#1b2a3a', 168, foot - 38, 5, 12)
  d('#1b2a3a', 146, foot - 13, 8, 14)
})
const island = {
  name: 'island',
  large: true,
  passes: true,
  fade: 4,
  lasts: 16,
  begin(it, w) {
    it.x = alongOf(it, w) * it.layer.rate + (w.reduced ? 20 : 480)
    it.sunk = it.fright = 0
  },
  hear(it, name, w) {
    if (!loud.includes(name) || it.fright) return
    it.fright = 1
    sound(it, w, 'great-breath', { volume: 0.7 })
  },
  hold() {},
  step(it, w, dt) {
    it.x -= 11 * dt
    // Once it has gone down it does not come up again that night.
    it.sunk = toward(it.sunk, it.fright, dt * 0.13)
    if (it.sunk === 1 || seen(it, w).x < -500) it.over = true
  },
  paint(it, b, s) {
    const { ctx, d } = b
    const { t } = s
    const line = R(groundAt(it, it.x)) + 24
    const breath = R(2 * S(t * 0.7))
    const y = line - 66 - breath + R(92 * smooth(it.sunk))
    ctx.save()
    ctx.beginPath()
    ctx.rect(it.x - 200, line - 130, 400, 130)
    ctx.clip()
    ctx.drawImage(isle(), R(it.x) - long / 2, y)
    ctx.restore()
    // The window goes under still lit, and is seen a good while down there.
    const [u, v] = [R(it.x) - long / 2 + 160, y + R(back(158)) - 13]
    const under = v > line
    if (!under || v < line + 34) {
      d(under ? '#8fae8a' : '#ffcc87', u, v, 8, 8)
      if (!under) d('#fff3bb', u + 1, v + 1, 3, 3)
      d(mid.shade, u + 4, v, 1, 8)
      halo(ctx, u + 4, v + 4, 17, under ? '#8fae8a' : '#ffcc87')
      s.shine(u + 4, v + 4, 26, '#ffcc87', under ? 0.3 : 0.8)
    }
    for (let n = 0; n < 9; n++) {
      const from = it.x - 170 + n * 38 + 9 * S(t * 0.4 + n)
      d(n % 2 ? mid.mist : mid.rim, from, line + (n % 3) * 3, 26, 1)
    }
    if (it.sunk > 0.1 && it.sunk < 1)
      for (let n = 0; n < 8; n++) d(mid.mist, it.x - 90 + n * 25 + 6 * S(t * 3 + n * 2), line - 2, 3, 2)
  },
}

// ---- boats for a candle

// One for each evening she has been here, up to nine. The farthest lies over the wheel. They turn their bows to
// anybody with a light.
const candles = {
  name: 'candles',
  start(it) {
    it.lit = 0
    it.turned = 0
  },
  hold(it, w) {
    this.step(it, w, 1)
  },
  step(it, w, dt) {
    const hour = w.hour()
    it.many = Math.min(9, Math.max(1, w.visits(it.land.id)))
    it.lit = toward(it.lit, hour >= 20 || hour < 1.5 ? 1 : 0, dt * 0.2)
    const carries = w.gear.tools.stick.lit || !!w.carried?.lit
    it.turned = toward(it.turned, carries ? 1 : 0, dt * 0.4)
  },
  paint(it, { ctx, d }, s) {
    if (!it.lit) return
    const { t } = s
    for (let n = 0; n < it.many; n++) {
      if (it.lit * it.many < n) break
      const x = R(it.x - 170 + ((n * 137) % 340) + 7 * S(t * 0.21 + n * 2.1))
      const y = R(it.y + ((n * 5) % 4) * 4 + 1.4 * S(t * 0.8 + n))
      const way = it.turned > n / 9 ? Math.sign(s.w.hero.x * it.layer.rate - x) || 1 : n % 2 ? 1 : -1
      d('#0f1a2a', x - 6, y - 2, 12, 2)
      d('#6f8a5e', x - 7, y - 3, 14, 1)
      d('#a9b27a', x + (way > 0 ? 6 : -8), y - 5, 2, 3)
      d('#fff3bb', x, y - 7, 1, 4)
      d('#ffcc87', x, y - 9 + (Math.floor(t * 3 + n) % 2), 1, 2)
      halo(ctx, x, y - 8, 9, '#ffcc87')
      for (let v = 0; v < 3; v++)
        d(v % 2 ? '#7a6a58' : '#d9b27a', x - 1 + R(S(t * 1.7 + v)), y + 1 + v * 3, 3, 1)
      s.shine(x, y - 8, 18, '#ffcc87', 0.5 * it.lit)
    }
  },
}

// ---- geese

const goose = poses(
  30,
  20,
  (b, n) => {
    const inks = { K: '#223242', g: '#566a6d', w: '#a9b7a8', o: '#c9905a' }
    const rows = [
      // two with wings, and two that sit
      [
        '....gg........',
        '....ggg.......',
        '...gggg.......',
        '..wggggg...KKo',
        'KgwwwwwgKKKK..',
        '..wwwww.......',
      ],
      [
        '..............',
        '...........KKo',
        'KgwwwwwgKKKK..',
        '..wgggww......',
        '..ggggg.......',
        '...ggg........',
      ],
      ['..........KKo.', '..........K...', '.........KK...', 'KgwwwgggKK....', '.wwwwwwww.....'],
      ['..............', '..............', '........K.....', 'KgwwwgggKKKo..', '.wwwwwwww.....'],
    ][n]
    stamp(b, rows, inks, -7, -rows.length)
  },
  14,
)
const flock = 20
const geese = {
  name: 'geese',
  large: true,
  fade: 0.4,
  lasts: 14,
  begin(it) {
    it.phase = 'come'
    it.at = 0
    it.birds = Array.from({ length: flock }, (_, n) => {
      const side = n % 2 ? 1 : -1
      const row = (n + 1) >> 1
      return {
        // In a wedge in the air, and strewn about on the fog.
        dx: -row * 15,
        dy: side * row * 6,
        seat: (speck(n, 1, 61) - 0.5) * 300,
        low: speck(n, 2, 61) * 15,
        late: row * 0.24,
      }
    })
  },
  hear(it, name) {
    if (loud.includes(name) && it.phase === 'sit') it.scared = true
  },
  hold(it) {
    it.phase = 'sit'
    it.at = 5
  },
  step(it, w, dt) {
    const before = it.at
    it.at += dt
    if (it.phase === 'come' && Math.floor(before / 1.3) !== Math.floor(it.at / 1.3))
      sound(it, w, 'goose', { volume: 0.35, note: Math.floor(it.at) % 3 })
    if (it.phase === 'come' && it.at > 11) go(it, 'sit')
    else if (it.phase === 'sit' && (it.scared || it.at > 45)) {
      go(it, 'leave')
      sound(it, w, 'goose', { volume: 0.6 })
      it.scared = false
    } else if (it.phase === 'leave' && it.at > 11) it.over = true
  },
  paint(it, { ctx, d }, s) {
    const { t } = s
    const y0 = it.y
    // What they take for water.
    for (let n = 0; n < 10; n++) {
      const from = it.x - 190 + n * 38 + 6 * S(t * 0.3 + n * 1.7)
      d(n % 2 ? '#82948c' : '#6f8386', from, y0 + ((n * 7) % 17), 46, 2)
    }
    for (const [n, one] of it.birds.entries()) {
      const seat = [it.x + one.seat, y0 + one.low]
      const flap = Math.floor(t * 5 + n * 0.7) % 2
      if (it.phase === 'sit') {
        const dips = (t * 0.2 + n * 0.37) % 1 < 0.12
        goose(ctx, seat[0], seat[1] + R(S(t * 0.9 + n)), dips ? 3 : 2, n % 3 === 0)
        d('#b3bfa9', seat[0] - 9, seat[1] + 1, 18, 1)
        continue
      }
      const u = smooth((it.at - one.late) / 8)
      if (it.phase === 'come') {
        const x = -430 + one.dx + (seat[0] - it.x + 430 - one.dx) * u + it.x
        const y = y0 - 150 + one.dy + (seat[1] - y0 + 150 - one.dy) * u ** 1.6
        goose(ctx, x, y, u >= 1 ? 2 : u > 0.86 ? 0 : flap)
        // Long bright scratches where they come down, as on any lake.
        if (u > 0.93) d('#dfe5cf', seat[0] - 28 * (1.0 - u) * 14, seat[1] + 1, 26, 1)
      } else {
        const v = Math.max(0, it.at - one.late * 0.4)
        goose(ctx, seat[0] + v * v * 5 + v * 16, seat[1] - v * v * 2.6 - v * 9, v > 0.05 ? flap : 2)
      }
    }
  },
}
const go = (it, phase) => Object.assign(it, { phase, at: 0 })

// ---- a row of lamps under the far shore

// The evening before the fair comes back one row of lamps goes on and off under the lake, and somebody plays behind
// glass. When she plays something herself it is quiet, and then takes up her last two notes.
const waltz = [0, 4, 4, 2, 5, 5, 1, 4, 4, 0, 3, 3]
const music = {
  name: 'music',
  start(it) {
    it.beat = 0
    it.lit = 0
    it.heard = []
    it.hush = 0
  },
  hold(it, w, dt) {
    this.step(it, w, dt)
  },
  step(it, w, dt) {
    const hour = w.hour()
    const on = !w.on(it.land, 'fair') && (hour >= 21 || hour < 4)
    it.lit = toward(it.lit, on ? 1 : 0, dt * 0.3)
    if (!on || !it.near) return
    const last = w.notes.at(-1)
    if (last && last !== it.last && w.time - last.at < 0.1) {
      it.last = last
      it.heard = [...it.heard, last.note].slice(-2)
      it.hush = 3.2
    }
    const was = it.hush
    it.hush = Math.max(0, it.hush - dt)
    const beat = Math.floor(w.time / 0.42)
    if (beat === it.beat) return
    it.beat = beat
    if (it.hush > 0) return
    if (was > 0 || it.heard.length) {
      const note = it.heard.shift()
      if (note !== undefined) return sound(it, w, 'muffled', { note, volume: 0.5 })
    }
    // It stops for whole bars and thinks.
    if (beat % 36 < 24)
      sound(it, w, 'muffled', { note: waltz[beat % 12], volume: beat % 3 ? 0.16 : 0.3 })
  },
  paint(it, { ctx, d }, s) {
    if (!it.lit) return
    const beat = s.w.reduced ? 0 : Math.floor(s.t / 0.84)
    for (let n = 0; n < 13; n++) {
      const x = R(it.x - 132 + n * 22)
      const y = R(it.y + 9 * S((n / 12) * Math.PI))
      const lit = (n + beat) % 4 < 2 && it.hush === 0
      d('#16303c', x - 1, y - 1, 4, 5)
      d(lit ? '#a9cfa4' : '#2c5560', x, y, 2, 3)
      if (!lit) continue
      halo(ctx, x, y + 1, 7, '#a9cfa4')
      s.shine(x, y + 1, 14, '#a9cfa4', 0.4 * it.lit)
    }
  },
}

const lake = ['the halt', 'the long water', 'the long pier']
export const lakeFolk = [
  {
    act: island,
    on: 'mist',
    id: 'island',
    rooms: [...lake, 'the top of the Needle', 'the nest'],
    comes: { hour: [20.5, 5], after: 6, chance: 0.33, rest: 240 },
  },
  { act: candles, on: 'banks', id: 'candles', x: X(199), y: 206 },
  { act: music, on: 'banks', id: 'glass-music', x: X(190), y: 222 },
  {
    act: geese,
    on: 'mist',
    id: 'geese',
    x: X(186),
    y: 112,
    rooms: [...lake, 'the top of the Needle', 'the nest', 'the still water'],
    comes: {
      when: (w, { land }) => {
        const fog = fogOver(land)
        return fog < 0.6 && ((w.hour() >= 5 && w.hour() < 9) || fog > 0.15)
      },
      after: 5,
      rest: 300,
    },
  },
]
