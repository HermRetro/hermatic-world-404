import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'
import { leftOf, topOf } from '../../kit/tiles.js'
import { dusky } from './sight.js'

// The small lights of the marsh. All of them look alike and mean no harm. One kind goes ahead of her to where
// something is, one goes ahead to the deepest water, and one is shy and only comes along behind her back. The
// first and the last have a picture in the water.
const R = Math.round
const ahead = 7 * 16
const behind = 3 * 16
const sees = 26 * 16
const quick = 235
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

/** Where the middle of a square of its land is. */
const spot = (land, [col, row]) => ({ x: leftOf(land.col0 + col) + 8, y: topOf(land.row0 + row) + 8 })

const start = (it, w) => {
  it.way = (it.path ?? [it.home]).map((one) => spot(it.land, one))
  it.lengths = [0]
  for (let n = 1; n < it.way.length; n++)
    it.lengths.push(
      it.lengths[n - 1] + Math.hypot(it.way[n].x - it.way[n - 1].x, it.way[n].y - it.way[n - 1].y),
    )
  it.room = it.cols?.map((col) => spot(it.land, [col, 0]).x)
  it.s = 0
  it.shine = 0
  it.shy = { mood: 'home', at: 0, trail: [], looked: 0, leaves: 0, dived: null, stood: 0, passed: false }
  it.perched = false
  it.rested = 0
  Object.assign(it, it.way[0])
  // It has found its place long ago.
  if (it.into && w.kept(lampOf(it))) it.shy.mood = 'in'
}

const lampOf = (it) => (it.lamp ??= it.land.things.find((one) => one.name === it.into))

function along(it, s) {
  const last = it.way.length - 1
  if (!last) return it.way[0]
  let n = 1
  while (n < last && it.lengths[n] < s) n++
  const u = clamp((s - it.lengths[n - 1]) / (it.lengths[n] - it.lengths[n - 1]), 0, 1)
  const [a, b] = [it.way[n - 1], it.way[n]]
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }
}

function move(it, x, y, dt, speed = quick, fall = speed, eases = true) {
  const [dx, dy] = [x - it.x, y - it.y]
  const far = Math.hypot(dx, dy)
  if (far < 0.5) return true
  // It eases into its place, and never stops with a jerk.
  const go = Math.min(far, dt * (eases ? Math.min(speed, 26 + far * 5) : speed))
  it.x += (dx / far) * go
  it.y += clamp((dy / far) * go, -fall * dt, fall * dt)
  return far < 3
}

/** Somebody who carries fire is led by nobody. */
const fiery = (it, w) => {
  const h = w.hero
  if (Math.abs(h.x - it.x) > 90 || Math.abs(h.y - it.y) > 110) return false
  return w.gear.tools.stick.lit || !!w.carried?.lit
}

// When she sits still they come, whatever kind they are, and after a while one settles on her headphones.
function keepsCompany(it, w, dt) {
  const h = w.hero
  if (!(h.sit > 0.9) || Math.hypot(h.x - it.x, h.y - it.y) > sees * 0.7 || fiery(it, w)) {
    it.rested = 0
    if (it.perched) it.land.state.perch = null
    it.perched = false
    return false
  }
  it.rested += dt
  const { state } = it.land
  if (it.rested > 3 && (!state.perch || state.perch === it)) {
    state.perch = it
    it.perched = true
    move(it, h.x - h.dir * 2, h.y - 37, dt, 60)
    return true
  }
  const side = speck(it.way[0].x, it.way[0].y, 3) - 0.5
  move(it, h.x + side * 58 + (side < 0 ? -8 : 8), h.y - 34 - Math.abs(side) * 22, dt, 90)
  return true
}

function leads(it, w, dt) {
  const h = w.hero
  const near = Math.abs(h.x - it.x) < sees && Math.abs(h.y - it.y) < 130
  it.lost = near ? 0 : (it.lost ?? 0) + dt
  // Once nobody follows any more it goes out, and is at home again.
  if (it.lost > 5 && it.s > 0) {
    it.leaving = true
    if (it.shine < 0.05) {
      it.s = 0
      Object.assign(it, it.way[0])
      it.leaving = false
      it.ended = false
    }
    return
  }
  it.leaving = false
  const whole = it.lengths.at(-1)
  if (near && !fiery(it, w)) {
    // As far along as she is, and seven squares more.
    const to = Math.sign(it.way.at(-1).x - it.way[0].x) || 1
    const gap = (along(it, it.s).x - h.x) * to
    if (gap < ahead) it.s = Math.min(whole, it.s + Math.min(quick, 60 + (ahead - gap) * 5) * dt)
  }
  const place = along(it, it.s)
  move(it, place.x, place.y, dt)
  if (it.s >= whole && !it.ended) {
    it.ended = true
    w.noise('gleam-light', it.x, it.y, { volume: 0.34, pitch: 0.5 })
  }
}

