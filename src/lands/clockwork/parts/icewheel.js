import { still } from '../../kit/paint/decor.js'
import { release } from '../../kit/parts/loads/load.js'
import { leftOf, topOf } from '../../kit/tiles.js'
import { gear } from '../look/gear.js'
import { drawWheel, tones } from '../look/wheel.js'
import { radius, wheelLoad } from './cog.js'

// A stone tray in the shape of a wheel, under a pipe that drips. Water fills it, cold makes a wheel of it, and she
// takes that out as often as she likes. A wheel of ice meshes like one of brass and swims; it lasts three quarters
// of a minute away from the cold, and for ever in it.
const R = Math.round
const ink = '#17101c'
const lasts = 45
const [fills, freezes] = [2, 4]
const drops = ['#eafff6', '#a5f3ee', '#5fb7c6']

// The smaller it has melted, the rounder its teeth: four more shapes of it.
const melted = [1, 2, 3, 4].map((n) =>
  gear({
    r: radius - 2 - n * 0.7,
    teeth: radius,
    tones: { ...tones.ice, rim: n > 2 ? '#a9d3d8' : '#e4f1ea' },
  }),
)

/** @param {any} it @param {number[]} area */
const inside = ({ x, y, land: { col0, row0 } }, [c0, r0, c1, r1]) =>
  x >= leftOf(col0 + c0) && x < leftOf(col0 + c1) && y >= topOf(row0 + r0) && y < topOf(row0 + r1)
const gallery = [0, 36, 38, 60]
const bear = [3, 60, 23, 75]

/** How fast it melts where it is: 1 is as in any room. */
function thaw(it, w) {
  const { land } = it
  if (inside(it, gallery) && w.on(land, 'cold')) return 0
  // Where it has stopped the lowest wheel it is held fast in running water.
  if (w.on(land, 'beat') && it.x > leftOf(land.col0 + 80)) return 0
  return inside(it, bear) && w.on(land, 'heat') ? lasts / 4 : 1
}

function gone(it, w) {
  release(w, it)
  if (w.carried === it) w.hero.carry = false
  w.noise('splash', it.x, it.y - 8, { volume: 0.4 })
  w.puff({
    x: it.x,
    y: it.y - 10,
    vy: -20,
    spread: 30,
    wide: 12,
    count: 14,
    gravity: 300,
    colors: drops,
  })
  w.remove(it)
}

const ofIce = {
  ...wheelLoad({
    floats: true,
    start(it, w) {
      it.life ??= lasts
      it.last ??= w.time
    },
    step(it, w) {
      const rate = thaw(it, w)
      // What melted while nobody was near has melted as well.
      it.life -= rate * Math.max(0, w.time - it.last)
      it.last = w.time
      if (it.life <= 0) return gone(it, w)
      it.shape = melted[4 - Math.ceil((it.life / lasts) * 5)] ?? null
      const pace = it.life < 10 ? 50 : it.life < 25 ? 110 : 200
      if (rate && w.ticks % pace === 0) {
        w.noise('drip', it.x, it.y, { soft: true, volume: 0.5 })
        w.puff({
          x: it.x,
          y: it.y - 2,
          vy: 10,
          wide: 8,
          count: 2,
          gravity: 300,
          life: 0.4,
          colors: drops,
        })
      }
    },
  }),
  tone: 'ice',
}

const bowl = still(48, 46, ({ d, disk }) => {
  // The block, and the round hollow with a notch for every tooth.
  d(ink, 3, 14, 42, 32)
  d('#4a4a6a', 4, 15, 40, 31)
  d('#6d7894', 4, 15, 36, 28)
  d('#a9d3d8', 4, 15, 40, 2)
  d('#e4f1ea', 8, 14, 30, 2)
  for (const [x, y] of [[8, 24], [38, 21], [6, 37], [36, 39]]) d('#4a4a6a', x, y, 4, 1) // prettier-ignore
  disk('#4a4a6a', 24, 21, 18)
  disk(ink, 24, 21, 17)
  for (let n = 0; n <= 8; n++) {
    const a = (n * Math.PI) / 8
    d(ink, 23 + 17 * Math.cos(a), 20 + 17 * Math.sin(a), 3, 3)
  }
  d(ink, 7, 12, 34, 2)
})

