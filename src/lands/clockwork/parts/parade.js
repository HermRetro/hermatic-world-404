import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { sweep } from '../../kit/parts/movers/machinery.js'
import { done } from '../../kit/parts/finds/done.js'
import { figures } from '../look/figures.js'
import { numeral, roman, widthOf } from '../look/numerals.js'

// At every full hour a painted figure rises through the trap beside the dial, waits, glides past the dial on its
// disc and is gone through a small door. At four the disc comes up with nobody on it, waits just as politely, and
// goes. Whoever takes the free place is let in as well.
const R = Math.round
const ink = '#17101c'
const size = 16
const half = 15
const waits = 4
const rises = 1.4
const pace = 48
// The disc stands so many pixels over whatever it glides along.
const over = 6

/** Whether anybody has been drawn for this hour. */
export const seated = (hour, four) => hour !== 4 || four

// The way of its upper side from the trap to the end of the line, in pixels from the trap.
function line({ rise, long }) {
  const points = [
    [0, 0],
    [0, -rise - over],
    [17.4 * size, -rise - over],
    [18.6 * size, -over],
    [long, -over],
  ]
  let far = 0
  return points.map(([x, y], n) => {
    if (n) far += Math.hypot(x - points[n - 1][0], y - points[n - 1][1])
    return { x, y, far }
  })
}
function along(way, far) {
  const n = Math.max(
    1,
    way.findIndex((one) => one.far >= far),
  )
  const [a, b] = [way[n - 1], way[n]]
  const part = Math.min(1, (far - a.far) / (b.far - a.far))
  return [a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part]
}

// What lies under the line: the floor with the trap, a step, the plinth, a step, and the floor again.
const steps = [
  [32, 48, 16],
  [48, 256, 32],
  [256, 272, 16],
]
const upAt = (dx) => steps.find(([from, to]) => dx >= from && dx < to)?.[2] ?? 0

// A low rail behind the place, so that one sees somebody belongs there.
const rail = still(36, 20, ({ d }) => {
  for (const x of [2, 31]) {
    d(ink, x - 1, 1, 5, 19)
    d('#a8624a', x, 2, 3, 18)
    d('#ffcc87', x, 2, 1, 18)
    d('#ffe3a0', x, 1, 3, 2)
  }
  d(ink, 2, 5, 32, 4)
  d('#d98a52', 4, 6, 28, 2)
  d('#ffcc87', 4, 6, 28, 1)
})
const plate = still(40, 16, ({ d }) => {
  for (const [y, x, w] of [
    [0, 5, 30],
    [1, 2, 36],
    [2, 1, 38],
    [3, 1, 38],
    [4, 2, 36],
    [5, 5, 30],
  ])
    d(ink, x, y, w, 1)
  d('#85494a', 3, 2, 34, 2)
  d('#d98a52', 3, 1, 34, 1)
  d('#fff0c0', 6, 1, 22, 1)
  d('#5c344a', 5, 4, 30, 1)
})

