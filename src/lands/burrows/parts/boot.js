import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { entrust, holderOf } from '../../kit/parts/loads/holders.js'
import { load } from '../../kit/parts/loads/load.js'
import { wetBelow } from './drip.js'

const R = Math.round
// A boot full lasts so many seconds standing or carried, and so many once it lies on its side.
const holds = 8
const spills = 0.9
const flowers = 16

const upright = (b) => {
  b.d(ink, 2, 0, 9, 12)
  b.d(ink, 2, 6, 14, 9)
  b.d('#7b4442', 3, 1, 7, 12)
  b.d('#7b4442', 3, 7, 12, 6)
  b.d('#a65d4a', 3, 1, 3, 11)
  b.d('#a65d4a', 9, 7, 5, 2)
  b.d('#ffcc87', 3, 1, 7, 1)
  b.d('#35203a', 3, 12, 12, 2)
  // Laces somebody has tied once and for all, and the hole in the toe.
  for (const v of [3, 5, 7]) b.d('#fff3bb', 7, v, 3, 1)
  b.d('#1a0f22', 13, 9, 2, 2)
}
const lying = (b) => {
  b.d(ink, 0, 7, 12, 8)
  b.d(ink, 9, 1, 7, 14)
  b.d('#7b4442', 1, 8, 11, 6)
  b.d('#7b4442', 10, 2, 5, 12)
  b.d('#a65d4a', 1, 8, 10, 2)
  b.d('#a65d4a', 10, 2, 2, 8)
  b.d('#1a0f22', 0, 9, 2, 4)
  b.d('#35203a', 14, 3, 1, 11)
  for (const u of [4, 6, 8]) b.d('#fff3bb', u, 8, 1, 3)
}

function leak(it, w, dt) {
  const lies = it.pose === 1
  const before = it.water
  it.water = Math.max(0, before - dt / (lies ? spills : holds))
  // A drop every four tenths of a second, and out of a lying one all at once.
  const beat = lies ? 0.1 : 0.05
  if (Math.floor(before / beat) === Math.floor(it.water / beat)) return
  const x = it.x + (lies ? -7 : 6)
  w.puff({ x, y: it.y - 3, vy: 10, spread: lies ? 26 : 5, count: lies ? 4 : 1, life: 0.5, gravity: 420, colors: ['#7fb6bd', '#dfeee0'] }) // prettier-ignore
  const hit = wetBelow(w, it.x, it.y - 6, 90, it)
  if (!hit && !lies) sow(it, w, x)
}

// Where it has dripped on earth, daisies come up.
function sow(it, w, x) {
  const { hero } = w
  if (!hero.ground || hero.ground.kind !== 'ground') return
  const y = R(hero.y)
  for (let v = -3; v < 8; v++) {
    if (!w.plane.filled(R(x), y + v, y + v + 1) || w.plane.filled(R(x), y + v - 1, y + v)) continue
    it.trail.push({ x: R(x), y: y + v, at: w.time })
    if (it.trail.length > flowers) it.trail.shift()
    return
  }
}

export const boot = (more = {}) =>
  load({
    name: 'boot',
    w: 16,
    h: 15,
    weight: 0.5,
    paint: [upright, lying],
    start(it) {
      it.water = it.pose = 0
      it.trail ??= []
    },
    step(it, w, dt) {
      // What came flying or out of a root lands on its side. She puts it on its sole.
      if (w.carried === it || holderOf(it)) it.pose = 0
      else if (Math.abs(it.vx) > 60) it.pose = 1
      if (it.water > 0) leak(it, w, dt)
    },
    // It has a hole, so what a drip gives it is not worth much.
    fill(it) {
      it.water = Math.min(1, it.water + 0.3)
    },
    live(it, b, w, t, x, y) {
      for (const flower of it.trail) {
        const tall = Math.min(4, R((w.time - flower.at) * 4))
        b.d('#7d8a63', flower.x, flower.y - tall, 1, tall)
        if (tall < 4) continue
        b.d('#fff3bb', flower.x - 1, flower.y - 5, 3, 1)
        b.d('#fff3bb', flower.x, flower.y - 6, 1, 3)
        b.d('#ffcc87', flower.x, flower.y - 5, 1, 1)
      }
      if (it.water <= 0 || it.pose) return
      b.d('#7fb6bd', x - 5, y - 15, 7, 2)
      b.d('#dfeee0', x - 4 + (w.reduced ? 0 : R(t * 2) % 3), y - 15, 2, 1)
    },
    ...more,
  })

