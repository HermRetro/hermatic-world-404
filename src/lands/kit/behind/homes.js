import { speck } from '../paint/raster.js'
import { airs } from './tones.js'
import { cog } from './built.js'
import { halo, once, poses, toward } from './marks.js'
import { behindOf, groundAt, seen, sound } from './stage.js'

// Somebody lives there. Windows, doors, a lamp that answers, a machine that
// does not like to be watched.
const R = Math.round
const S = Math.sin
const ink = '#0f1229'

// ---------------------------------------------------------------------------

/**
 * The lit windows of a `city` go dark one by one, ahead of her, the way she walks. When she has sat
 * still for a while, or after `lasts` seconds, they come back. With a `hint` one window stays lit all
 * along, the one in front of that place, and somebody stands in it. `on` has to be a layer with a
 * `city`.
 */
export function blackout({
  pace = 85,
  lasts = 50,
  air = airs.deep.mid,
  lamp = '#ffcc87',
  ...rest
} = {}) {
  return {
    act: {
      name: 'blackout',
      passes: true,
      fade: 0.3,
      lasts,
      begin(it, w) {
        it.from = it.to = behindOf(it, w, w.hero).x
        it.back = false
      },
      hold(it, w) {
        const { x } = behindOf(it, w, w.hero)
        it.from = x - 170
        it.to = x + 170
      },
      step(it, w, dt) {
        const { vx } = w.hero
        if (!it.back) {
          if (vx > 20) it.to += pace * dt
          if (vx < -20) it.from -= pace * dt
          if (it.age > lasts || (w.quiet >= 1 && it.to - it.from > 90 && !it.hint)) it.back = true
          return
        }
        const shut = Math.min(pace * 0.8 * dt, (it.to - it.from) / 2)
        it.from += shut
        it.to -= shut
        if (it.to - it.from < 1) it.over = true
      },
      paint(it, b, s) {
        const { art } = it.layer
        const goal = it.hint && behindOf(it, s.w, it.hint)
        let best = null
        let gap = 90
        for (let at = Math.floor(s.left / art.period) * art.period; at < s.right; at += art.period)
          for (const [n, one] of art.panes.entries()) {
            const x = at + one.u
            if (x < s.left - 6 || x > s.right) continue
            // Each has its own moment, a little before or after its neighbours.
            const stray = 80 * (speck(n, 6, 61) - 0.5)
            if (x < it.from + stray || x > it.to + stray) continue
            const y = s.foot + one.v
            b.d(air.shade, x, y, one.w, one.h)
            if (!goal) continue
            const away = Math.hypot(x - goal.x, y - goal.y)
            if (away < gap) {
              gap = away
              best = { x, y }
            }
          }
        if (best) awake(b, best.x, best.y, s)
      },
    },
    comes: { after: 2, rest: 80 },
    ...rest,
  }

  function awake({ ctx, d }, x, y, s) {
    halo(ctx, x + 3, y + 3, 24, lamp)
    d(ink, x - 2, y - 3, 10, 13)
    d(lamp, x - 1, y - 2, 8, 11)
    d('#fff3bb', x - 1, y - 2, 8, 2)
    d(ink, x + 1, y + 1, 4, 3)
    d(ink, x, y + 4, 6, 5)
    s.shine(x + 3, y + 3, 26, lamp, 0.7)
  }
}

// ---------------------------------------------------------------------------

/** Everything that hangs in a wall gets one: a thin house from its window down to the ground. */
function house({ d, rnd }, air, wide, high, roof) {
  const half = wide / 2
  for (let y = -high; y < 26; y++) {
    d(air.shade, -half, y, wide)
    d(air.body, -half + 1, y, wide * 0.68)
    if (rnd() < 0.85) d(air.rim, -half, y)
  }
  for (let y = -high + 4; y < 20; y += 7)
    for (let x = -half + (y % 2 ? 2 : 6); x < half - 5; x += 9)
      if (rnd() < 0.42) d(air.shade, x, y, 6, 1)
  for (let j = 0; j < roof; j++) {
    const w = (half + 6) * ((j + 3) / (roof + 2))
    d(air.shade, -w, -high - roof + j, 2 * w)
    d(j % 5 ? air.body : air.shade, -w + 1, -high - roof + j, 1.5 * w)
    if (rnd() < 0.8) d(air.rim, -w, -high - roof + j, 2)
  }
  d(air.shade, -half - 6, -high, wide + 12, 3)
  d(air.shade, half - 11, -high - roof + 1, 6, roof - 4)
  d(air.rim, half - 11, -high - roof + 1, 5)
}