const discKind = {
  always: true,
  layer: 2,
  steps: 'metal',
  start(it) {
    Object.assign(it, { x: it.homeX, y: it.homeY, hour: null, phase: 'down', left: 0, far: 0, up: 0 })
    it.way = line(it)
    it.aboard = false
    // Who has just gone by is not in the room behind the door.
    it.out = null
  },
  box: (it) =>
    it.hour === null
      ? null
      : { left: R(it.x) - half, right: R(it.x) + half, top: R(it.y), bottom: R(it.y) + 4, ledge: true },
  step(it, w, dt) {
    const struck = w.sky.struck
    if (it.hour === null) {
      if (struck === null) return
      const hour = struck % 12 || 12
      Object.assign(it, { hour, phase: 'up', left: rises, far: 0, up: 0, out: hour })
      it.full = seated(hour, w.on(it.land, 'four'))
      w.noise('gears', it.x, it.y, { range: 700 })
      return
    }
    it.left -= dt
    if (it.phase === 'up') {
      it.up = Math.min(1, 1 - it.left / rises)
      if (it.left > 0) return
      Object.assign(it, { phase: 'waits', left: waits })
      w.noise('settle', it.x, it.y, { range: 700 })
    } else if (it.phase === 'waits') {
      if (it.left > 0) return
      it.phase = 'goes'
      w.noise('ratchet', it.x, it.y, { range: 700 })
    } else if (it.phase === 'goes') glideOn(it, w, dt)
    else if (it.phase === 'sinks') {
      it.up = Math.max(0, it.left / rises)
      if (it.left > 0) return
      if (w.hero.ground === it) w.hero.ground = null
      Object.assign(it, { hour: null, out: null, phase: 'down', x: it.homeX, y: it.homeY })
    }
  },
  light: (it) => (it.hour === null ? null : { x: it.x, y: it.y - 20, radius: 40 }),
  paint(it, b) {
    if (it.hour === null) return
    const [x, y] = [R(it.x), R(it.y)]
    // The rod it stands on runs in the groove below.
    const ground = R(it.homeY) - upAt(x - R(it.homeX))
    if (y < ground - 1) {
      b.d(ink, x - 3, y + 4, 7, ground - y - 2)
      b.d('#a8624a', x - 2, y + 4, 5, ground - y - 2)
      b.d('#ffcc87', x - 2, y + 4, 1, ground - y - 2)
    }
    if (it.up > 0) {
      const { ctx } = b
      const low = R((1 - it.up) * 52)
      ctx.save()
      ctx.beginPath()
      ctx.rect(x - 24, y - 60, 48, 61)
      ctx.clip()
      rail(ctx, x, y + 1 + low)
      if (it.full) figures[it.hour](ctx, x, y + low)
      else if(it.phase==='waits'){
        for(let n=0;n<waits;n++) b.d(n<it.left?'#fff3bb':ink,x-10+n*6,y-14,3,3)
      }
      ctx.restore()
    }
    plate(b.ctx, x, y + 15)
    const word = roman(it.hour)
    const wide = widthOf(word) + 6
    b.d(ink, x - (wide >> 1) - 1, y + 3, wide + 2, 11)
    b.d('#fff3bb', x - (wide >> 1), y + 4, wide, 9)
    b.d('#ffcc87', x - (wide >> 1), y + 12, wide, 1)
    numeral(b.d, word, x, y + 6, ink)
    emit(b.ctx, x, y - 14, 46, 0xffc070, 0.5)
  },
}

function glideOn(it, w, dt) {
  const aboard = w.rests(w.hero.ground, it)
  // The door opens for whoever stands on it, and there is nobody at four.
  it.aboard = aboard && !it.full
  it.guest = it.full || it.aboard
  const end = it.way.at(-1).far - (it.guest ? 0 : it.short)
  it.far = Math.min(end, it.far + pace * dt)
  const [x, y] = along(it.way, it.far)
  sweep(w, it, it.homeX + x, it.homeY + y)
  if (it.far < end) return
  Object.assign(it, { phase: 'sinks', left: rises })
  // The figure walks off where nobody looks; the disc goes down into the floor.
  sweep(w, it, it.x, it.homeY)
  w.noise('settle', it.x, it.y)
}

/**
 * Its square is the trap. `rise` is how high the plinth is that lies on its way, `long` how far it goes in all and
 * `short` how much of that lies behind the door, in pixels.
 * @param {any} options
 */
export const parade = (options) => ({ kind: discKind, w: 32, h: 6, free: true, ...options })

const frame = still(40, 62, ({ d, disk }, w, h) => {
  const x = w / 2
  for (let v = 0; v < 14; v++) {
    const a = 17 * Math.sqrt(1 - ((14 - v) / 14) ** 2)
    d(ink, x - a - 1, h - 62 + v, 2 * a + 2, 1)
  }
  d(ink, x - 18, h - 48, 36, 48)
  for (let v = 1; v < 14; v++) {
    const a = 16 * Math.sqrt(1 - ((14 - v) / 13.5) ** 2)
    d('#d98a52', x - a, h - 62 + v, 2 * a, 1)
  }
  d('#a8624a', x - 17, h - 48, 34, 48)
  d('#ffcc87', x - 17, h - 48, 2, 48)
  d('#ffe3a0', x - 9, h - 60, 14, 1)
  d('#5c344a', x + 14, h - 48, 2, 48)
  d(ink, x - 13, h - 48, 26, 48)
  // A small brass sun over it, for whoever has a part to play.
  disk(ink, x, h - 54, 4)
  disk('#fff3bb', x, h - 54, 2)
})
const leaf = still(24, 47, ({ d }) => {
  d('#1f4a4a', 0, 0, 24, 47)
  d('#2f6d63', 0, 0, 22, 46)
  d('#4fa088', 0, 0, 2, 46)
  for (const y of [4, 25]) {
    d('#1f4a4a', 5, y, 14, 17)
    d('#275a55', 6, y + 1, 12, 15)
  }
  d(ink, 18, 23, 3, 3)
  d('#ffcc87', 18, 23, 2, 2)
})

