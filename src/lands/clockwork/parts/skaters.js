import { pose } from '../../kit/parts/creatures/art.js'
import { floorUnder } from '../../kit/parts/movers/machinery.js'

// Seven mice in knitted caps. They sit on the bank with their skates on and wait for the pool to freeze, and one has
// brought a chair. Once the boiler burns and the shutter is shut they are in the warm water up to their necks.
const R = Math.round
const caps = [
  ['#9f514b', '#fff3bb'],
  ['#4fa088', '#fff3bb'],
  ['#d98a52', '#9f514b'],
  ['#8fc4e0', '#e4f1ea'],
  ['#c57351', '#e4f1ea'],
  ['#605878', '#ffcc87'],
  ['#ffcc87', '#4fa088'],
].map(([c, d]) => ({ c, d }))
const colors = { c: '#9f514b', d: '#fff3bb', m: '#b89a8c', n: '#8a6a66', i: '#e4f1ea' }

const sits = pose(
  [
    '....KdK.....',
    '...KcccK....',
    '..KcccccK...',
    '.KKdddddKK..',
    '.KmKmmmmmK..',
    '..KmmmKmmsK.',
    '..KmmmmmmK..',
    '.KmmmmmKK...',
    'KmmmmmmmK...',
    'KnmmmmmmKKK.',
    'KKnnnnKKnnK.',
    '..KKKK.iiii.',
  ],
  { colors },
)
const glides = [
  [
    '....KdK.....',
    '...KcccK....',
    '..KcccccK...',
    '.KKdddddKK..',
    '.KmKmmmmmK..',
    '..KmmmKmmsK.',
    '..KmmmmmmK..',
    '..KmmmmKmK..',
    '.KmmmmmKK...',
    '.KnmmmmK....',
    'KnKKKnK.....',
    'iiii.iiii...',
  ],
  [
    '....KdK.....',
    '...KcccK....',
    '..KcccccK...',
    '.KKdddddKK..',
    '.KmKmmmmmK..',
    '..KmmmKmmsK.',
    '..KmmmmmmK..',
    '..KmmmmKmK..',
    '.KmmmmmKK...',
    '.KnmmmmK....',
    '..KnKKnK....',
    '..iiiiiiii..',
  ],
].map((rows) => pose(rows, { colors }))
const falls = pose(
  [
    '..............',
    '.KK.......KKi.',
    'KccKKKKK.KnKi.',
    'dccdmmmmKnnK.i',
    'KccdKmmmmmmKi.',
    'KccdmmmmmmnK.i',
    '.KKKKKKKKKK...',
  ],
  { colors },
)
const chair = pose(
  [
    'K.......',
    'KK......',
    'dK......',
    'dK......',
    'dKKKKKK.',
    'dddddddK',
    'dK...KdK',
    'dK...KdK',
    'KK...KKK',
  ],
  { colors: { d: '#d98a52' } },
)

// Where each waits, how wide and how fast it skates, and where the middle of its way is.
const mice = [
  { off: -11, mid: 40, wide: 26, pace: 3.4 },
  { off: -23, mid: 96, wide: 66, pace: 5.6 },
  { off: -36, mid: 70, wide: 40, pace: 4.3 },
  { off: -49, mid: 128, wide: 52, pace: 4.9, chair: true },
  { off: -63, mid: 150, wide: 40, pace: 3.9 },
  { off: -76, mid: 104, wide: 84, pace: 6.7 },
  { off: -90, mid: 60, wide: 48, pace: 5.1 },
]
const swims = [14, 34, 52, 88, 108, 146, 172]
const ease = (u) => u * u * (3 - 2 * u)
const clamp = (u) => Math.max(0, Math.min(1, u))

/** Where one of them is on the ice after so many seconds, and which way it looks. */
function skate(one, n, t) {
  const a = (t / one.pace) * Math.PI + n * 1.7
  return {
    x: one.mid + one.wide * Math.sin(a),
    dir: Math.cos(a) < 0 ? -1 : 1,
    speed: Math.abs(Math.cos(a)),
  }
}