/**
 * A narrow house with one lit window. A hand comes out and waters the plant on the sill, now and then;
 * the plant has grown a little every time she comes back, `grows` times, and then it is in flower. When
 * she sits still the hand waves. With a `hint` it points there instead. `high` is how far up the window
 * is.
 */
export function gardener({ grows = 4, high = 74, air = airs.dusk.mid, lamp = '#ffcc87', ...rest } = {}) {
  const wide = 40
  const own = once(wide + 20, high + 86, (b) => {
    b.ctx.translate((wide + 20) / 2, high + 60)
    house(b, air, wide, high + 26, 22)
    const { d } = b
    d(ink, -13, -high - 15, 26, 31)
    d(air.rim, -13, -high - 16, 25)
    d(lamp, -11, -high - 13, 22, 27)
    d('#fff3bb', -11, -high - 13, 22, 7)
    d('#d98a5c', -11, -high + 6, 22, 8)
    // A lamp and a shelf inside, a little curtain.
    d('#a8604f', -11, -high - 2, 7, 1)
    for (const [x, tall] of [
      [-10, 4],
      [-8, 5],
      [-6, 3],
    ])
      d('#8a4f4a', x, -high - 2 - tall, 1, tall)
    for (let y = 0; y < 14; y++)
      d('#c9735e', 10 - Math.max(0, 5 - y * 0.4), -high - 13 + y, 1 + Math.max(0, 5 - y * 0.4))
    d(ink, -16, -high + 15, 32, 4)
    d(air.rim, -16, -high + 15, 30)
  })
  const plant = poses(
    24,
    34,
    ({ d, line, disk }, n) => {
      d(ink, -4, -7, 9, 8)
      d('#a45658', -3, -6, 7, 6)
      d('#d9785f', -3, -6, 7, 1)
      const tall = 3 + n * 4
      line('#24485a', 0, -7, 1, -7 - tall)
      line('#3f7a79', 0, -7, 0, -7 - tall)
      for (let i = 0; i <= n; i++) {
        const side = i % 2 ? 1 : -1
        const y = -9 - i * 4
        d('#3f7a79', side > 0 ? 1 : -3, y, 3, 2)
        d('#63a78c', side > 0 ? 3 : -4, y - 1, 2, 1)
      }
      if (n < grows) return
      disk('#ed965b', 0, -9 - tall, 3)
      d('#fff3bb', -1, -10 - tall, 3, 3)
    },
    31,
  )
  const sip = 15
  return {
    act: {
      name: 'gardener',
      visits: () => grows + 1,
      start(it) {
        it.arm = it.tilt = it.idle = 0
        it.time = 4
      },
      hold(it, w, dt) {
        it.arm = toward(it.arm, 1, dt)
        it.idle = w.quiet >= 1 ? 1 : 0
      },
      step(it, w, dt) {
        it.idle = toward(it.idle, w.quiet >= 1 ? 1 : 0, dt * 1.5)
        if (it.idle === 0) it.time += dt
        const now = it.time % sip
        const pours = now > 2 && now < 6 && it.idle === 0
        it.arm = toward(it.arm, it.idle > 0 || (now > 1 && now < 7) ? 1 : 0, dt * 1.6)
        it.tilt = toward(it.tilt, pours && it.arm === 1 ? 1 : 0, dt * 2)
      },
      paint(it, { ctx, d, line }, s) {
        const x = R(it.x)
        const foot = R(groundAt(it, it.x))
        const sill = foot - high + 15
        ctx.drawImage(own(), x - (wide + 20) / 2, foot - high - 60)
        s.shine(x, foot - high, 34, lamp, 0.6)
        halo(ctx, x, foot - high, 30, lamp)
        plant(ctx, x - 6, sill, Math.max(0, Math.min(grows, it.visits - 1)))
        if (it.arm <= 0) return
        const reach = R((1 - it.arm) * 14)
        const hx = x + 5 + reach
        const free = it.idle > 0.5 || s.w.reduced
        if (free) {
          // Out of the window: a wave, or a finger that means it.
          const way = it.hint ? Math.sign(behindOf(it, s.w, it.hint).x - x) || 1 : 1
          const up = it.hint ? 2 : 9 + R(1.6 * S(s.t * 5))
          const from = x + way * 10
          line('#5b3142', from, sill - 4, from + way * 9, sill - 4 - up * 0.6, 4)
          line('#8a4a56', from, sill - 5, from + way * 9, sill - 5 - up * 0.6, 2)
          d(ink, from + way * 11 - 2, sill - 8 - up, 5, 6)
          d('#f0c4a0', from + way * 11 - 1, sill - 7 - up, 3, 4)
          if (it.hint) d('#f0c4a0', from + way * 13, sill - 6 - up, 4 * way, 1)
          return
        }
        if (hx > x + 16) return
        // Sleeve, hand, can. The can leans over and a thread of water runs into the pot.
        const lean = R(it.tilt * 3)
        d('#5b3142', hx + 3, sill - 13, x + 11 - hx - 3, 5)
        d('#8a4a56', hx + 3, sill - 13, x + 11 - hx - 3, 1)
        d('#f0c4a0', hx + 1, sill - 13, 3, 3)
        d(ink, hx - 4, sill - 13 + lean, 7, 6)
        d('#5f8ea0', hx - 3, sill - 12 + lean, 5, 4)
        line('#5f8ea0', hx - 4, sill - 10 + lean, hx - 8, sill - 13 + lean * 2)
        if (it.tilt < 1) return
        for (let n = 0; n < 3; n++) {
          const fall = (s.t * 2 + n / 3) % 1
          d('#bfe6ea', hx - 9 - fall * 2, sill - 7 + fall * 5, 1, 2)
        }
      },
    },
    ...rest,
  }
}