// ---- the shy one

function out(it, w) {
  Object.assign(it.shy, { mood: 'out', at: w.time, trail: [], looked: 0, leaves: 0 })
  w.noise('hush', it.x, it.y)
  w.puff({ x: it.x, y: it.y, count: 6, spread: 26, life: 0.7, size: 2, colors: ['#dff2d2', '#8fc7b4'] })
}

// Whether it is in her sight when she faces it: also up and down a slope, but not through the roof of a drop.
const level = (it, h) => Math.abs(h.y - 20 - it.y) < 64 + Math.abs(h.x - it.x) * 0.9
const sideOf = (it, h) => (Math.abs(it.x - h.x) > 10 ? Math.sign(it.x - h.x) : 0)

function shies(it, w, dt) {
  const { shy } = it
  const h = w.hero
  const home = it.way[0]
  const goes = Math.abs(h.vx) > 40 ? Math.sign(h.vx) : 0
  if (shy.mood === 'in') {
    const lamp = lampOf(it)
    move(it, lamp.x, lamp.y - lamp.h + 10, dt, 120)
    return
  }
  if (shy.mood === 'out') {
    if (w.time - shy.at < 2) return
    Object.assign(it, home)
    shy.mood = 'home'
    return
  }
  if (shy.mood === 'home') {
    const near = Math.abs(h.x - it.x) < 190 && level(it, h)
    if (shy.dived) return dives(it, w, dt)
    // Whoever has only run past it does not lead it: she has to stop once and leave it on purpose.
    shy.stood = goes ? 0 : shy.stood + dt
    if (shy.stood > 0.25) shy.passed = false
    if (!near) return void move(it, home.x, home.y, dt, 50)
    const side = sideOf(it, h)
    // Walked at, it backs away as fast as she comes; left alone, it comes along.
    if (goes && goes === side && Math.abs(it.x - h.x) < 120) {
      const x = it.x + goes * Math.abs(h.vx) * dt
      it.x = clamp(x, it.room[0], it.room[1])
      if (x !== it.x && Math.abs(it.x - h.x) < 46) {
        shy.dived = { from: it.x, side: -side, u: 0 }
        shy.passed = true
      }
      shy.leaves = 0
    } else if (goes && goes === -side && !shy.passed) {
      shy.leaves += dt
      if (shy.leaves > 0.2) {
        shy.mood = 'follow'
        shy.trail = [{ x: h.x, y: h.y - 26 }]
        shy.looked = 0
      }
    } else shy.leaves = 0
    return
  }
  follows(it, w, dt)
}

// With no more room it ducks, below the boards or into the reeds, and comes up on her other side.
function dives(it, w, dt) {
  const { shy } = it
  const one = shy.dived
  one.u = Math.min(1, one.u + dt * 1.5)
  // She goes on meanwhile, so it swims to where she is then.
  it.x = one.from + (w.hero.x + one.side * 62 - one.from) * one.u
  it.y = it.way[0].y + Math.sin(one.u * Math.PI) * 54
  if (one.u === 1) shy.dived = null
}

function follows(it, w, dt) {
  const { shy } = it
  const h = w.hero
  const last = shy.trail.at(-1) ?? { x: h.x, y: h.y - 26 }
  const here = { x: h.x, y: h.y - 26 }
  if (Math.hypot(here.x - last.x, here.y - last.y) > 6) shy.trail.push(here)
  // It goes where she went, and stays three squares behind.
  const left = Math.hypot(here.x - it.x, here.y - it.y)
  while (shy.trail.length > 1) {
    const [a, b] = shy.trail
    if (Math.hypot(a.x - it.x, a.y - it.y) > 7 && Math.hypot(b.x - it.x, b.y - it.y) > 7) break
    shy.trail.shift()
  }
  const long = lengthOf(shy.trail, it)
  const down = here.y - it.y > 26
  if (long > behind || down) {
    const next = shy.trail[0] ?? here
    // Where she has dropped it sinks after her slowly, and keeps behind her back.
    const x = down && Math.abs(next.x - h.x) < 40 ? h.x - h.dir * 6 : next.x
    move(it, x, next.y, dt, Math.min(quick, 90 + long * 1.2), next.y > it.y + 20 ? 105 : quick, false)
  }
  if (left > 560) return out(it, w)
  const looks = sideOf(it, h) === h.dir && level(it, h) && !h.ride && !(it.answered > w.time)
  shy.looked = looks ? shy.looked + dt : 0
  if (shy.looked > 0.17) return out(it, w)
  const lamp = it.into && lampOf(it)
  if (lamp && Math.abs(lamp.x - it.x) < 74 && Math.abs(lamp.y - 24 - it.y) < 72) {
    shy.mood = 'in'
    lamp.kind.welcome(lamp, w)
  }
}

