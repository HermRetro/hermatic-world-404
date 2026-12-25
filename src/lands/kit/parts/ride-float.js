import { emit } from '../../../lighting/lights.js'
import { hands } from '../../stance.js'
import { ride } from '../ride.js'
import { surfaceFrom } from './ride-path.js'
import { facing } from './ride-rails.js'
import * as art from './ride-art.js'

const { ink, plum, violet, red, rose, peach, cream, wood, iron, brass } = art
const R = Math.round
const drops = ['#a5f3ee', '#5fb7c6', '#2f7f97']

// ---- the boat ----

const hull = 72
// How high its side stands above the keel, one entry for every column.
const sheer = Array.from({ length: hull }, (_, u) => {
  const k = Math.abs(u - hull / 2 + 0.5) / (hull / 2)
  return { top: 9 - R(9 * k ** 3), foot: 21 - R(9 * k ** 5) }
})

const inside = art.sprite(hull, 24, (b) => {
  for (const [u, { top }] of sheer.entries()) {
    b.d(ink, u, top, 1, 9)
    if (u > 4 && u < hull - 5) b.d(wood.deep, u, top + 2, 1, 7)
  }
  // The bench, and a coil of rope nobody has needed yet.
  b.d(ink, 22, 10, 13, 5)
  b.d(wood.light, 23, 11, 11, 2)
  b.disk(ink, 51, 11, 6, 3)
  b.disk('#d48a59', 51, 11, 5, 2)
  b.disk(ink, 51, 11, 2, 1)
})

const planks = art.sprite(hull, 24, (b) => {
  for (const [u, { top, foot }] of sheer.entries()) {
    const v = top + 3
    b.d(ink, u, v - 1, 1, foot - v + 3)
    if (u < 1 || u > hull - 2) continue
    b.d(wood.face, u, v, 1, foot - v + 1)
    b.d(wood.dark, u, R(v + (foot - v) * 0.62), 1, foot - R(v + (foot - v) * 0.62) + 1)
    b.d(wood.light, u, v, 1, 3)
    b.d(peach, u, v, 1, 1)
    b.d(wood.deep, u, R(v + (foot - v) * 0.4), 1, 1)
  }
  // A hole, mended with the lid of a tin.
  b.d(ink, 47, 14, 9, 6)
  b.d(iron.face, 48, 15, 7, 4)
  b.d(iron.light, 48, 15, 7, 1)
  for (const u of [48, 54]) b.d(peach, u, 17)
  for (const u of [12, 30, 62]) b.d(peach, u, 14)
  b.d(cream, 17, 14, 7, 1)
  b.d(cream, 19, 16, 5, 1)
})

const frog = (leaping) =>
  art.sprite(
    18,
    14,
    art.inked((b) => {
      b.disk('#46625c', 8, 9, 5, 3)
      b.disk('#91ac76', 9, 8, 4, 2)
      b.d('#91ac76', 11, 4, 3, 3)
      b.d(cream, 12, 4, 2, 2)
      b.d(ink, 13, 4, 1, 2)
      b.d('#d5d38f', 9, 10, 5, 1)
      if (leaping) b.line('#46625c', 5, 10, 1, 12, 2)
      else {
        b.d('#46625c', 2, 11, 6, 1)
        b.d('#91ac76', 12, 11, 2, 1)
      }
    }),
  )
const resting = frog(false)
const leaping = frog(true)

// Some water at this column, looked for from a little above a shore downwards.
function waterBy(w, x, y) {
  for (let v = y - 40; v < y + 160; v += 8) {
    const level = w.levelAt(x, v)
    if (level !== null) return level
  }
  return null
}

// Where it is moored: over the first water beyond a shore, its whole length afloat.
function mooring(w, end, way, moor) {
  for (let n = 0; n < 480; n += 4) {
    const level = waterBy(w, end.x + way * n, end.y)
    if (level !== null) return { x: end.x + way * (n + hull / 2), y: level }
  }
  return { x: end.x + way * moor * 16, y: end.y + 16 }
}