const doorKind = {
  touchedBy:{ bobbin:true, key:true },
  toolPoint: (it,w)=>({x:it.x+Math.sign(w.hero.x-it.x)*9, y:it.y-20}),
  always: true,
  layer: -1,
  start(it) {
    it.knocked = -99
    it.ajar = 0
    it.disc = null
  },
  box(it, w) {
    if (w.on(it.land, 'four')) return null
    const { disc } = it
    // Whoever rides in on the free place finds it open. Behind a figure there is no room for two.
    const free = disc?.hour != null && disc.aboard && disc.far > disc.way.at(-1).far - disc.short - 20
    return free ? null : { left: it.x - 7, right: it.x + 7, top: it.y - 48, bottom: it.y - over - 2 }
  },
  step(it, w, dt) {
    it.disc ??= it.land.things.find((one) => one.kind === discKind)
    const { disc } = it
    const h = w.hero
    const inside = h.x > it.x + 14 && h.x < it.x + 220 && Math.abs(h.y - it.y) < 40 && h.y <= it.y + 2
    const near = Math.abs(h.x - it.x) < 34 && Math.abs(h.y - it.y) < 20
    const four = w.on(it.land, 'four')
    const guest = disc?.phase === 'goes' && disc.guest && Math.abs(disc.x - it.x) < 40 && disc.far > 60
    const open = guest || (four && near)
    if (open && !it.ajar) w.noise('door', it.x, it.y - 20)
    const before = it.ajar
    it.ajar = Math.max(0, Math.min(1, it.ajar + (open ? 4 : -3) * dt))
    if (!it.ajar && before) w.noise('shut', it.x, it.y - 20)
    if (inside && !four) done(w, it)
  },
  prompt: (it, w) => (it.ajar || w.on(it.land, 'four') ? null : 'Knock'),
  use(it, w) {
    it.knocked = w.time
    w.call('knock', it.x, it.y - 20, it, 120)
    // Somebody behind it holds his breath.
    w.noise('hush', it.x + 60, it.y - 20)
    return 'operate'
  },
  light: (it) => (it.ajar ? { x: it.x, y: it.y - 24, radius: 60 * it.ajar } : null),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    frame(b.ctx, x, y)
    const part = w.reduced ? R(it.ajar) : it.ajar
    b.d('#7c4a34', x - 12, y - 47, 24, 47)
    b.d('#c57351', x - 12, y - 30, 24, 30)
    b.d('#ffb35c', x - 8, y - 22, 16, 22)
    if (part) emit(b.ctx, x, y - 24, 70, 0xffb35c, part)
    const wide = R(24 * (1 - part * 0.82))
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 12, y - 47, wide, 47)
    ctx.clip()
    leaf(ctx, x + wide - 24, y)
    ctx.restore()
    // Four lamps in the sill answer a knock, as on the free rail.
    if (!part && !w.on(it.land,'four')) {
      const age = w.time-it.knocked
      const lit = age<4 ? (w.reduced ? 4 : 1+Math.floor(age*4)) : 0
      numeral(b.d,roman(4),x,y-38,lit?'#fff3bb':'#789382')
      for(let n=0;n<4;n++) b.d(n<lit?'#fff3bb':'#112428',x-9+n*5,y-7,3,3)
    }
    if (part > 0.1) b.d(ink, x - 12 + wide, y - 47, 1, 47)
  },
}

/** The small door at the end of the line. */
export const stageDoor = (more) => ({ kind: doorKind, w: 28, h: 48, sets: 'four', ...more })

// The groove the rod runs in: let into the floor, over the plinth and down again.
export const groove = {
  layer: -6,
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    const flat = (u, v, long) => {
      b.d(ink, x + u, y + v + 2, long, 3)
      b.d('#ffcc87', x + u, y + v + 5, long, 1)
      for (let n = 8; n < long - 4; n += 24) b.d('#fff0c0', x + u + n, y + v + 3, 2, 1)
    }
    for (const [from, to, up] of steps) flat(from, -up, to - from)
    flat(272, 0, it.long - 272)
    // The trap.
    b.d(ink, x - 17, y, 34, 2)
    b.d('#d98a52', x - 16, y, 32, 1)
    b.d(ink, x - 1, y, 2, 6)
  },
}
