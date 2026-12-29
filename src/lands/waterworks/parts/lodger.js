import { ink } from '../../../art/brush.js'
import { otter } from '../../kit/parts/creatures/otter.js'
import { done } from '../../kit/parts/finds/done.js'
import { gift } from '../../kit/parts/finds/gift.js'
import { leftOf, size, topOf } from '../../kit/tiles.js'
import { levelOf, named } from './house.js'

// The otter that has Toma's lunch. It drifts on its back, eats politely, and is somewhere else as soon as she
// comes near. Where water goes from one room to another it goes along; only when there is none left under it,
// it sits, and then one can sit down beside it.
const R = Math.round
const drawing = otter().kind
/** Where it comes up, columns of the land, and where it sits when its room is dry. */
const places = {
  n: { drifts: [97, 109, 127, 144, 152], seat: 110, floor: 60 },
  w: { drifts: [168, 173, 178, 183], seat: 180, floor: 74 },
}
const shy = 4 * size
const thinks = 3

// A tin box with a handle; something red is wound round it like a ring round a napkin.
function tin(b, x, y, shut = true) {
  b.d(ink, x - 9, y - 9, 18, 9)
  b.d('#2f6f70', x - 8, y - 8, 16, 7)
  b.d('#5fb7a2', x - 8, y - 8, 16, 1)
  b.d('#1f515a', x - 8, y - 3, 16, 2)
  if (!shut) {
    b.d(ink, x - 9, y - 16, 18, 7)
    b.d('#1f515a', x - 8, y - 15, 16, 5)
    b.d('#e8a86e', x - 5, y - 9, 6, 2)
    return
  }
  b.d(ink, x - 4, y - 12, 8, 3)
  b.d('#5fb7a2', x - 3, y - 11, 6, 1)
}
function wound(b, x, y) {
  b.d('#7c2f45', x + 1, y - 9, 4, 9)
  b.d('#c4545c', x + 1, y - 9, 3, 9)
  b.d('#ffb0a0', x + 1, y - 9, 1, 8)
  b.d('#ffcf6d', x + 5, y - 5, 4, 2)
}

const kind = {
  always: true,
  layer: 1,
  start(it, w) {
    const { kept } = it.land
    it.mood = 'rest'
    it.pace = it.gait = it.clock = it.moodAt = it.fear = 0
    it.seed = 5
    it.dir = 1
    it.has = !w.gear.has('cable')
    it.under = null
    it.patience = it.offered = 0
    it.spot = 0
    it.deep = 0
    it.goal = it.spot
    it.room = kept.otter
    settle(it)
  },
  // The water takes it along, and it comes up where that comes out.
  marked(it, w, busy) {
    if (!busy.otter) return
    dive(it, w, busy.late + 1.6)
    it.room = it.land.kept.otter
    it.goal = 0
    it.slides = true
  },
  step(it, w, dt) {
    const h = w.hero
    const { land } = it
    it.clock += dt
    it.has = !w.gear.has('cable')
    const { drifts, seat, floor } = places[it.room]
    const level = levelOf(land, it.room)
    const ground = topOf(land.row0 + floor)
    const dry = level > ground - 9
    if (it.deep > 0) {
      it.deep -= dt
      if (w.ticks % 14 === 0 && !it.slides)
        w.puff({ x: it.x, y: level + 3, count: 1, spread: 14, vy: -20, life: 0.4, colors: ['#a5f3ee'] })
      const to = leftOf(land.col0 + drifts[it.goal]) + 8
      it.x += Math.sign(to - it.x) * Math.min(Math.abs(to - it.x), dt * (it.slides ? 4000 : 210))
      it.y = Math.min(level, ground)
      if (it.deep > 0) return
      it.spot = it.goal
      it.slides = false
      w.noise('splash', it.x, it.y, { soft: true })
      w.puff({
        x: it.x,
        y: it.y,
        count: 8,
        spread: 40,
        vy: -70,
        life: 0.5,
        colors: ['#d8f4ff', '#5fb7c6'],
      })
      return
    }
    it.afloat = !dry
    it.atTea = false
    if (!dry && !it.has && tea(it, w, dt, level)) return
    if (dry) return sits(it, w, dt, leftOf(land.col0 + seat) + 8, ground)
    // Water is back. Whatever was offered is taken along again.
    it.offered = it.patience = 0
    it.y = level
    it.x += Math.sin(w.time * 0.31 + it.room.length) * dt * 5
    it.dir = Math.sin(w.time * 0.31) > 0 ? 1 : -1
    if (it.has && Math.floor(w.time / 5) !== Math.floor((w.time - dt) / 5)) w.noise('chew', it.x, it.y - 6, { soft: true }) // prettier-ignore
    const near = Math.abs(h.x - it.x) < shy && Math.abs(h.y - it.y) < 5 * size
    if (!near || !it.has) return
    // Up again wherever she is farthest from.
    const far = drifts.map((col) => Math.abs(leftOf(land.col0 + col) - h.x))
    it.goal = far.indexOf(Math.max(...far))
    dive(it, w, 0.5 + Math.abs(leftOf(land.col0 + drifts[it.goal]) - it.x) / 210)
  },
  paint(it, b, w, t) {
    if (it.deep > 0) return
    const [x, y] = [R(it.x), R(it.y)]
    if (it.afloat) {
      drawing.paint(it, b, w, t)
      if (!it.has) return
      const bob = w.reduced ? 0 : R(Math.sin(t * 1.4 + it.homeX))
      tin(b, x + it.dir, y - 1 + bob, it.clock % 5 > 1.2)
      wound(b, x + it.dir, y - 1 + bob)
      return
    }
    drawing.paint(it, b, w, t)
    if (it.offered || !it.has) return
    // It has already made room for another pair of feet.
    const side=it.dir*48
    for (const u of [-4,4]){
      b.d('#7fb6aa',x+side+u-2,y-2,5,2)
      b.d('#a5f3ee',x+side+u-1,y-3,3)
    }
    // It holds its box a little tighter while she stands about.
    const lunch = it.patience > thinks * 0.4
    tin(b, x + it.dir * 22, y, !lunch)
    wound(b, x + it.dir * 22, y)
    if (it.patience > 0.3) thought(b, x, y - 22, it.patience / thinks)
  },
}