function bump(it, w, rock) {
  rock.struck = w.time
  it.v *= 0.35
  it.jolt = 0.4
  it.scared = w.time
  w.call('thud', rock.x, it.y, it, 220)
  w.noise('splash', rock.x, it.y)
  w.puff({
    x: rock.x,
    y: it.y - 4,
    wide: 8,
    count: 16,
    vy: -110,
    spread: 60,
    gravity: 380,
    life: 0.8,
    colors: drops,
  })
}

// The long oar over the stern, held where her hands are.
function oar(it, b, w) {
  const { trip } = it
  const side = facing(it)
  const lock = { x: R(it.x) - side * 27, y: R(it.y) - 14 }
  const going = trip?.phase === 'go'
  const hand = going ? hands(w.hero).back : { x: lock.x + side * 30, y: lock.y + 1 }
  const far = Math.max(8, Math.abs(hand.x - lock.x))
  const fall = going ? (hand.y - lock.y) / far : 0.02
  // Beyond the lock it goes on as straight as wood does.
  const reach = 24
  const tip = { x: lock.x - side * reach, y: lock.y + (going ? Math.max(8, 14 - fall * 9) : 2) }
  b.line(ink, hand.x, hand.y - 1, lock.x, lock.y - 1, 4)
  b.line(ink, lock.x, lock.y - 1, tip.x, tip.y - 1, 4)
  b.line(wood.light, hand.x, hand.y, lock.x, lock.y, 2)
  b.line(wood.face, lock.x, lock.y, tip.x, tip.y, 2)
  b.d(ink, tip.x - side * 5 - 5, tip.y - 2, 12, 6)
  b.d(wood.face, tip.x - side * 5 - 4, tip.y - 1, 10, 4)
  b.d(peach, tip.x - side * 5 - 4, tip.y - 1, 10, 1)
  b.d(ink, lock.x - 2, lock.y - 3, 5, 6)
  b.d(iron.light, lock.x - 1, lock.y - 2, 3, 2)
}

/**
 * A mended rowing boat between two shores. It follows the water when that rises or falls, and lies stuck
 * without any. Down (or Up) at a rock pushes off from it; whoever does not bumps and loses speed.
 * E asks the frog on the bow. Jump goes overboard.
 * Options: `to` (a place on the other shore), `rocks` (squares to the right of the start), `moor` (squares
 * from the shore to the boat where the water comes from a pool; map water is found by itself), `from`,
 * `far`, `when`, `halfway`, `sets`.
 */