// ---------------------------------------------------------------------------

/**
 * A door far away, open a little more each time she comes back. After `stages` visits it stands wide
 * open with somebody in it, who looks, and at that moment `sets` is set.
 */
export function door({ stages = 4, air = airs.dusk.mid, lamp = '#ffcc87', ...rest } = {}) {
  const w = 30
  const h = 46
  const arch = (y) => (y > w / 2 ? w / 2 : Math.sqrt((w / 2) ** 2 - (w / 2 - y) ** 2))
  const show = poses(
    150,
    132,
    (b, n) => {
      const { d, rnd } = b
      // The rock it is let into, and three steps.
      for (let x = -62; x < 62; x++) {
        const top = 82 * Math.sqrt(1 - (x / 64) ** 2) ** 0.7 + 4 * S(x * 0.2) + 2 * S(x * 0.53)
        // It goes down into the hill, deepest in the middle.
        const root = 24 * Math.sqrt(1 - (x / 64) ** 2) + 2 * S(x * 0.31)
        d(air.body, x, 0, 1, root)
        d(air.shade, x, -top, 1, top + 4 + 3 * S(x * 0.4))
        d(air.body, x, -top, 1, x < 18 ? top * (0.8 + 0.1 * S(x * 0.3)) : 9 + 3 * S(x * 0.4))
        if (rnd() < 0.85) d(air.rim, x, -top, 1, x < 0 ? 2 : 1)
      }
      for (const [i, j] of [
        [-46, -30],
        [-38, -52],
        [30, -44],
        [38, -22],
        [-30, -70],
      ])
        d(air.shade, i, j, 11 + rnd() * 8, 2)
      for (let y = -h - 5; y < 0; y++) {
        const r = Math.min(
          w / 2 + 5,
          Math.sqrt(Math.max(0, (w / 2 + 5) ** 2 - Math.max(0, w / 2 - y - h) ** 2)),
        )
        d(ink, -r, y, 2 * r)
        d(y % 9 ? air.rim : air.shade, -r + 1, y, 3)
        d(y % 9 ? air.body : air.shade, r - 4, y, 3)
      }
      for (let i = 0; i < 3; i++) {
        d(air.body, -w / 2 - 5 - i * 4, i * 3, w + 10 + i * 8, 3)
        d(air.rim, -w / 2 - 5 - i * 4, i * 3, w + 8 + i * 8)
      }
      const gap = Math.round((w * n) / stages)
      for (let y = 0; y < h; y++) {
        const r = R(arch(y))
        for (let x = -r; x < r; x++) {
          if (x < -w / 2 + gap) d(y < 12 ? '#fff3bb' : lamp, x, y - h)
          else d((x + 40) % 7 === 0 ? ink : '#54344a', x, y - h)
        }
        // The leaf seen from its edge.
        const edge = -w / 2 + gap
        if (n && edge < r && edge > -r) d('#a8604f', edge, y - h, 2)
      }
      if (n < stages) {
        d(air.rim, Math.min(w / 2 - 4, 8), -h / 2, 2, 3)
        for (const v of [-h + 14, -10]) if (gap < w / 2) d(ink, gap - w / 2 + 2, v, w / 2 - gap + 8, 2)
        return
      }
      // Whoever lives here has come to the door.
      b.disk(ink, 0, -23, 4)
      for (let y = -20; y < 0; y++) d(ink, -4 - (y + 20) * 0.12, y, 9 + (y + 20) * 0.24)
      d(lamp, -2, -24)
      d(lamp, 1, -24)
    },
    96,
  )
  return {
    act: {
      name: 'door',
      visits: () => stages + 1,
      start(it) {
        it.stage = 0
      },
      step(it, world) {
        if (!it.near) return
        const stage = Math.min(stages, it.visits - 1)
        if (stage > it.stage && it.stage) sound(it, world, 'creak', { volume: 0.7 })
        it.stage = Math.max(it.stage, stage)
        it.done = it.stage === stages
      },
      paint(it, { ctx, d }, s) {
        const x = R(it.x)
        const foot = R(groundAt(it, it.x)) - 6
        const u = it.stage / stages
        const middle = x - 15 + 15 * u
        show(ctx, x, foot, it.stage)
        if (!u) return
        // On the rock round it, not over whoever stands in it.
        d(lamp + '2a', x - 23, foot - 40, 4, 42)
        if (u > 0.6) d(lamp + '2a', x + 19, foot - 40, 4, 42)
        // The light it lets out lies on the steps and on the ground before them.
        const wide = 30 * u
        for (let j = 0; j < 20; j++)
          d(lamp + (j < 9 ? '3a' : '1e'), x - 15 - j * 1.1, foot + j, wide + j * 1.6)
        s.shine(middle, foot - 22, 16 + 28 * u, lamp, 0.4 + 0.4 * u)
      },
    },
    ...rest,
  }
}

