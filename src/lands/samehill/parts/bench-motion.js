import { clamp } from '@hermretro/hermatic-engine/core/math'
import { east, under, west } from '../fold.js'
import { righted } from '../puzzles/as-it-was.js'
import { wide } from './bench-art.js'
import { tread } from './bench-guests.js'
import { toLevel, wayOf } from './bench-way.js'
import { placeIn } from './thrice.js'

const size = 16
/** The square under its middle. */
export const home = 140
const R = Math.round
export const paces = { follows: 60, hurries: 170, comes: 96, trots: 150, shies: 250 }
/** So far behind her it stops, so far it still feels her, and so near she must not come to it. */
const [behind, reach, close] = [3 * size + wide / 2, 44 * size, 2 * size + wide / 2]
/** Farther than this the fog hides how fast it can be when it is afraid of losing her. */
const unseen = 18 * size
const hop = 2 * size
// With reduced motion it is seen only every two squares.
const stride = 2 * size

export const xAt = (land, col) => land.left + col * size + size / 2
export const homeOf = (land, hill = land.kept.hill) => xAt(land, placeIn(hill, home))
export function put(it, x) {
  const { y, hops } = wayOf(it.land, x)
  it.gait += Math.abs(x - it.x)
  Object.assign(it, { x, y, hops })
}

export const facing = (it, h) => (it.x - h.x) * h.dir > 0
const upThere = (land, h) => h.y < land.top + under * size

/** One more bit of its way, a step at a time where nothing may move smoothly. */
function walk(it, w, dx, remaining = Infinity) {
  if (!w.reduced) return put(it, it.x + dx)
  if (dx * it.owed < 0) it.owed = 0
  it.owed += dx
  if (Math.abs(it.owed) < Math.min(stride, remaining)) return
  if (Math.abs(it.owed) > remaining) it.owed = Math.sign(dx) * remaining
  put(it, it.x + it.owed)
  it.owed = 0
  it.faded = 0
}

export const creak = (it, w, range = 200) => w.call('creak', it.x, it.y - 10, it, range)

// ---- the fourth hill

// Ink has left a second pair of feet. It can sneak up behind
// them even as she watches, but only on level ground.
function followsPrint(it, w, dt) {
  const mark = w.gear.tools.pocket.print
  if (
    !mark ||
    mark.floor.land ||
    mark.y !== it.land.top + 20 * size ||
    mark.x < homeOf(it.land) - 7 * size ||
    mark.x > homeOf(it.land) + 7 * size
  )
    return false
  // Leave the lamp and the pipe accessible, including from the
  // wrong end of the bench.
  const gap = clamp(mark.x, homeOf(it.land) - size, homeOf(it.land) + 4 * size) - it.x
  if (!it.roused && Math.abs(gap) <= 4) return false
  if (mark.dir * gap < -5 || Math.abs(gap) > reach || w.hero.ride) return false
  if (Math.abs(gap) > 4) {
    it.mode = 'comes'
    it.roused = true
    it.raised = false
    it.way = Math.sign(gap)
    it.still = 0
    const before = it.x
    walk(it, w, it.way * Math.min(Math.abs(gap), paces.comes * dt), Math.abs(gap))
    if (before !== it.x) tread(it, w, 34, 0.45)
  } else {
    halt(it)
    it.waiting = mark
  }
  return true
}

/** It jumps aside. Whoever keeps coming, or has driven it to the end of the ring, it jumps over. */
function shy(it, w, h) {
  const way = Math.sign(it.x - h.x) || -h.dir
  let x = it.x + way * hop * 1.5
  const col = (x - it.land.left) / size
  const driven = w.time - it.shied < 1.6
  it.shied = driven ? -9 : w.time
  if (driven || col < west - 14 || col > east + 14) x = h.x - way * (behind + 8)
  it.away = { from: it.x, x, u: 0, over: Math.abs(x - it.x) > 60 ? 40 : 12 }
  if (h.ground === it) {
    h.ground = null
    h.vy = -150
  }
  creak(it, w, 160)
}

