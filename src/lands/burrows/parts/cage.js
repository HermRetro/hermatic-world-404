import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { loose } from '../../kit/parts/creatures/mouths.js'
import { entrust } from '../../kit/parts/loads/holders.js'
import { toward } from '../../kit/numbers.js'
import { chain, wheel } from '../../kit/parts/rides/art.js'
import { staves } from '../../kit/parts/rides/bucket.js'
import { size } from '../../kit/tiles.js'

const R = Math.round
// The tub hangs from the small drum and the cage from the large one, so one square here is seven there.
const lowers = size
const lifts = 7 * size
const heavy = 1.5
// Seconds from floor to floor, up and down.
const [up, down] = [3.2, 2.4]
const iron = ['#59647a', '#8993ae', '#c9d7e8']

const small = (one) => !!one.kind.shapes && one.w <= 16 && one.h <= 16
const partner = (it, name) => it.land.things.find((one) => one.name === name)

const front = still(34, 26, (b) => {
  staves(b, 3, 6, 28, 17)
  b.d('#ffcc87', 3, 6, 28, 1)
  for (const v of [9, 18]) {
    b.d(ink, 2, v - 1, 30, 4)
    b.d(iron[1], 2, v, 30, 2)
    b.d(iron[2], 2, v, 10, 1)
  }
})
const back = still(34, 38, (b) => {
  for (const side of [-1, 1]) {
    b.line(ink, 17 + side * 13, 19, 17, 3, 4)
    b.line(iron[side < 0 ? 1 : 0], 17 + side * 13, 19, 17, 3, 2)
  }
  b.disk(ink, 17, 3, 3)
  b.disk(iron[1], 17, 3, 2)
  b.d(ink, 2, 17, 30, 14)
  b.d('#4a2c3a', 3, 18, 28, 12)
})

const bucketKind = {
  // The brass brake holds the drum for six seconds. Wind it before
  // putting the stone in, then use the empty corridor to change page.
  winds:true,
  touchedBy:{key(it,w){
    it.brake=w.time+6
    w.noise('key-ratchet',it.x,it.y-30)
  }},
  acceptsTool:(it,w)=>!it.has && !it.part && w.time>=it.brake,
  always: true,
  layer: 0,
  reach: 16,
  start(it) {
    it.brake=0
    it.has = null
    it.part = it.speed = it.jolt = 0
  },
  seat: (it) => [R(it.x), R(it.y) - 7],
  prompt: (it) => (it.has ? 'Take' : null),
  wants: (it, w, one) => (!it.has && small(one) ? 'Put in' : null),
  use(it, w) {
    if (!w.carried) return w.gear.tools.carry.lift(it.has)
    const one = w.carried
    w.carried = null
    w.hero.carry = false
    take(it, w, one)
    return 'drop'
  },
  step(it, w, dt) {
    // Whatever comes down into it from above stays in it.
    if (!it.has) {
      const one = w.awake.find((load) => falls(it, w, load))
      if (one) take(it, w, one)
    }
    const goal = (it.has?.weight ?? 0) >= heavy && w.time>=it.brake ? 1 : 0
    // With a jerk, and then evenly: there is a brake on the drum.
    it.speed = toward(it.speed, goal === it.part ? 0 : goal ? 1 / up : -1 / down, dt * 1.2)
    const was = it.part
    it.part = Math.max(0, Math.min(1, was + it.speed * dt))
    it.y = it.homeY + lowers * it.part
    it.jolt = Math.max(0, it.jolt - dt)
    if (it.has) [it.has.x, it.has.y] = bucketKind.seat(it)
    if (it.part === was) return
    if (R(was * 14) !== R(it.part * 14)) w.noise('ropes', it.x, it.y - 30, { soft: true })
    if (it.part % 1) return
    it.speed = 0
    w.call('clank', it.x, it.y, it, 220)
    if (it.part)
      w.puff({ x: it.x, y: it.y, wide: 14, count: 8, spread: 30, colors: ['#c57351', '#7a3f49'] })
  },
  paint(it, b, w) {
    const x = R(it.x)
    const shake = it.jolt > 0 && !w.reduced ? R(Math.sin(it.jolt * 60)) : 0
    chain(b, x, it.homeY - 48, it.y - 34, it.y)
    back(b.ctx, x + shake, R(it.y))
    b.d(ink,x-6,it.homeY-48,13,8)
    b.d('#ad7651',x-5,it.homeY-47,11,6)
    const teeth=Math.max(0,Math.ceil(it.brake-w.time))
    for(let n=0;n<6;n++) b.d(n<teeth?'#fff3bb':'#563240',x-5+2*n,it.homeY-46,1,4)
  },
  near(it, b, w) {
    const shake = it.jolt > 0 && !w.reduced ? R(Math.sin(it.jolt * 60)) : 0
    front(b.ctx, R(it.x) + shake, R(it.y))
  },
}

