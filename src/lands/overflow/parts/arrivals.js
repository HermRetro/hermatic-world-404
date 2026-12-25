import { entrust, holderOf, release } from '../../kit/parts/loads/holders.js'
import { curio } from '../../kit/parts/finds/curios.js'

// What she overtakes on her way down arrives after her, one by one and in that order: a cup, a chair, a front
// door, a saucer for the cup and something nobody can name. Each comes down at a pace of its own, as slowly as
// one does when one falls for years, and each lands with a note of its own.
const R = Math.round
const ink = '#0e1530'
// So long before she is down it begins, at the foot of the hole.
const ahead = 2.2
const far = 40
const letters = ['#ffcc87', '#c9a08a', '#7ea6e6', '#fff3bb', '#9f514b']

// `after` seconds after her, `pace` in pixels a second.
const order = [
  { what: 'cup', after: 2, pace: 150, load: true },
  { what: 'chair', after: 4, pace: 120, load: true },
  { what: 'door', after: 11, pace: 60 },
  { what: 'ampersand', after: 60, pace: 12, once: true },
  { what: 'saucer', after: 75, pace: 10 },
]

// Nobody takes anything out of the air. It has long arms, but they are for holding on.
const air = { fast: true, seat: (it) => [it.x, it.y] }

const named = (it, id) => it.land.things.find((one) => one.name === id)
const inTheHole = (it, h) => !!h.ride && Math.abs(h.x - it.x) < 60 && h.y < it.land.top + 60 && h.vy > 60
const settled = (it, w) => w.on(it.land, 'landed')

const kind = {
  always: true,
  layer: 1,
  start(it, w) {
    it.clock = null
    it.waits = 0
    it.falling = false
    it.drops = order.map((one) => ({ ...one, foot: it.feet[one.what], late: 0, down: true, x: 0, y: 0 }))
    for (const one of it.drops) {
      ;[one.x, one.y] = place(it, one)
      one.ground = one.y
    }
    it.saucer = 0
    if (settled(it, w)) it.waits = Infinity
  },
  step(it, w, dt) {
    const h = w.hero
    const falls = inTheHole(it, h)
    if (it.falling && !falls && !h.ride) begin(it, w)
    it.falling = falls
    if (it.clock === null) {
      // Whoever came another way finds everything here, and the last of it after a while.
      if (!settled(it, w) && w.plane.landAt(h.x, h.y - 8) === it.land && (it.waits += dt) > 60)
        land(it, w)
      return
    }
    const lies = !!h.ground || h.swimming
    it.clock += dt * (it.clock < 0 && lies ? 5 : 1)
    if (!lies && it.clock > 0 && !it.lay) it.clock = 0
    it.lay ||= lies
    let left = false
    for (const one of it.drops) if (!one.down && fall(it, w, one, dt)) left = true
    // Let the door finish the opening before the score comes back.
    if (it.clock > 0 && !it.drops.some((one) => one.pace > 50 && !one.down))
      it.land.state.arriving = false
    if (!left) it.clock = null
  },
  paint(it, b, w) {
    for (const one of it.drops) {
      if (one.down ? one.what !== 'saucer' : one.load || one.what === 'door') continue
      const [x, y] = [R(one.x), R(one.y)]
      if (one.what === 'saucer') saucer(b, x, y, one.down || w.reduced ? 0 : w.time)
      else curio('ampersand').draw(b, x, y, 1)
    }
  },
}

function place(it, one) {
  const { left, top } = it.land
  const [col, row, dx = 0] = one.foot
  return [left + col * 16 + 8 + dx, top + row * 16]
}

function begin(it, w) {
  it.clock = -ahead
  it.land.state.arriving = true
  it.lay = false
  for (const one of it.drops) {
    if (one.once && settled(it, w)) continue
    one.late = 0
    if (one.load) {
      const own = named(it, one.what === 'cup' ? it.cup : it.chair)
      const home = own && Math.abs(own.x - one.x) < far && Math.abs(own.y - one.ground) < far
      if (!home || own === w.carried || holderOf(own) || own.gone) continue
      one.own = own
      one.kind = air
      one.has = null
    }
    one.down = false
    height(it, one)
    if (one.load) entrust(w, one.own, one)
    if (one.what === 'door') named(it, it.door).drop = one.ground - one.y
  }
}

function height(it, one) {
  one.y = one.ground - one.pace * Math.max(0, one.after + one.late - it.clock)
}

// True while it is still on its way.
function fall(it, w, one, dt) {
  const h = w.hero
  // It does not come down on anybody's head.
  const under =
    Math.abs(h.x - one.x) < 24 && h.y > one.y && h.y - 40 < one.y + 6 && one.ground - one.y < 60
  if (under) one.late += dt
  height(it, one)
  const door = one.what === 'door' && named(it, it.door)
  if (door) door.drop = one.ground - one.y
  if (one.y < one.ground) return true
  one.down = true
  if (one.load) {
    release(w, one.own)
    one.own.x = one.x
    one.own.y = one.ground
  }
  if (one.once) land(it, w)
  const n = order.findIndex(({ what }) => what === one.what)
  // The first five notes of the road, one for each landing.
  w.play(it, [0, 3, 2, 1, 0][n], {
    name: 'clank',
    sound: 'glass-note',
    pitch: 0.5,
    up: it.y - one.y + 12,
    aside: one.x - it.x,
  })
  if (one.pace > 50) {
    const sound = door ? 'slam' : one.what === 'cup' ? 'porcelain' : 'wood'
    w.noise(sound, one.x, one.y, { volume: door ? 0.88 : 0.55 })
    w.puff({
      x: one.x,
      y: one.y - 2,
      count: door ? 18 : 8,
      spread: 90,
      vy: -90,
      gravity: 380,
      life: 0.9,
      size: 2,
      colors: letters,
    })
    if (door) w.shake = 0.15
  }
  return false
}

const land = (it, w) => {
  it.waits = Infinity
  if (!settled(it, w)) w.set(it.land, 'landed', true, true)
}

// It wobbles on its way as only a saucer can.
function saucer({ d }, x, y, t) {
  const tilt = R(2 * Math.sin(t * 2.3))
  for (let n = 0; n < 12; n++) {
    const v = y - 3 + R(((n - 5.5) / 6) * tilt)
    d(ink, x - 9 + n * 1.5, v - 1, 3, 4)
    d(n % 4 === 1 ? '#4f7fd0' : '#fff3d6', x - 9 + n * 1.5, v, 2, 1)
    d('#a9bfd6', x - 8 + n * 1.5, v + 1, 1, 1)
  }
}

/**
 * Everything that comes after her. It stands under the hole. `feet` says for each of them the column, the row of
 * the floor and pixels to the side; `cup`, `chair` and `door` are the ids of those that stay to be used.
 * Sets `landed` for good once the last find has come down.
 */
export const arrivals = (options) => ({ kind, w: 96, h: 16, free: true, ...options })