const kind = {
  layer: 2,
  start(it, w) {
    it.left = it.x - it.w / 2
    it.seats = mice.map(({ off }) => ({
      x: it.left + off,
      y: floorUnder(w, it.left + off, it.y - 60, 12) ?? it.y,
    }))
    const cold = !!w.on(it.land, 'cold')
    // Seconds on the ice, and how far they are in the bath.
    it.out = cold ? 12 : 0
    it.bath = !cold && w.on(it.land, 'heat') ? 1 : 0
    it.shy = mice.map(() => 0)
    it.rolled = 0
  },
  step(it, w, dt) {
    const cold = !!w.on(it.land, 'cold')
    // It thaws from the middle: they are off long before that.
    it.out = cold ? it.out + dt : Math.max(0, Math.min(it.out, 7) - dt * 5)
    it.bath = Math.max(0, Math.min(1, it.bath + (!cold && w.on(it.land, 'heat') ? dt : -dt) / 5))
    if (cold && it.out > 3.4 && it.out - dt <= 3.4) w.noise('mouse', it.x, it.y)
    if (cold && it.out > 5 && w.ticks % 170 === 0)
      w.noise('scrape', it.x, it.y, { volume: 0.25, pitch: 1.9, range: 260 })
    const { hero } = w
    for (const [n, one] of mice.entries()) {
      it.shy[n] = Math.max(0, it.shy[n] - dt)
      if (it.out < 7 || it.shy[n]) continue
      const { x } = skate(one, n, w.reduced ? 0 : w.time)
      // Whoever nearly runs into her sits down on the ice, and is up again at once.
      if (
        Math.abs(it.left + x - hero.x) < 12 &&
        Math.abs(hero.y - it.y) < 20 &&
        Math.abs(hero.vx) > 40
      ) {
        it.shy[n] = 1.6
        w.noise('mouse', hero.x, it.y, { pitch: 1.2 })
      }
    }
  },
  paint(it, b, w, t) {
    if (it.bath) return
    const time = w.reduced ? 0 : w.time
    for (const [n, one] of mice.entries()) {
      const seat = it.seats[n]
      const u = clamp(it.out - 3.6 - n * 0.35)
      if (!u) {
        // Now and then one swings its feet or looks up at the shutter.
        const up = !w.reduced && Math.sin(t * 0.9 + n * 2.1) > 0.93 ? 1 : 0
        if (one.chair) chair(b, seat.x - 3, seat.y, 1)
        sits(b, seat.x, seat.y - up - (one.chair ? 4 : 0), 1, caps[n])
        continue
      }
      const at = skate(one, n, time)
      const x = seat.x + (it.left + at.x - seat.x) * ease(u)
      const y = seat.y + (it.y - seat.y) * ease(u) - 26 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0)
      if (it.shy[n]) {
        falls(b, x, y, at.dir, caps[n])
        continue
      }
      // One pushes the chair before it, and the last one falls down now and then all by itself.
      if (one.chair) chair(b, x + at.dir * 11, y, -at.dir)
      if (n === 6 && u === 1 && !w.reduced && time % 9 < 1.3) falls(b, x, y, at.dir, caps[n])
      else glides[at.speed > 0.55 && Math.floor(time * 2.4 + n) % 2 ? 0 : 1](b, x, y, at.dir, caps[n])
    }
  },
  over(it, b, w, t) {
    if (!it.bath) return
    const time = w.reduced ? 0 : t
    for (const [n, off] of swims.entries()) {
      const u = clamp(it.bath * 2 - n * 0.14)
      const seat = it.seats[n]
      const x = seat.x + (it.left + off - seat.x) * ease(u)
      const bob = R(Math.sin(time * 1.1 + n * 1.9))
      const deep = 7 * ease(u)
      const y = seat.y + (it.y + 3 - seat.y) * ease(u) - 24 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0)
      if (u < 1) sits(b, x, y, 1, caps[n])
      else {
        const { ctx } = b
        ctx.save()
        ctx.beginPath()
        ctx.rect(x - 12, y - 14, 24, 14)
        ctx.clip()
        sits(b, x, y + deep - 2 + bob, n % 3 ? 1 : -1, caps[n])
        ctx.restore()
        b.d('#fff3bb', x - 7, y, 15, 1)
      }
    }
    steam(it, b, time)
  },
}

function steam(it, b, t) {
  const { ctx } = b
  ctx.globalAlpha = 0.22 * it.bath
  for (let n = 0; n < 16; n++) {
    const u = (t * 0.16 + n * 0.37) % 1
    const x = it.left + ((n * 53) % it.w) + 7 * Math.sin(t * 0.7 + n)
    b.disk('#e4f1ea', x, it.y - 4 - 46 * u, 3 + 5 * u)
  }
  ctx.globalAlpha = 1
}

/** It lies over the pool, as wide as that, with its foot on the ice. */
export const skaters = (more) => ({ kind, h: 30, free: true, ...more })