export const boat = ride({
  w: hull,
  h: 26,
  word: 'Row',
  call: 'Ring',
  stance: 'crank',
  seat: { x: 1, y: 5 },
  deck: { half: 30, up: 6 },
  bore: { w: 84, h: 62 },
  brisk: 0.72,
  pull: 0,
  run: 'swim',
  stride: 52,
  toot: 'frog',
  lay(it, w) {
    const [a, z] = it.ends
    const way = Math.sign(z.x - a.x) || 1
    const from = mooring(w, a, way, it.moor ?? 4)
    const to = mooring(w, z, -way, it.moor ?? 4)
    return [from, { x: to.x, y: from.y }]
  },
  stuck: (it) => it.dry,
  start(it, w) {
    it.stones = (it.rocks ?? []).map((squares) => {
      const x = it.ends[0].x + squares * 16
      const bed = surfaceFrom(w, x, it.line.ys[0] + 4, 240) ?? it.line.ys[0] + 12
      return { x, bed, s: Math.abs(x - it.line.xs[0]), struck: -9, side: 0 }
    })
    it.afloat = null
    it.dry = false
    it.level = it.line.ys[0]
    float(it, w, 1)
  },
  step(it, w, dt) {
    float(it, w, dt)
    if (it.v > 60 && w.ticks % 6 === 0)
      w.puff({
        x: it.x + it.way * Math.sign(it.tx) * 34,
        y: it.y - 2,
        vx: it.v * 0.3 * it.way,
        vy: -46,
        spread: 18,
        count: 1,
        life: 0.5,
        gravity: 260,
        colors: drops,
      })
  },
  pace(it, w, h, input) {
    // One pull after the other: it surges and glides.
    it.trip.turn = it.travel / 52
    const clear = input.down || input.up
    for (const rock of it.stones) {
      const side = Math.sign(it.s + it.way * 40 - rock.s)
      if (rock.side && side !== rock.side && it.v > 60) {
        if (clear) {
          w.noise('wood', rock.x, it.y)
          rock.struck = w.time - 0.6
        } else bump(it, w, rock)
      }
      rock.side = side
    }
    return w.reduced ? 1 : 1 + 0.16 * Math.sin(it.travel * 0.121)
  },
  paint(it, b, w, t) {
    const y = it.y + 9 - (it.jolt > 0 && !w.reduced ? 1 : 0)
    const side = facing(it)
    const flip = side < 0
    inside(b.ctx, it.x, y, { flip })
    const x = R(it.x) + side * 28
    b.d(ink, x - 1, R(y) - 43, 4, 22)
    b.d(wood.face, x, R(y) - 43, 2, 22)
    b.d(ink, x - side * 5 - 3, R(y) - 45, 11, 3)
    b.d(peach, x - side * 5 - 2, R(y) - 44, 9, 1)
    art.lamp(b, x - side * 6, R(y) - 41)
    emit(b.ctx, x - side * 6, y - 32, 70)
    // The passenger. He was here first.
    const since = w.time - Math.max(it.scared ?? -9, it.tooted ?? -9)
    const air = since < 0.7 ? 4 * (since / 0.7) * (1 - since / 0.7) : 0
    const drawing = air ? leaping : resting
    drawing(b.ctx, it.x + side * 19, R(y) - 14 - air * 20 + (Math.sin(t) > 0.8 ? 1 : 0), { flip })
  },
  near(it, b, w, t) {
    const y = it.y + 9 - (it.jolt > 0 && !w.reduced ? 1 : 0)
    planks(b.ctx, it.x, y, { flip: facing(it) < 0 })
    oar(it, b, w)
    // Its own small wave along the side.
    const level = R(it.y) + 3
    for (let u = -34; u < 34; u += 6) {
      const v = w.reduced ? 0 : R(0.8 * Math.sin(u * 0.5 + t * 3))
      b.d('#2f7f97', it.x + u, level + v + 1, 6, 4)
      b.d(u % 12 ? '#a5f3ee' : '#5fb7c6', it.x + u, level + v, 5, 1)
    }
  },
  light: (it) => ({ x: it.x + (it.face ?? 1) * 22, y: it.y - 24, radius: 72 }),
  live(it, b, w, t) {
    for (const rock of it.stones) {
      const y = R(it.level)
      const wobble = !w.reduced && w.time - rock.struck < 0.3 ? 1 : 0
      // It stands on the bed, so it only shows more of itself when the water falls.
      const top = rock.bed - it.line.ys[0] + 26
      b.rock(rock.x + 13, rock.bed + 3, 13, top - 10)
      b.rock(rock.x + wobble, rock.bed + 4, 19, top)
      // The evening on its shoulder, and weed where the water ends.
      const crown = rock.bed + 4 - top
      b.d('#7d6484', rock.x + wobble - 8, crown + 1, 15, 3)
      b.d('#d48a59', rock.x + wobble - 9, crown + 1, 13, 1)
      b.d(peach, rock.x + wobble - 6, crown, 8, 1)
      b.d('#8a5262', rock.x + wobble - 12, crown + 5, 4, 5)
      b.d('#94ffe7', rock.x - 11, y - 1, 7, 2)
      b.d('#46625c', rock.x - 12, y + 1, 9, 2)
      const wave = w.reduced ? 0 : R(Math.sin(t * 2 + rock.x))
      b.d('#a5f3ee', rock.x - 20 - wave, y + 2, 9, 1)
      b.d('#a5f3ee', rock.x + 17 + wave, y + 2, 11, 1)
    }
  },
  post(b, end, it, w) {
    const out = (end.which ? 1 : -1) * (Math.sign(it.ends[1].x - it.ends[0].x) || 1)
    art.bellPost(b, end, w, out, 24)
    // A bollard, and the rope while the boat lies here.
    const at = end.which ? it.line.length : 0
    const x = end.x - out * 8
    b.d(ink, x - 4, end.y - 11, 9, 13)
    b.d(wood.face, x - 3, end.y - 10, 7, 11)
    b.d(peach, x - 3, end.y - 10, 7, 1)
    b.d(rose, x - 3, end.y - 6, 7, 2)
    if (!it.trip && it.bound === null && Math.abs(it.s - at) < 1)
      art.cord(b, x, end.y - 6, it.x + out * 33, it.y - 9, 5)
  },
})

