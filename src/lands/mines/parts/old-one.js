import { fits } from '../../kit/body.js'
import { body, face } from '../look/old-one.js'
import { isFoot } from './voices.js'

// The Old One, who takes every noise for company. Whatever ring touches one of its ends, that end is the head;
// half a second later it sets out to lay it where the sound was, waits there for eight seconds and goes home.
// Its chin slides under whoever sits in its way, and its back is a floor that carries her. Where she stands
// and there would be no room for her above it, it stops a step before her.
const R = Math.round
export const long = 224
const [pace, heeds, waits, breathes] = [64, 0.5, 8, 5]
const [thick, tall, seated] = [32, 34, 20]
// So far beyond a sound its nose comes to lie, and so far before her feet it stops.
const [beyond, short, seat] = [40, 16, 36]

const ease = (u) => Math.sin((Math.min(1, Math.max(0, u)) * Math.PI) / 2)
const chin = (d) => 1 + (d < 34 ? 24 * ease(d / 30) : d < 50 ? 24 : 24 + 7 * ease((d - 50) / 24))
const tail = (d) => 1 + 31 * ease(d / 84) ** 1.2

const leftOf = (it) => R(it.x) - long / 2
const noseOf = (it, way = it.way) => it.x + (way * long) / 2
const groundAt = (it, x) => it.bed[Math.max(0, Math.min(it.bed.length - 1, x - it.from))]

function heightAt(it, x) {
  const u = x - leftOf(it)
  if (u < 0 || u >= long) return null
  // While it turns round, both ends are a little of each.
  const mixed = (d, share) => tail(d) + (chin(d) - tail(d)) * share
  return Math.min(thick, mixed(u, 1 - it.east), mixed(long - 1 - u, it.east))
}
const backAt = (it, x) => {
  const high = heightAt(it, x)
  return high === null ? null : groundAt(it, x) - R(high)
}

// The floor of its way, once and for all, without its sharpest edges.
function survey(it, w) {
  const { left, top } = it.land
  it.from = left + it.reaches[0] * 16
  const to = left + it.reaches[1] * 16
  const floor = []
  for (let x = it.from; x <= to; x++) {
    let y = top + 72 * 16
    while (!w.plane.filled(x, y, y + 1) && y < top + 76 * 16) y++
    floor.push(y)
  }
  it.bed = floor.map((_, i) => {
    const near = floor.slice(Math.max(0, i - 10), i + 11)
    return R(near.reduce((sum, y) => sum + y, 0) / near.length)
  })
}

const lying = (it) => it.mood === 'asleep'
const homeOf = (it, w) => it.homeX + (w.on(it.land, it.sets) && it.freed ? it.aside : 0)
const onIt = (it, h) => h.ground === it

/** Whether her feet could be on its back in this column, as she is now. */
const roomFor = (it, w, h, x, y) => fits(w, h, R(x), y, h.low ? seated : tall)

// Goes on by a step. False where she has no room, and then it waits for her to sit down or go away.
function creep(it, w, by) {
  const h = w.hero
  const from = it.x
  if (onIt(it, h)) {
    it.x = from + by
    const y = backAt(it, R(h.x + by))
    it.x = from
    if (y !== null && !roomFor(it, w, h, h.x + by, y)) return false
  } else if (h.ground && !h.ride) {
    const ahead = (h.x - noseOf(it)) * it.way
    const near = Math.abs(h.y - groundAt(it, R(h.x))) < 12
    if (near && ahead > -2 && ahead < short) {
      if (!roomFor(it, w, h, h.x, groundAt(it, R(h.x)) - thick)) return false
    }
  }
  // The chin slides on until she sits well on its head, and only then she goes with it.
  const slides = onIt(it, h) && by * it.way > 0 && (noseOf(it) - h.x) * it.way < seat
  const stood = h.x
  w.glide(it, it.x + by, it.y)
  if (slides) Object.assign(h, { x: stood, y: backAt(it, R(stood)) ?? h.y })
  // The chin is under her: from now on she is on it.
  if (!onIt(it, h) && h.ground && !h.ride && !(h.dropping > 0)) {
    const y = backAt(it, R(h.x))
    if (y !== null && h.y - y > 0 && h.y - y <= 4 && roomFor(it, w, h, h.x, y))
      Object.assign(h, { y, ground: it })
  }
  return true
}