function lengthOf(trail, from) {
  let sum = 0
  let { x, y } = from
  for (const one of trail) {
    sum += Math.hypot(one.x - x, one.y - y)
    ;({ x, y } = one)
  }
  return sum
}

const kind = {
  layer: 6,
  start,
  hear(it,w,{name}) {
    if(name!=='whistle' || it.shine<0.35 || it.sent) return
    if(it.nature==='shy' && it.shy.mood!=='follow') return
    // The hollow ones vanish in a breath. A real light answers with
    // its reflection, even when it is following behind her.
    it.answered=w.time+2.4
    w.noise(it.nature==='liar'?'hush':'gleam-light',it.x,it.y)
  },
  step(it, w, dt) {
    const { shy } = it
    if (it.sent) move(it, it.sent.x, it.sent.y, dt, it.sent.speed ?? 110)
    else if (shy.mood === 'follow' || shy.mood === 'in' || !keepsCompany(it, w, dt))
      (it.nature === 'shy' ? shies : leads)(it, w, dt)
    const there = it.when ? w.meets(it) : it.nature === 'shy' || dusky(it.land, w)
    let goal = there && !it.leaving && shy.mood !== 'out' ? 1 : 0
    if (goal && shy.mood === 'home' && fiery(it, w)) goal = 0.3
    // In the lamp it shines through the glass, and the lamp does the rest.
    if (shy.mood === 'in' && w.kept(lampOf(it)) && w.time - (lampOf(it).lit ?? -9) > 1) goal = 0
    if(shy.looked>0) goal=Math.max(0.2,1-shy.looked*5)
    if(it.answered>w.time && it.nature==='liar')goal=0
    it.shine += clamp(goal - it.shine, -dt * 2.4, dt * 1.6)
  },
  light: (it) => (it.shine > 0.3 ? { x: it.x, y: it.y, radius: 44 * it.shine } : null),
  paint(it, b, w, t) {
    if (it.shine < 0.08) return
    const { x, y } = floats(it, w, t)
    drawn(b, x, y, it.shine, w.reduced ? 0 : t + it.way[0].x)
    if (it.answered > w.time && it.nature!=='liar') {
      for(const [dy,r] of [[-8,2],[0,6],[8,3]]) b.d('#dff2d2',x-r,y+dy,2*r+1,1)
    }
    emit(b.ctx, x, y, 40, '#dff2d2', it.shine)
  },
}

function floats(it, w, t) {
  const bob = w.reduced || it.perched ? 0 : R(2 * Math.sin(t * 1.7 + it.way[0].x))
  return { x: R(it.x), y: R(it.y) + bob }
}

/** One of them at a place: a pale core, a soft edge, and a thread of mist that hangs down from it. */
export function drawn({ d, disk }, x, y, shine, t) {
  if (shine > 0.6) disk('#8fc7b44d', x, y, 6)
  if (shine > 0.3) disk('#8fc7b4', x, y, 3)
  disk('#dff2d2', x, y, 2)
  d('#fff3bb', x - 1, y - 1, 3, 2)
  if (shine < 0.6) return
  for (let n = 0; n < 5; n++)
    d(
      n < 2 ? '#8fc7b4aa' : '#8fc7b455',
      x + R(Math.sin(t * 1.3 + n * 0.9) * (n * 0.5)),
      y + 5 + n * 3,
      1,
      2,
    )
}

// Three bright dashes, one under the other: whoever has them is really there.
function reflected(it, b, w, t) {
  if (it.shine < 0.3) return
  const { x, y } = floats(it, w, t)
  for (const [v, half] of [
    [-7, 3],
    [0, 6],
    [7, 4],
  ]) {
    const shift = w.reduced ? 0 : R(Math.sin(t * 1.1 + v) * 1.4)
    b.d('#dff2d2', x - half + shift, y + v, 2 * half + 1, 2)
    b.d('#fff3bb', x - half + 2 + shift, y + v, 2 * half - 3, 1)
  }
}

/**
 * A small light. Squares are those of the land.
 *
 * - `nature` `true`, `liar` or `shy`
 * - `path` for the first two: `[[col, row], ...]`, from its home to where it stays
 * - `home` for a shy one, `room: [from, to]` the columns between which it backs away, and `into` the name of a
 *   lamp it moves into when it gets that far
 * - `when` other hours than from dusk to dawn and in fog
 * @param {any} options
 */
export function smallLight({ nature = 'true', room, ...rest }) {
  return {
    kind,
    nature,
    w: 10,
    h: 10,
    x: 0,
    y: 0,
    twin: nature === 'liar' ? false : reflected,
    cols: room,
    ...rest,
  }
}