function float(it, w, dt) {
  const goal = waterBy(w, R(it.x), R(it.level))
  it.dry = goal === null && w.awake.length > 0
  if (goal === null) return
  it.level += (goal - it.level) * Math.min(1, dt * 6)
  const swell = w.reduced ? 0 : 1.2 * Math.sin(w.time * 1.9 + it.homeX)
  it.dy = it.level - it.line.ys[0] + swell
}

// ---- the balloon ----

const skin = art.sprite(
  92,
  104,
  art.inked((b) => {
    const tones = [red, peach, rose, cream, rose, peach, red]
    for (let v = 2; v < 90; v++) {
      const k = v < 44 ? Math.sqrt(1 - ((44 - v) / 42) ** 2) : 1 - ((v - 44) / 46) ** 2 * 0.76
      const half = Math.max(3, 43 * k)
      for (let u = -R(half); u < R(half); u++) {
        // Stripes follow the round of it, and the lower right lies in the shade.
        const lane = Math.asin(Math.max(-1, Math.min(1, u / half))) / Math.PI + 0.5
        const n = Math.min(6, Math.floor(lane * 7))
        const deep = u / 43 + (v - 30) / 90
        const seam = Math.abs(lane * 7 - Math.round(lane * 7)) * half < 3 && Math.abs(u) > 1
        let tone = tones[n]
        if (deep > 0.55) tone = n % 2 ? wood.light : '#7a3f52'
        if (deep > 0.95) tone = n % 2 ? wood.dark : '#5a2f48'
        if (seam && deep < 0.95) tone = deep > 0.55 ? '#5a2f48' : wood.light
        b.d(tone, 46 + u, v)
      }
    }
    // A patch cut from a shirt, buttons still on.
    b.d(ink, 24, 47, 15, 14)
    b.d('#478d91', 25, 48, 13, 12)
    b.d('#94ffe7', 25, 48, 13, 1)
    for (const v of [51, 56]) b.d(cream, 31, v, 2, 2)
    b.d(iron.dark, 36, 90, 20, 5)
    b.d(brass.face, 36, 90, 20, 2)
    b.d(peach, 36, 90, 12, 1)
  }),
)

const rig = art.sprite(34, 58, (b) => {
  for (const [x, X] of [
    [3, 8],
    [30, 25],
    [12, 13],
    [21, 20],
  ]) {
    b.line('#452b3e', x + 1, 37, X + 1, 0)
    b.line('#d48a59', x, 37, X, 0)
  }
  b.d(ink, 2, 36, 30, 20)
  b.d(wood.deep, 3, 37, 28, 18)
})

const wicker = art.sprite(38, 24, (b) => {
  b.d(ink, 2, 2, 34, 21)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 8; i++) {
      const odd = (i + j) % 2
      b.d(odd ? wood.light : wood.face, 3 + i * 4, 4 + j * 4, 4, 3)
      b.d(odd ? peach : wood.dark, 3 + i * 4, (odd ? 4 : 6) + j * 4, odd ? 2 : 4, 1)
    }
  b.d(ink, 0, 0, 38, 5)
  b.d(wood.light, 1, 1, 36, 3)
  b.d(peach, 1, 1, 36, 1)
  // Bags of sand on hooks. One has a hole.
  for (const x of [4, 28]) {
    b.d(ink, x, 5, 7, 11)
    b.d('#a9835f', x + 1, 6, 5, 9)
    b.d(peach, x + 1, 6, 2, 8)
    b.d(ink, x + 2, 7, 3, 1)
  }
})

const burning = (it) => it.fire > 0.05
const sinks = (it) => it.ty * it.way > 0.05

/**
 * A basket under a patched balloon. Holding the way up burns, light and heat and all; holding the way down
 * lets the air out; with nothing held it hangs on the wind and drifts on slowly. Jump lets go.
 * Options: `to` (straight up, or slanting, or over several points), `from`, `far`, `when`, `halfway`,
 * `sets`. It needs nine open squares above its foot; through rock it cuts its own wide shaft.
 */