function flee(it, w, dt) {
  const { away } = it
  away.u = Math.min(1, away.u + (dt * paces.shies) / Math.max(40, Math.abs(away.x - away.from)))
  put(it, away.from + (away.x - away.from) * away.u)
  it.y -= R(away.over * Math.sin(Math.PI * away.u))
  it.hops = away.u < 1 ? 0.5 : 0
  if (away.u < 1) return
  it.away = null
  w.call('thud', it.x, it.y, it, 120)
}

/** She has her back to it. How far it may go: up to her, and never out of the ring. */
function follow(it, w, h, dt, mount) {
  const { land } = it
  const gap = Math.abs(it.x - h.x)
  // She sits, or has Down held: that is what it has been waiting for.
  const asked = h.ground && (h.sit > 0 || h.downFor > 0.2) && Math.abs(h.y - it.y) < 6 * size
  const goal = asked ? 2 : behind
  // Whoever sits on a bough over it is waited for.
  if (asked && gap < 9) return it.y - h.y < 2 * size ? mount(it, w, h) : halt(it)
  if (gap <= goal || gap > reach || !upThere(land, h)) return halt(it)
  const way = Math.sign(h.x - it.x)
  const next =
    it.x + way * Math.min(gap - goal, paces[gap > unseen ? 'hurries' : asked ? 'comes' : 'follows'] * dt)
  if (!land.state.inside && next > xAt(land, east) - size - wide / 2) return halt(it)
  if (it.mode === 'stands' && it.still > 0.4) creak(it, w, 260)
  it.mode = asked ? 'comes' : 'follows'
  it.roused = true
  it.way = way
  it.still = 0
  it.raised = false
  const before = it.x
  walk(it, w, next - it.x, gap - goal)
  if (it.x !== before) tread(it, w, 34, 0.45)
}

/** It has found the dents its own feet have made. */
export function settle(it, w) {
  const { land } = it
  put(it, homeOf(land))
  halt(it)
  it.raised = false
  w.call('thud', it.x, it.y, it, 200)
  w.puff({ x: it.x, y: it.y, wide: 22, vy: -14, count: 9, gravity: 120, colors: ['#7b91a0', '#4d6078'] })
  righted(land, w, 'bench', it)
}

function halt(it) {
  if (it.mode === 'stands') return
  // Caught in the middle of a step it holds its leg up and hopes that this looks natural.
  it.owed = 0
  it.raised = it.still === 0 && !it.hops
  it.mode = 'stands'
}

/** Who has come round three times and stands about is pushed, once. */
function nudge(it, w, h, dt) {
  const waits = h.ground && !h.vx && Math.abs(Math.abs(it.x - h.x) - behind) < 6 && !facing(it, h)
  it.waits = waits ? it.waits + dt : 0
  if (it.nudged || it.waits < 2 || (it.land.state.rounds ?? 0) < 3) return
  it.nudged = true
  const way = Math.sign(h.x - it.x)
  put(it, h.x - way * (wide / 2 + 5))
  h.vx = way * 90
  creak(it, w, 160)
}

export function roam(it, w, dt, mount) {
  const h = w.hero
  it.waiting = null
  if (it.away) return flee(it, w, dt)
  if (it.land.kept.hill === 8 && Math.abs(it.x - homeOf(it.land)) <= size) return settle(it, w)
  const col = (it.x - it.land.left) / size
  // In the middle of a bank nothing with four legs stands still, and on a slope it finishes its step.
  if (it.hops > 0 && it.hops < 1 && it.mode === 'stands') return walk(it, w, it.way * 90 * dt)
  const way = it.mode === 'stands' && it.roused ? toLevel(it.land, it.x) : 0
  it.shuffles = !!way
  if (way) {
    it.way = way
    it.raised = false
    return walk(it, w, way * 90 * dt)
  }
  if (followsPrint(it, w, dt)) return
  if (col > 79 && facing(it, h) && upThere(it.land, h) && !h.ride) {
    const near = Math.abs(it.x - h.x) < close && Math.abs(h.y - it.y) < 50
    // As long as it has not set out after her it is a bench, and lets her go by.
    if (near && (h.vx || h.ground === it) && (it.roused || h.ground === it)) return shy(it, w, h)
    return halt(it)
  }
  if (h.ground === it) return shy(it, w, h)
  if (h.ride) return halt(it)
  follow(it, w, h, dt, mount)
  nudge(it, w, h, dt)
}
