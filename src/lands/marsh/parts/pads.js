import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { sitting } from './onlooker.js'

// Lily pads lie on the water, and she may stand on them for a moment. One with a frog on it holds for ever:
// frogs know which ones do.
const slow = 0.12
const lasts = 0.9
const away = 2
const deepest = 18

const leaf = (cols) =>
  still(cols * 16 + 4, 9, ({ d }, w) => {
    const half = w / 2
    for (let v = 0; v < 7; v++) {
      const wide = Math.round((half - 1) * Math.sqrt(1 - ((v - 2.4) / 5) ** 2))
      d(ink, half - wide - 1, v, 2 * wide + 2, 2)
    }
    for (let v = 0; v < 6; v++) {
      const wide = Math.round((half - 2) * Math.sqrt(1 - ((v - 2.2) / 4.8) ** 2))
      d(
        ['#a9b27a', '#6f8a5e', '#6f8a5e', '#44634f', '#44634f', '#27443f'][v],
        half - wide,
        v + 1,
        2 * wide,
      )
    }
    // Veins from where its stalk is, and the notch every one of them has.
    for (let u = 6; u < half - 4; u += 7) {
      d('#8b9a74', half - u, 2, 4, 1)
      d('#8b9a74', half + u - 4, 3, 4, 1)
    }
    d(ink, half + 5, 1, 2, 2)
    d(ink, half + 6, 3, 3, 1)
  })
const leaves = { 2: leaf(2), 3: leaf(3) }

const kind = {
  layer: 5,
  // Call one neighbour to a bare pad. A tape brings the whole pond.
  touchedBy: { flag(it,w) {
    it.guest=w.time+7
    it.since=0
    w.noise('splash',it.x,it.y)
    return 'operate'
  }},
  acceptsTool:(it,w)=>!it.down && !it.held && !(it.guest>w.time),
  start(it) {
    it.y = it.homeY
    it.lies = 0
    it.under = it.gone = false
    it.since = 0
    it.dip = 0
    it.guest = it.guest > 0 ? it.guest : 0
  },
  box: (it) =>
    !it.down && {
      left: it.x - it.w / 2,
      right: it.x + it.w / 2,
      top: it.y - it.h,
      bottom: it.y,
      ledge: true,
    },
  hear(it, w, { name }) {
    // For that tune the whole pond comes to sit down.
    if (name === 'tune:tide' && !it.held) it.guest = w.time + 30
  },
  landed(it, w) {
    w.call('splash', it.x, it.y, it, 60)
    if (!it.held && !(it.guest > w.time)) w.noise('drip', it.x, it.y)
  },
  step(it, w, dt) {
    const load = w.load(it) > 0
    const holds = it.held || it.guest > w.time
    if (it.down) {
      it.since += dt
      if (it.since < away || Math.abs(w.hero.x - it.x) < it.w / 2 + 6) return
      it.down = false
      it.y = it.homeY + 12
    }
    const lower = load && !holds
    it.since = lower ? it.since + dt : 0
    // Under her weight one that holds gives a little as well, and no more than that.
    const goal = lower ? it.since / slow : (load ? 2 : 0) + it.dip
    const y = it.homeY + Math.round(Math.min(deepest, goal))
    if (y !== it.y) w.glide(it, it.x, it.y + Math.sign(y - it.y) * Math.min(1, Math.abs(y - it.y)))
    if (lower && it.since > lasts) {
      it.down = true
      it.since = 0
      w.call('splash', it.x, it.y, it, 60)
      w.puff({
        x: it.x,
        y: it.y - 4,
        count: 8,
        wide: it.w / 2,
        vy: -50,
        gravity: 260,
        colors: ['#a9cfc4', '#3a6a70'],
      })
    }
  },
  over(it, b, w, t) {
    const x = Math.round(it.x)
    // Its stalk goes down to the bed, and one sees where the pad will be again.
    for (let v = 6; v < 60; v += 3)
      b.d('#27443f', x + 4 + Math.round(3 * Math.sin(v * 0.08)), it.homeY - it.h + v, 2, 3)
    if (it.down) return
    leaves[it.cols](b.ctx, x, it.y - it.h + 8)
    if (it.guest > w.time) {
      const leaving = it.guest - w.time < 1.5
      const dir = (it.homeX % 32 > 15 ? 1 : -1) * (leaving ? -1 : 1)
      sitting(it, b, w, t, { x, y: it.y - it.h, dir })
      if (leaving) {
        const edge = x + dir * (it.w / 2 + 3)
        b.d('#a9cfc4', edge - 2, it.y - 3, 5)
        b.d('#75ada9', edge + dir * 4 - 1, it.y, 3)
      }
    }
  },
}

/** A pad `cols` squares wide, 2 or 3. `held` is true for one that has its frog. */
export const pad = ({ cols = 2, held = false, ...rest }) => ({
  kind,
  cols,
  held,
  w: cols * 16 - 2,
  h: 6,
  twin: false,
  free: true,
  ...rest,
})

// ---- a dragonfly that sets down where nobody sits, and one sees the pad give way

const sits = 2.6
const flies = 1.3
const fly = {
  layer: 6,
  step(it, w) {
    it.pads ??= it.over.map((name) => it.land.things.find((one) => one.name === name))
    const round = w.time / (sits + flies)
    const n = Math.floor(round)
    const u = (round - n) * (sits + flies)
    const [now, next] = [it.pads[n % it.pads.length], it.pads[(n + 1) % it.pads.length]]
    for (const one of it.pads)
      one.dip = one === now && u > 0.15 && u < sits ? Math.min(3, 1 + u * 1.2) : 0
    if (it.sat !== n) {
      it.sat = n
      w.noise('drip', now.x, now.y, { volume: 0.4 })
    }
    const p = Math.max(0, (u - sits) / flies)
    const smooth = p * p * (3 - 2 * p)
    it.x = now.x + (next.x - now.x) * smooth
    it.y = now.y - now.h - 1 - Math.sin(p * Math.PI) * 26
    it.goes = p > 0 ? Math.sign(next.x - now.x) : 0
    if (it.goes) it.dir = it.goes
  },
  paint: (_it) => {},
  near(it, b, w, t) {
    const d = (c, u, v, wide = 1, tall = 1) =>
      b.d(c, Math.round(it.x) + (it.dir > 0 ? u : -u - wide + 1), Math.round(it.y) + v, wide, tall)
    d(ink, -9, -3, 14, 3)
    d('#4a9392', -8, -2, 9, 1)
    d('#99e3ca', 1, -3, 3, 2)
    d('#ffcc87', 4, -3, 1, 1)
    const up = it.goes && !w.reduced && Math.floor(t * 10) % 2
    for (const u of [-3, 1]) {
      d('#a9cfc4', u, up ? -9 : -5, 2, up ? 6 : 2)
      d('#e4f2ea', u - 3, up ? -9 : -6, 4, 1)
    }
  },
}
export const dragonfly = ({ over, ...rest }) => ({ kind: fly, over, dir: -1, w: 14, h: 8, ...rest })