const falls = (it, w, one) =>
  one.what !== undefined &&
  small(one) &&
  loose(w, one) &&
  Math.abs(one.x - it.x) < 15 &&
  one.y > it.y - 24 &&
  one.y < it.y - 2

function take(it, w, one) {
  entrust(w, one, it)
  it.jolt = 0.3
  w.call('knock', it.x, it.y - 10, it, 200)
}

/** A tub on a chain that ends in rock. It holds one load, by hand or from above; with a stone in it, it sinks. */
export const tub = (more = {}) => ({ kind: bucketKind, w: 30, h: 26, free: true, ...more })

const bars = still(50, 70, (b, w, h) => {
  const c = w >> 1
  // Its bail, a roof of iron straps, and two posts. Both long sides are open.
  b.disk(ink, c, 4, 4, 4)
  b.disk(iron[1], c, 4, 3, 3)
  b.disk(ink, c, 4, 1, 1)
  for (const side of [-1, 1]) {
    b.line(ink, c, 7, c + side * 22, 17, 4)
    b.line(iron[1], c, 7, c + side * 22, 17, 2)
    const u = side < 0 ? 1 : w - 6
    b.d(ink, u, 15, 5, h - 15)
    b.d(iron[side < 0 ? 1 : 0], u + 1, 16, 3, h - 17)
    b.d(iron[2], u + 1, 16, 1, h - 17)
  }
  b.d(ink, 1, 15, w - 2, 5)
  b.d(iron[1], 2, 16, w - 4, 3)
  b.d(iron[2], 2, 16, w - 4, 1)
  for (let u = 10; u < w - 8; u += 7) {
    b.d(ink, u - 1, 20, 3, 9)
    b.d(iron[0], u, 20, 1, 8)
  }
})
const boards = still(50, 6, (b, w) => {
  b.d(ink, 0, 0, w, 6)
  b.d('#a65d4a', 1, 1, w - 2, 4)
  b.d('#ffcc87', 1, 1, w - 2, 1)
  for (let u = 9; u < w - 2; u += 9) b.d('#7b4442', u, 1, 1, 4)
})

const cageKind = {
  always: true,
  layer: -1,
  floorAt: { kind: 'wood' },
  floor: (it) => it.y,
  start(it) {
    it.y = it.homeY
  },
  step(it) {
    const drum = partner(it, it.of)
    // From the third part of a second on it goes as fast as the drum: a slack chain has to be drawn tight.
    it.y = it.homeY - R(lifts * (drum?.part ?? 0))
  },
  paint(it, b) {
    bars(b.ctx, R(it.x), R(it.y))
  },
  near(it, b) {
    boards(b.ctx, R(it.x), R(it.y) + 6)
  },
}

/** What hung at the other end once. It is only there on the old page, and carries whoever stands on it. */
export const cage = ({ of, ...more }) => ({
  kind: cageKind,
  of,
  era: 'then',
  w: 3 * size,
  h: 4 * size,
  ...more,
})

const workKind = {
  always: true,
  layer: -2,
  paint(it, b) {
    const hung = partner(it, it.of)
    const other = partner(it, it.lifts)
    if (!hung || !other) return
    const [x, y, far] = [R(hung.x), R(it.y), R(other.x)]
    const turn = hung.part * 9
    // The slit in the brick that the chain runs through.
    b.d(ink, x - 3, y, 7, hung.homeY - 46 - y)
    chain(b, x, y, hung.homeY - 44, hung.y)
    chain(b, far, y, other.y - 66, -hung.part * lifts)
    b.d(ink, x - 6, y - 14, far - x + 12, 7)
    b.d('#7b4442', x - 5, y - 13, far - x + 10, 5)
    b.d('#d08a5c', x - 5, y - 13, far - x + 10, 1)
    // From drum to drum runs a belt.
    b.line(ink, x, y - 5, far, y - 11, 3)
    b.line('#a65d4a', x, y - 5, far, y - 11)
    b.line(ink, x, y + 5, far, y + 11, 3)
    b.line('#a65d4a', x, y + 5, far, y + 11)
    wheel(b, x, y, 6, turn, undefined, 4)
    wheel(b, far, y, 12, turn, undefined, 6)
  },
}

/** The two drums over them, in the roof of the pantry, as long as there was anybody to grease them. */
export const drums = ({ of, lifts: other, ...more }) => ({
  kind: workKind,
  of,
  lifts: other,
  era: 'then',
  w: 90,
  h: 20,
  free: true,
  ...more,
})