// ---------------------------------------------------------------------------

const claps = new Set(['thud', 'knock', 'bell', 'crack', 'pop', 'whistle', 'splash'])
const dot = 0.42

/**
 * A little watch house with a lamp. Whoever is in it answers: as often as something sounded near her,
 * so often the lamp blinks, a moment later. After an answer of exactly `count` it is satisfied, stays
 * lit and `sets` is set. With a `hint` its beam swings there while she sits still. `high` is how tall
 * the house is.
 */
export function signaller({
  count = 0,
  high = 52,
  air = airs.dusk.mid,
  lamp = '#ffe08a',
  ...rest
} = {}) {
  const own = once(60, high + 50, (b) => {
    b.ctx.translate(30, high + 34)
    house(b, air, 18, high - 16, 0)
    const { d } = b
    d(ink, -13, -high + 14, 27, 4)
    d(air.rim, -13, -high + 14, 25)
    d(ink, -9, -high - 4, 19, 19)
    for (const x of [-9, -1, 8]) d(air.body, x, -high - 3, 2, 17)
    for (let j = 0; j < 10; j++) d(air.shade, -1 - j * 1.35, -high - 14 + j, 3 + j * 2.7)
    d(air.rim, -13, -high - 5, 14)
    d(ink, 0, -high - 20, 1, 7)
    for (let y = -high + 20; y < 0; y += 5) d(air.shade, -4, y, 7, 2)
  })
  return {
    act: {
      name: 'signaller',
      start(it, w) {
        it.heard = it.asked = 0
        it.clock = 0
        it.beam = 0
        it.happy = w.kept(it)
        it.keeps = true
      },
      hear(it, name) {
        if (!claps.has(name) || it.asked) return
        it.heard = Math.min(9, it.heard + 1)
        it.clock = 0
      },
      step(it, w, dt) {
        it.beam = toward(it.beam, it.hint && w.quiet >= 1 ? 1 : 0, dt * 0.7)
        it.clock += dt
        if (it.heard && it.clock > 1.3) {
          it.asked = it.heard
          it.heard = it.clock = 0
        }
        // On, off, on, off: long enough to be counted.
        if (!it.asked || it.clock < it.asked * 2 * dot + 0.6) return
        if (count && it.asked === count) it.happy = it.done = true
        it.asked = 0
      },
      lit: (it) =>
        it.asked
          ? it.clock < it.asked * 2 * dot && Math.floor(it.clock / dot) % 2 === 0
          : it.happy || it.beam > 0,
      paint(it, { ctx, d }, s) {
        const x = R(it.x)
        const foot = R(groundAt(it, it.x))
        const y = foot - high + 5
        ctx.drawImage(own(), x - 30, foot - high - 34)
        d('#4d3b3a', x - 4, y - 5, 9, 8)
        if (!this.lit(it)) return d('#8d6a4a', x - 1, y - 2, 3, 3)
        if (it.beam > 0) {
          const goal = behindOf(it, s.w, it.hint)
          const far = Math.min(260, Math.hypot(goal.x - x, goal.y - y)) * it.beam
          const a = Math.atan2(goal.y - y, goal.x - x)
          for (let j = 8; j < far; j += 3)
            d(
              lamp + (j < far * 0.6 ? '30' : '18'),
              x + Math.cos(a) * j - 2,
              y + S(a) * j - 2 - j * 0.05,
              3,
              4 + j * 0.1,
            )
        }
        halo(ctx, x, y - 1, 26, lamp)
        d(lamp, x - 4, y - 5, 9, 8)
        d('#fff3bb', x - 2, y - 4, 5, 5)
        s.shine(x, y, 38, lamp, 0.9)
      },
    },
    ...rest,
  }
}

