import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { loose } from '../../kit/parts/creatures/mouths.js'
import { done } from '../../kit/parts/finds/done.js'
import { entrust, holderOf, load } from '../../kit/parts/loads/load.js'

const R = Math.round
const [rose, deep, cream, gold] = ['#f0a3a0', '#c9738c', '#fff3bb', '#ffcf6d']

/** The one seed that has no label. In a bed of earth it does nothing, for it is no plant of the garden. */
export const lastSeed = (more = {}) =>
  load({
    name: 'last-seed',
    w: 10,
    h: 12,
    weight: 0.1,
    paint(b) {
      b.disk(ink, 5, 7, 5, 5)
      b.disk(deep, 5, 7, 4, 4)
      b.disk(rose, 4, 6, 2, 2)
      b.d(cream, 3, 5, 1, 1)
      b.d(ink, 4, 0, 3, 3)
      b.d('#7d8a63', 5, 0, 1, 3)
    },
    light: (it) => ({ x: it.x, y: it.y - 6, radius: 30 }),
    ...more,
  })

const drawn = still(34, 62, (b) => {
  // Scratched into the wood over the stool: a thick trunk, dots all over it, and one dot at its foot.
  const scratch = '#b98a72'
  for (const [u, v, x, y] of [[13, 4, 11, 22], [20, 4, 22, 22], [11, 22, 5, 27], [22, 22, 29, 27], [5, 27, 29, 27]]) b.line(scratch, u, v, x, y, 1) // prettier-ignore
  for (const [u, v] of [
    [15, 7],
    [18, 11],
    [14, 14],
    [19, 17],
    [15, 20],
    [10, 9],
    [24, 13],
    [9, 17],
    [26, 19],
  ]) {
    // prettier-ignore
    b.d(rose, u - 1, v, 3, 1)
    b.d(rose, u, v - 1, 1, 3)
  }
  b.d(rose, 17, 24, 2, 2)
  b.line(scratch, 18, 30, 18, 26, 1)
  b.line(scratch, 18, 26, 16, 28, 1)
  b.line(scratch, 18, 26, 20, 28, 1)
  // The stool, and a jar without its lid, whose label is empty.
  b.d(ink, 5, 46, 24, 5)
  b.d('#c57351', 6, 47, 22, 3)
  b.d('#ffcc87', 6, 47, 22, 1)
  for (const u of [7, 23]) {
    b.d(ink, u, 50, 5, 12)
    b.d('#7b4442', u + 1, 50, 3, 11)
  }
})
const glass = still(18, 16, (b) => {
  b.d('#a5d8d8', 1, 0, 16, 1)
  b.d(ink, 0, 1, 1, 14)
  b.d(ink, 17, 1, 1, 14)
  b.d(ink, 0, 15, 18, 1)
  b.d('#dff7ee', 2, 3, 1, 9)
  b.d('#65818b', 15, 3, 1, 11)
  b.d('#f3e0bb', 5, 10, 8, 4)
  b.d('#cfa982', 5, 13, 8, 1)
})

const jarKind = {
  layer: -1,
  start: (it) => (it.has = null),
  step(it, w) {
    if (it.has) return
    const one = it.land.things.find((other) => other.name === it.holds)
    if (!one || one.gone || one === w.carried || holderOf(one)) return
    if (Math.abs(one.x - one.homeX) < 2 && Math.abs(one.y - it.y) < 24) entrust(w, one, it)
  },
  seat: (it) => [it.x, it.y - 18],
  prompt: () => null,
  paint: (it, b) => drawn(b.ctx, it.x, it.y),
  near: (it, b) => glass(b.ctx, it.x, it.y - 16),
}

/** A stool with an open jar on it, in which the load with the id `holds` lies. */
export const seedJar = ({ holds, ...more }) => ({ kind: jarKind, holds, w: 30, h: 34, ...more })

// How long the whole root takes, from its foot to the roof.
const lasts = 9
const most = 230
const petals = 26

/** Where flowers open: on the bark itself, away from its windows, the lowest first. */
function places(it, w) {
  const { left, top } = it.land
  const [from, to, high, low] = it.over
  const taken = it.land.things.filter((one) => one !== it && one.w && Math.abs(one.x - it.x) < 220)
  const list = []
  for (let n = 0; n < 1600 && list.length < most; n++) {
    const x = R(left + 16 * (from + speck(n, 1, 41) * (to - from)))
    const y = R(top + 16 * (high + speck(n, 2, 41) * (low - high)))
    if (!w.plane.filled(x, y - 5, y + 5) || !w.plane.filled(x - 5, y, y + 1) || !w.plane.filled(x + 5, y, y + 1)) continue // prettier-ignore
    if (taken.some((one) => Math.abs(one.x - x) < one.w / 2 + 8 && y > one.y - one.h - 8 && y < one.y + 8)) continue // prettier-ignore
    if (list.some((one) => Math.abs(one.x - x) + Math.abs(one.y - y) < 16)) continue
    list.push({ x, y, large: speck(n, 3, 41) < 0.45, pale: speck(n, 4, 41) < 0.4 })
  }
  return list.sort((a, b) => b.y - a.y)
}