// Somebody has rung over the water (parts/tray.js): it comes along on its back, climbs up beside the pot, eats what
// there is, and goes home.
function tea(it, w, dt, level) {
  const { state } = it.land
  const { tea: laid } = state
  if (!laid || it.room !== 'n') return false
  if (w.time > laid.until + 9) {
    state.tea = null
    dive(it, w, 1)
    return true
  }
  const way = laid.x - it.x
  it.dir = Math.sign(way) || it.dir
  it.y = level
  if (Math.abs(way) > 3) {
    it.x += it.dir * Math.min(Math.abs(way), 110 * dt)
    laid.until = Math.max(laid.until, w.time)
    return true
  }
  it.afloat = false
  it.atTea = true
  it.dir = 1
  it.y = named(it.land, 'tray').y - 10
  if (Math.floor(w.time) !== Math.floor(w.time - dt)) w.noise('chew', it.x, it.y - 6, { soft: true })
  return true
}

function settle(it) {
  const { drifts, seat, floor } = places[it.room]
  const dry = it.land.kept[it.room] < 1
  it.x = leftOf(it.land.col0 + (dry ? seat : drifts[0])) + 8
  it.y = topOf(it.land.row0 + floor)
  it.afloat = !dry
}

function dive(it, w, seconds) {
  if (it.deep <= 0) {
    w.noise('plop', it.x, it.y)
    w.puff({
      x: it.x,
      y: it.y,
      count: 9,
      spread: 50,
      vy: -90,
      life: 0.5,
      colors: ['#d8f4ff', '#5fb7c6'],
    })
  }
  it.deep = seconds
}

// Three dots, one for each second it has thought about it.
function thought(b, x, y, part) {
  for (let n = 0; n < 3; n++) {
    b.d(ink, x - 7 + n * 6, y - 1, 4, 4)
    b.d(part > (n + 0.5) / 3 ? '#fff3bb' : '#42596f', x - 6 + n * 6, y, 2, 2)
  }
}

function sits(it, w, dt, seat, ground) {
  const h = w.hero
  it.y = Math.min(ground, it.y + 160 * dt)
  const rest = seat - it.x
  it.pace = 0
  if (Math.abs(rest) > 2 && !it.offered) {
    it.pace = 60
    it.x += Math.sign(rest) * Math.min(Math.abs(rest), 60 * dt)
    it.gait += 60 * dt
    it.dir = Math.sign(rest)
    return
  }
  if (!it.has) return
  const beside = Math.abs(h.x - it.x) < 90 && Math.abs(h.y - it.y) < 20
  if (it.offered) return
  if (beside) it.dir = h.x > it.x ? 1 : -1
  // When she leaves a pair of prints and steps back it sits down with those.
  const print = w.gear.tools.pocket.print
  const offset = print && Math.abs(print.y-ground) < 6 ? print.x-it.x : 0
  const guest = !beside && Math.abs(offset)>20 && Math.abs(offset)<85
  if (guest) it.dir = Math.sign(offset)
  const still = guest || (beside && h.sit > 0.05)
  const before = it.patience
  it.patience = still ? it.patience + dt : Math.max(0, it.patience - dt * 2)
  for (const n of [1, 2])
    if (before < n && it.patience >= n) w.noise(n === 1 ? 'sniff' : 'chew', it.x, it.y - 8)
  if (it.patience < thinks) return
  // It pushes the box over with its nose.
  it.offered = w.time
  const box = named(it.land, 'gear:cable')
  box.x = R(it.x + it.dir * 30)
  box.y = ground
  w.noise('otter', it.x, it.y - 8)
  w.noise('scrape', box.x, box.y)
}

export const lodger = (more = {}) => ({ kind, id: 'otter', w: 34, h: 14, free: true, ...more })

const holds = { h: 30, up: 9, paint: (b, x, y, open) => tin(b, x, y, open < 0.5) }
const present = gift({ gear: 'cable', from: holds })
const here = (it) => named(it.land, 'otter').offered > 0
/** What it pushes over: the box with the cable round it. It lies wherever the two of them sat. */
export const lunchBox = (more = {}) => ({
  id: 'gear:cable',
  ...present,
  free: true,
  when: (w, it) => here(it),
  ...more,
  kind: {
    ...present.kind,
    use(it, w, h) {
      const event = present.kind.use(it, w, h)
      done(w, it, { y: it.y - 20 })
      return event
    },
    paint: (it, b, w) => here(it) && present.kind.paint(it, b, w),
    light: (it) => (here(it) ? present.kind.light(it) : null),
  },
})