// ---------------------------------------------------------------------------

/**
 * A machine that only runs while she looks the other way. The moment she turns round it stands still and
 * pretends. Its gauge creeps up; after `need` seconds of not being watched it is finished: it whistles,
 * its lamp stays on for good and `sets` is set.
 */
export function shyworks({ need = 24, air = airs.ember.mid, lamp = '#ffb46b', ...rest } = {}) {
  const large = cog(30, air)
  const little = cog(17, air)
  const frame = once(190, 130, (b) => {
    b.ctx.translate(95, 122)
    const { d, disk, line } = b
    d(air.shade, -80, -5, 160, 12)
    d(air.rim, -80, -5, 158)
    // Boiler with its chimney on the right, a trestle for the wheels on the left.
    d(air.shade, 22, -62, 46, 58)
    d(air.body, 22, -62, 31, 58)
    disk(air.shade, 45, -62, 23, 9)
    disk(air.body, 42, -61, 19, 7)
    for (const y of [-52, -14]) {
      d(air.rim, 21, y, 48, 1)
      d(air.shade, 21, y + 1, 48, 3)
      for (let x = 24; x < 68; x += 6) d(air.rim, x, y + 1)
    }
    d(air.shade, 50, -104, 13, 40)
    d(air.body, 50, -104, 8, 40)
    d(air.rim, 47, -106, 18, 2)
    d(air.shade, 47, -104, 19, 3)
    d(ink, 28, -30, 16, 14)
    for (const x of [-52, 0]) {
      line(air.shade, x, -44, x - 13, -5, 5)
      line(air.shade, x, -44, x + 13, -5, 5)
      line(air.rim, x - 1, -44, x - 14, -5)
    }
    d(air.shade, -76, -5, 4, -60)
  })
  return {
    act: {
      name: 'shyworks',
      start(it, w) {
        it.done = it.told = w.kept(it)
        it.keeps = true
        it.gauge = it.done ? 1 : 0
        it.run = it.turned = 0
        it.startled = 9
      },
      hold(it, w, dt) {
        this.work(it, w, dt)
      },
      work(it, w, dt) {
        const { x } = seen(it, w)
        const alone = it.near && !it.done && x * w.hero.dir < -20
        if (!alone && it.run > 0.5 && !it.done) {
          sound(it, w, 'clank', { volume: 0.7 })
          it.startled = 0
        }
        // It starts carefully and stops at once.
        it.run = alone ? Math.min(1, it.run + dt * 0.8) : 0
        it.startled += dt
        it.gauge = Math.min(1, it.gauge + (it.run * dt) / need)
        if (it.gauge < 1 || it.done) return
        it.done = true
        sound(it, w, 'whistle', { range: 1600 })
      },
      step(it, w, dt) {
        this.work(it, w, dt)
        const before = Math.floor(it.turned)
        it.turned += dt * 1.5 * (it.done ? 0.5 : it.run)
        if (Math.floor(it.turned) !== before && it.near) sound(it, w, 'gears', { volume: 0.5 })
      },
      paint(it, b, s) {
        const { ctx, d, disk, line } = b
        const x = R(it.x)
        const foot = R(groundAt(it, it.x)) - 3
        const hot = it.run > 0 || it.done
        const n = Math.floor(it.turned * 8)
        const step = (k) => ((k % 8) + 8) % 8
        ctx.drawImage(frame(), x - 95, foot - 122)
        // What is caught in the middle of a move shivers once and is quiet.
        const caught = !s.w.reduced && it.startled < 0.3 ? 1 : 0
        const y = foot - 44 - caught
        const crank = it.turned * 0.8
        const px = x - 52 + 19 * Math.cos(crank)
        const py = y + 19 * S(crank)
        large(ctx, x - 52, y, step(n))
        little(ctx, x, y, step(-n * 2))
        const rod = x + 24 + 5 * Math.cos(crank)
        line(air.shade, px, py, rod, foot - 38, 4)
        line(air.rim, px, py - 1, rod, foot - 39, 1)
        disk(air.rim, px, py, 2)
        // The fire door, the gauge, the lamp on top.
        d(hot ? lamp : '#4d3040', x + 30, foot - 28, 12, 10)
        if (hot) {
          d('#fff3bb', x + 32, foot - 24 - (n % 2), 7, 4)
          halo(ctx, x + 36, foot - 24, 22, lamp)
          s.shine(x + 36, foot - 24, 34, lamp, 0.7)
        }
        disk(ink, x + 45, foot - 40, 7)
        disk('#e7c9a0', x + 45, foot - 40, 5)
        const a = Math.PI * (0.85 + 1.3 * it.gauge)
        line(ink, x + 45, foot - 40, x + 45 + 4 * Math.cos(a), foot - 40 + 4 * S(a))
        if (it.done) {
          halo(ctx, x - 26, foot - 62, 16, lamp)
          s.shine(x - 26, foot - 62, 22, lamp, 0.6)
        }
        d(ink, x - 29, foot - 67, 7, 9)
        d(ink, x - 27, foot - 59, 3, 18)
        d(it.done ? '#fff3bb' : '#5d3a55', x - 28, foot - 65, 5, 6)
        // Smoke that was already out cannot be taken back.
        const smoke = hot ? 1 : Math.max(0, 1 - it.startled / 2.5)
        for (let k = 0; k < 6 && smoke > 0; k++) {
          const age = hot ? (it.turned * 0.4 + k / 6) % 1 : Math.min(1, k / 6 + it.startled * 0.1)
          const tone = age * (2 - smoke) < 0.5 ? '77' : '33'
          disk(
            air.rim + tone,
            x + 56 + age * 16 + 3 * S(k * 2 + age * 5),
            foot - 110 - age * 34,
            4 + age * 7,
            3 + age * 4,
          )
        }
      },
    },
    ...rest,
  }
}