const deep = 21
const tray = {
  touchedBy: { bobbin: true },
  acceptsTool: (it,w) => !w.carried && it.hard === 1,
  layer: -1,
  reach: 14,
  sign: { x: 0, y: -30 },
  start(it, w) {
    it.full = 1
    it.hard = w.on(it.land, 'cold') ? 1 : 0
  },
  step(it, w, dt) {
    const cold = !!w.on(it.land, 'cold')
    const before = it.hard
    if (it.full < 1) {
      // The pipe is lagged with straw: a thin thread of water comes even in winter.
      it.full = Math.min(1, it.full + dt / fills)
      if (w.ticks % 40 === 0) w.noise('plip', it.x, it.y - 30, { range: 200, volume: 0.6 })
      if (it.full === 1) w.noise('drip', it.x, it.y - 30)
      return
    }
    // A gust over the mould helps only once the winter is in the gallery.
    const draft = cold && w.gear.tools.pocket.wind(it.x,it.y-deep) ? 4 : 1
    it.hard = Math.max(0, Math.min(1, it.hard + (cold ? dt * draft : -dt) / freezes))
    if (before < 1 && it.hard === 1) {
      w.noise('glass', it.x, it.y - 24, { pitch: 1.3 })
      w.puff({ x: it.x, y: it.y - 26, spread: 30, wide: 14, count: 8, life: 0.6, colors: drops })
    }
  },
  prompt: (it) => (it.hard === 1 ? 'Lift' : null),
  use(it, w) {
    if (it.hard < 1 || w.carried) return 'locked'
    const one = w.add(it.land, { ...ofIce, x: it.x, y: it.y - deep + radius, w: 16, h: 16 })
    const said = w.gear.tools.carry.lift(one)
    if (w.carried !== one) {
      w.remove(one)
      return said
    }
    it.full = it.hard = 0
    w.noise('ice', it.x, it.y - 20)
    return 'lift'
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    // The pipe out of the wall, wrapped in straw.
    b.d(ink, x - 26, y - 62, 34, 9)
    b.d('#8a7550', x - 26, y - 61, 26, 7)
    for (let u = -24; u < 0; u += 5) b.d('#d9b36a', x + u, y - 61, 2, 7)
    b.d('#a8624a', x + 0, y - 61, 7, 7)
    b.d(ink, x - 3, y - 54, 9, 6)
    b.d('#d98a52', x - 2, y - 54, 7, 4)
    b.d(ink, x - 32, y - 66, 8, 17)
    b.d('#85494a', x - 31, y - 65, 6, 15)
    bowl(b.ctx, x, y + 1)
    const { ctx } = b
    if (it.full < 1) {
      b.d('#5fb7c6', x + 1, y - 49, 1, 49 - deep)
      if (R(t * 9) % 3) b.d('#eafff6', x + 1, y - 49 + (R(t * 60) % 26), 1, 5)
    }
    const high = R(32 * it.full)
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 24, y - deep + 16 - high, 48, high)
    ctx.clip()
    if (it.hard < 1) {
      ctx.globalAlpha = 0.55
      b.disk('#2f7f97', x, y - deep, 16)
      ctx.globalAlpha = 1
      if (it.full === 1 && !it.hard)
        for (const u of [-6, 3]) b.d('#a5f3ee', x + u, y - deep - 4 + (u > 0 ? 7 : 0), 5, 1)
      if (it.full < 1) b.d('#a5f3ee', x - 14, y - deep + 16 - high, 28, 1)
    }
    if (it.hard) {
      ctx.globalAlpha = it.hard < 1 ? 0.2 + 0.6 * it.hard : 1
      drawWheel(b, x, y - deep, { r: radius, tone: 'ice', bare: true })
      ctx.globalAlpha = 1
    }
    ctx.restore()
    if (it.hard === 1) b.d('#fff', x - 8, y - deep - 9, 3, 1)
  },
}

/** Its square is over the floor. */
export const iceTray = (more = {}) => ({ kind: tray, w: 34, h: 32, ...more })