const drawn = still(20, 12, (b) => {
  b.d(ink, 4, 0, 6, 11)
  b.d('#6d3945', 5, 1, 4, 9)
  b.d('#d08a5c', 5, 1, 4, 1)
  b.d(ink, 8, 4, 8, 4)
  b.d('#c57351', 8, 5, 7, 2)
  b.d(ink, 13, 1, 4, 5)
  b.d('#ffcc87', 14, 2, 2, 3)
})

const pegged = {
  layer: -1,
  reach: 14,
  start: (it) => (it.has = null),
  step(it, w) {
    if (it.has || w.ticks % 12) return
    const one = it.land.things.find((other) => other.name === it.holds)
    // It hangs there from the beginning, and again when it has come home by itself.
    if (!one || one.gone || one === w.carried || holderOf(one) || one.loose < 0.9) return
    if (Math.abs(one.x - one.homeX) < 1 && Math.abs(one.y - one.homeY) < 3) entrust(w, one, it)
  },
  seat: (it) => [it.x + 2, it.y - 14],
  prompt: () => null,
  wants: (it, w, one) => (!it.has && one.name === it.holds ? 'Hang' : null),
  use(it, w) {
    const one = w.carried
    w.carried = null
    w.hero.carry = false
    entrust(w, one, it)
    w.call('knock', it.x, it.y - 24, it, 120)
    return 'operate'
  },
  paint: (it, b) => drawn(b.ctx, it.x, it.y - 26),
}

/** A peg in the wall on which the load with the id `holds` hangs. Its square is the one over the floor. */
export const peg = ({ holds: id, ...more }) => ({ kind: pegged, holds: id, w: 20, h: 40, ...more })

const drawnTub = still(40, 20, (b) => {
  b.d(ink, 1, 2, 38, 18)
  for (let u = 0; u < 36; u++) {
    const v = u / 36
    b.d(
      u % 7 === 6 ? '#35203a' : v < 0.25 ? '#a65d4a' : v < 0.7 ? '#7b4442' : '#54303f',
      2 + u,
      4,
      1,
      15,
    )
  }
  for (const v of [6, 14]) {
    b.d(ink, 1, v, 38, 3)
    b.d('#8d7b7a', 2, v, 36, 2)
    b.d('#c9b3a8', 2, v, 12, 1)
  }
  b.d('#d08a5c', 2, 3, 36, 1)
  b.d('#2f7f97', 4, 1, 32, 3)
  b.d('#7fb6bd', 4, 1, 32, 1)
})

// A pull on the hoop tips a whole dipper onto the peg. Once she has
// taken the boot the same pull only splashes the floor.
function tip(it,w) {
  const peg=it.land.things.find(one=>one.holds==='boot')
  if(!peg?.has)return 'locked'
  it.tipped=w.time
  peg.has.water=1
  bathing.fill(it,w)
  w.noise('splash',peg.has.x,peg.has.y-14)
}

const bathing = {
  touchedBy: { bobbin:tip, key:tip },
  acceptsTool: (it)=>it.land.things.some(one=>one.holds==='boot' && one.has),
  layer: -1,
  reach: 4,
  start: (it) => (it.rippled = -9),
  prompt: () => 'Splash',
  wants: (it, w, one) => (one.what === 'boot' ? 'Fill' : null),
  use(it, w) {
    const { carried } = w
    if (carried) carried.water = 1
    bathing.fill(it, w)
    w.call('splash', it.x, it.y - 18, it, 140)
    w.puff({ x: it.x, y: it.y - 19, vy: -80, spread: 36, wide: 10, count: 9, gravity: 320, colors: ['#7fb6bd', '#dfeee0', '#2f7f97'] }) // prettier-ignore
    return 'operate'
  },
  fill: (it, w) => (it.rippled = w.time),
  paint(it, b, w) {
    drawnTub(b.ctx, it.x, it.y)
    b.d(ink,it.x+13,it.y-16,9,7)
    b.d('#ffcc87',it.x+14,it.y-15,7,5)
    b.d('#35203a',it.x+15,it.y-14,5,3)
    const tipped=w.time-(it.tipped??-1)
    if(tipped<0.45)for(let n=0;n<20;n++) {
      const u=n/20
      if(!w.reduced && Math.abs(u-tipped*3)>0.4) continue
      b.d(n%3?'#7fb6bd':'#dfeee0',it.x+12+n,it.y-19-R(10*u+Math.sin(Math.PI*u)*6),2,2)
    }
    const since = w.time - it.rippled
    if (since > 0.9) return
    const half = R(since * 16)
    for (const side of [-half, half]) b.d('#dfeee0', it.x + side - 1, it.y - 19, 3, 1)
  },
}

/** A tub of water that something drips into. A boot is filled in it. */
export const tub = (more = {}) => ({ kind: bathing, w: 40, h: 20, ...more })