export const balloon = ride({
  w: 38,
  h: 60,
  word: 'Climb in',
  call: 'Wave',
  ring: 'whistle',
  toot: 'whistle',
  seat: { y: 4 },
  deck: { half: 15, up: 4 },
  bore: { w: 104, h: 158 },
  brisk: 0.8,
  pull: 0,
  run: (it) => (sinks(it) ? 'steam' : 'flare'),
  stride: 110,
  start(it) {
    it.fire = 0
  },
  pace(it, w, h, input) {
    const held = input.up || input.down || input.left || input.right
    it.trip.stance = held && !sinks(it) ? 'glide' : 'stand'
    return held ? 1 : 0.55
  },
  aboard(it, w, h, input) {
    it.held = (input.up || input.down || input.left || input.right) && !sinks(it)
  },
  step(it, w, dt) {
    const hot = it.trip ? it.held : it.bound !== null && !sinks(it)
    it.fire = Math.max(0, Math.min(1, it.fire + (hot ? 5 : -3) * dt))
    it.dx = w.reduced ? 0 : 3 * Math.sin(w.time * 0.9 + it.homeX) * Math.min(1, it.v / 60)
    // The hole in the bag.
    if (it.v > 30 && w.ticks % 14 === 0)
      w.puff({ x: it.x + 13, y: it.y - 5, count: 1, spread: 5, vy: 10, gravity: 240, life: 0.8 })
  },
  depart(it, w) {
    w.noise('flare', it.x, it.y - 50)
  },
  light: (it) => ({ x: it.x, y: it.y - 48, radius: 52 + 50 * it.fire, hot: burning(it) }),
  paint(it, b, w, t) {
    const x = R(it.x)
    const y = R(it.y)
    // Filled with heat it stands up straight; cold it leans a little.
    const sway = w.reduced ? 0 : (0.03 + 0.05 * (1 - it.fire)) * Math.sin(w.time * 0.9 + it.homeX)
    skin(b.ctx, x, y - 54, { sway })
    rig(b.ctx, x, y - 1)
    b.d(ink, x - 6, y - 50, 13, 6)
    b.d(iron.face, x - 5, y - 49, 11, 4)
    b.d(iron.light, x - 5, y - 49, 11, 1)
    const tall = 3 + R(13 * it.fire) + (burning(it) && !w.reduced ? R(1.5 * Math.sin(t * 11)) : 0)
    for (let i = 0; i < tall; i++) {
      const half = R((1 - i / tall) * (1 + 3 * it.fire))
      b.d(
        i < tall * 0.4 ? cream : i < tall * 0.7 ? peach : '#ed965b',
        x - half,
        y - 51 - i,
        2 * half + 1,
      )
    }
    emit(b.ctx, x, y - 54, 56 + 46 * it.fire, undefined, 0.7 + 0.4 * it.fire)
  },
  near: (it, b) => wicker(b.ctx, it.x, it.y),
  post(b, end, it, w) {
    const out = (end.which ? 1 : -1) * (Math.sign(it.ends[1].x - it.ends[0].x) || 1)
    // A mast with a windsock that also calls it.
    const u = end.x + out * 34
    art.beam(b, u, end.y - 62, end.y + 3, 5)
    b.d(ink, u - 4, end.y - 64, 9, 4)
    b.d(peach, u - 3, end.y - 63, 7, 1)
    const since = w.time - (end.rung ?? -9)
    const wild = since < 1.5 ? 2.4 : 0.8
    for (let i = 0; i < 22; i++) {
      const lift = w.reduced ? R(i * 0.2) : R(i * 0.2 + wild * Math.sin(w.time * 3 - i * 0.4) * (i / 14))
      const half = 5 - R(i * 0.13)
      const v = end.y - 55 + lift
      const x = u + out * (3 + i)
      b.d(ink, x, v - half - 1, 1, 2 * half + 2)
      b.d(Math.floor(i / 5) % 2 ? cream : red, x, v - half, 1, 2 * half)
      b.d(Math.floor(i / 5) % 2 ? '#c9b490' : '#6d3945', x, v + half - 2, 1, 2)
    }
    b.d(ink, end.x - 24, end.y - 1, 49, 4)
    b.d(plum, end.x - 23, end.y, 47, 2)
    b.d(peach, end.x - 23, end.y, 47, 1)
  },
})