const kind = {
  always: true,
  layer: 0,
  floorAt: { kind: 'moss' },
  floor: (it, x) => backAt(it, x),
  start(it, w) {
    survey(it, w)
    it.freed = w.kept(it)
    if (it.freed) w.set(it.land, it.sets, true, true)
    it.x = homeOf(it, w)
    Object.assign(it, { mood: 'asleep', since: 0, way: 1, east: 1, open: 0, walked: 0, goal: it.x })
    it.breath = 2
    for (const one of it.ears ?? []) w.remove(one)
    it.ears = [-1, 1].map((side) =>
      w.add(it.land, {
        kind: ear,
        of: it,
        side,
        x: noseOf(it, side),
        y: it.y,
        w: 16,
        h: 20,
        keen: 30,
        free: true,
      }),
    )
    it.heard = null
  },
  step(it, w, dt) {
    it.since += dt
    leave(it, w)
    const turned = it.way > 0 ? 1 : 0
    it.east += Math.max(-dt / heeds, Math.min(dt / heeds, turned - it.east))
    const wide = it.mood === 'heeds' || it.mood === 'waits' ? 1 : 0
    it.open += Math.max(-dt * 2, Math.min(dt * 3, wide - it.open))
    if (it.mood === 'asleep') breathe(it, w, dt)
    else if (it.mood === 'heeds') it.since > heeds && begin(it, 'goes')
    else if (it.mood === 'waits') it.since > waits && setOut(it, homeOf(it, w), 'home')
    else walk(it, w, dt)
    for (const one of it.ears) {
      one.x = noseOf(it, one.side) - one.side * 10
      one.y = groundAt(it, R(one.x))
    }
  },
  light: (it) => ({ x: noseOf(it) - it.way * 44, y: it.y - 24, radius: 44 + 26 * it.open }),
  paint(it, b, w) {
    const ground = (x) => groundAt(it, x)
    const top = (x) => backAt(it, Math.max(leftOf(it), Math.min(leftOf(it) + long - 1, x)))
    body(b, leftOf(it), long, top, ground, w.reduced ? 0 : it.walked)
    const share = it.way > 0 ? it.east : 1 - it.east
    if (share < 0.6) return
    const breath = lying(it) && !w.reduced ? R(1.5 * Math.sin((w.time * Math.PI * 2) / breathes)) : 0
    face(b, R(noseOf(it)) - (it.way > 0 ? 1 : 0), it.way, top, ground, it.open, breath)
  },
}

const begin = (it, mood) => {
  it.mood = mood
  it.since = 0
}

function setOut(it, x, mood) {
  const [from, to] = [it.from + long / 2 + 2, it.from + it.bed.length - long / 2 - 3]
  it.goal = Math.max(from, Math.min(to, x))
  if (Math.abs(it.goal - it.x) > 1) it.way = Math.sign(it.goal - it.x)
  begin(it, mood)
}

function walk(it, w, dt) {
  const left = it.goal - it.x
  if (Math.abs(left) < 1) {
    if (it.mood === 'home' && Math.abs(it.x - homeOf(it, w)) < 2) begin(it, 'asleep')
    else begin(it, 'waits')
    return
  }
  const by = Math.sign(left) * Math.min(Math.abs(left), pace * dt)
  if (!creep(it, w, by)) return
  it.walked += Math.abs(by)
  if (Math.floor(it.walked / 40) !== Math.floor((it.walked - Math.abs(by)) / 40))
    w.noise('slither', it.x, it.y - 10)
}

// Asleep it breathes, and every breath is a ring, so that in the dark one sees that somebody is there.
function breathe(it, w, dt) {
  it.breath += dt
  if (it.breath < breathes) return
  it.breath = 0
  w.call('breath', noseOf(it) - it.way * 20, it.y - 12, it, 96)
}

// It hears with both ends. Nobody has ever seen how the one that hears something becomes its head.
const ear = {
  always: true,
  hear(one, w, call) {
    const it = one.of
    if (call.by === it || call.from === it || call === it.heard) return
    const h = w.hero
    // Whoever walks on its back walks on moss.
    if (call.by === h && isFoot(call) && onIt(it, h)) return
    it.heard = call
    const way = Math.sign(call.x - it.x) || it.way
    // Of what is on its back already it only takes note.
    if (Math.abs(call.x - it.x) < 40) return void (it.open = Math.max(it.open, 0.6))
    setOut(it, call.x + way * (beyond - long / 2), 'heeds')
  },
}

// ---- The bed, and the way down under it.

const hatchFree = (it) => {
  const [a, z] = it.hatch.map((col) => it.land.left + col * 16)
  return leftOf(it) > z || leftOf(it) + long < a
}

/** The bucket has been on its way with her in it, or she calls it from below: then it moves over for good. */
function leave(it, w) {
  const skip = (it.skip ??= it.land.things.find((one) => one.name === it.over))
  const h = w.hero
  const below = h.y > it.y + 160
  if (!it.freed && ((skip?.trip && skip.s > 60) || (below && skip && skip.bound !== null))) {
    it.freed = true
    w.keep(it)
    w.set(it.land, it.sets, true, true)
    setOut(it, homeOf(it, w), 'home')
  }
  if (it.freed) return
  const free = below || !!h.old || hatchFree(it)
  if (free !== w.on(it.land, it.sets)) w.set(it.land, it.sets, free)
}

/**
 * It belongs in the middle of its bed. `reaches` are the first and the last column of its way, `hatch` those of
 * the lid it lies on, `over` the id of what is under it. `sets` is on while the lid is free. Once she has gone
 * down there it sleeps `aside` pixels farther on, and the lid stays free.
 * @param {{ reaches: number[], hatch: number[], over: string, sets: string, aside: number, [more: string]: any }} options
 */
export const oldOne = (options) => ({ kind, w: long + 8, h: thick, ...options })