function flower({ d }, { x, y, large, pale }, u) {
  const [face, back] = pale ? [cream, '#e8c79a'] : [rose, deep]
  if (u < 0.35) return d(back, x - 1, y - 1, 3, 3)
  // Five petals, the lowest two in their own shade, and a leaf behind them.
  const r = u < 0.7 ? 2 : large ? 4 : 3
  if (large) d('#7d8a63', x + r - 1, y + r - 1, 3, 2)
  d(back, x - r, y - 1, 2 * r + 1, 3)
  d(back, x - r + 1, y + 1, 2 * r - 1, r - 1)
  d(face, x - 1, y - r, 3, 2 * r - 1)
  d(face, x - r, y - 1, r, 2)
  d(face, x + 1, y - 1, r, 2)
  d(gold, x - 1, y - 1, 2, 2)
}

const kind = {
  always: true,
  layer: -1,
  start(it, w) {
    it.since = w.kept(it) ? -lasts : null
    it.flowers = null
    it.lain = 0
  },
  step(it, w, dt) {
    if (it.since !== null) {
      it.flowers ??= places(it, w)
      return
    }
    // The wood takes it in by itself, wherever on this foot it is laid down.
    const one = w.awake.find((other) => other.name === it.takes)
    const there = one && loose(w, one) && Math.abs(one.x - it.x) < it.w / 2 && Math.abs(one.y - it.y) < 3
    it.lain = there && Math.abs(one.vy) < 1 ? it.lain + dt : 0
    if (it.lain < 0.7) return
    one.gone = true
    it.sown = one.x
    it.since = w.time
    w.puff({ x: one.x, y: it.y - 2, count: 10, spread: 30, vy: -30, colors: [rose, cream, '#7b4442'] })
    done(w, it, { x: one.x, y: it.y - 4 })
  },
  paint(it, b, w) {
    if (it.since === null) {
      // Carried near its parent, the seed is the same pink at both
      // ends. Petals show the width of the wood it would take root in.
      if(w.carried?.name===it.takes && Math.abs(w.hero.y-it.y)<72){
        for(let dx=-it.w/2+8; dx<it.w/2; dx+=16){
          const x=it.x+dx
          if(!w.plane.filled(x,it.y,it.y+1)) continue
          b.d(rose,x-2,it.y-2,4,2)
          b.d(cream,x,it.y-3,3,1)
        }
      }
      // A hollow in the wood, no larger than a seed, worn smooth by nothing in particular.
      b.d(ink, it.x - 4, it.y, 9, 4)
      b.d('#d08a5c', it.x - 5, it.y - 1, 2, 1)
      b.d('#d08a5c', it.x + 4, it.y - 1, 2, 1)
      return
    }
    const { hero } = w
    const age = w.reduced ? lasts * 2 : w.time - it.since
    const all = it.flowers ?? []
    for (const [n, one] of all.entries()) {
      const u = age - (n / all.length) * lasts
      if (u <= 0) break
      if (Math.abs(one.x - hero.x) < 380 && Math.abs(one.y - hero.y) < 420)
        flower(b, one, Math.min(1, u))
    }
    // What has come down lies on the foot of the root.
    for (let n = 0; n < Math.min(34, age * 1.5); n++) {
      const x = R(it.x + (speck(n, 7, 41) - 0.5) * 250)
      if (w.plane.filled(x, it.y, it.y + 1) && !w.plane.filled(x, it.y - 2, it.y - 1))
        b.d(n % 3 ? rose : cream, x, it.y - 1, 2 + (n % 2), 1)
    }
  },
  // Petals sink through the whole hall, all year.
  near(it, b, w) {
    if (it.since === null || w.reduced || !it.flowers) return
    const age = w.time - it.since
    const { x: u, y: v } = w.hero
    const [wide, tall] = [620, 380]
    for (let n = 0; n < petals; n++) {
      if (age < n * 0.35) break
      const fall = w.time * (13 + 9 * speck(n, 5, 41))
      const own = speck(n, 6, 41) * wide + 14 * Math.sin(w.time * 0.8 + n)
      // They hang in the hall and not in the picture: whoever walks passes them.
      const x = R(u - wide / 2 + ((((own - u + wide / 2) % wide) + wide) % wide))
      const y = R(
        v - tall / 2 + ((((speck(n, 8, 41) * tall + fall - v + tall / 2) % tall) + tall) % tall),
      )
      const { left, right, top, bottom } = it.hall
      if (x < left || x > right || y < top || y > bottom || w.plane.filled(x, y - 1, y + 2)) continue
      const flat = Math.sin(w.time * 2.2 + n * 1.7) > 0
      b.d(n % 3 ? rose : cream, x, y, flat ? 4 : 2, flat ? 2 : 3)
    }
  },
}

/**
 * The foot of the great root, `wide` px of it. If the load called `takes` is laid down there, the root takes it
 * in and flowers from its foot to the roof, for good; `sets` is on from then. `over` says where bark is, in
 * squares `[left, right, top, bottom]`, `hall` where petals may fall.
 */
export const greatRoot = ({ takes, sets, wide, over, hall, ...more }) => {
  const [left, right, top, bottom] = hall
  const px = (c) => -3280 + 16 * c
  const py = (r) => 644 + 16 * r
  const box = { left: px(left), right: px(right), top: py(top), bottom: py(bottom) }
  return { kind, takes, sets, over, hall: box, w: wide, h: 8, ...more }
}
