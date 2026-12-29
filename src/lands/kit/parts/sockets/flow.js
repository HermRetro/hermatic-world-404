import { emit } from '../../../../lighting/lights.js'
import { mouthX, mouthY, lengthOf, pace } from '../../gear/plugs.js'
import { pipe } from './pipe.js'

// Current from a battery reaches this many sockets on. It counts its steps, so
// a ring of pipes cannot keep itself alive.
const farthest = 12

export function settle(it, w) {
  for (const id of [it.to ?? []].flat()) {
    const other = named(it, id)
    it.mates.push(other)
    other.mates.push(it)
  }
  if (it.on) it.host = named(it, it.on)
  it.settled = true
  follow(it, w)
}

function named(it, id) {
  const other = it.land.things.find((one) => one.name === id)
  if (!other) throw Error(it.id + ' is joined to ' + id + ', which is not in this land')
  return other
}

// Bolted to a lift, a crate or a carriage, a socket goes wherever that goes.
export function follow(it, w) {
  if (!it.host) return
  if (it.host.gone) return w.remove(it)
  it.x = it.host.x + (it.dx ?? 0)
  it.y = it.host.y + (it.dy ?? 0)
}

const suits = (it, what, name) =>
  it.takes === true || it.takes === what || (name !== undefined && it.takes === name)

function charge(it, w) {
  const live = it.gives && w.meets(it) && !(it.dozing > 0.5)
  let steps = live && it.gives === 'power' ? 0 : Infinity
  for (const other of it.mates) steps = Math.min(steps, other.hops + 1)
  const far = w.gear.tools.cable.far(it)
  if (far) steps = Math.min(steps, far.hops + 1)
  it.hops = steps > farthest ? Infinity : steps
  it.live = live
  it.charge = it.hops < Infinity ? 'power' : live ? it.gives : null
}

/** Sends one sound or one knock of water on its way from a socket. */
export function send(it, w, message, from = null) {
  if (message.steps > farthest) return
  const next = { ...message, steps: message.steps + 1 }
  if (from && suits(it, message.what, message.name)) {
    it.fedUntil = w.time + (it.holds ?? (message.what === 'water' ? 1.9 : 0.8))
    it.heard = message
    it.look.voice?.(it, w, message)
  }
  for (const other of it.mates) if (other !== from) send(other, w, next, it)
  const far = w.gear.tools.cable.far(it)
  if (far && far !== from) it.sent.push({ ...next, at: w.time, far })
}

function deliver(it, w) {
  while (it.sent.length) {
    const message = it.sent[0]
    if ((w.time - message.at) * pace < lengthOf(it, message.far)) return
    it.sent.shift()
    if (w.gear.tools.cable.far(it) === message.far) send(message.far, w, message, it)
  }
}

export const jack = {
  touchedBy: { cable: true },
  reach: 15,
  layer: -1,
  start(it) {
    it.mates = []
    it.sent = []
    it.settled = false
    it.host = it.charge = it.heard = null
    it.hops = Infinity
    it.live = it.fed = false
    it.fedUntil = it.beat = it.warm = it.turn = it.dozing = 0
  },
  step(it, w, dt) {
    if (!it.settled) settle(it, w)
    follow(it, w)
    w.gear.tools.cable.strain(it)
    charge(it, w)
    if (it.gives === 'water' && it.live && w.time >= it.beat) {
      it.beat = w.time + 1.4
      send(it, w, { what: 'water', name: 'knock', steps: 0 })
    }
    deliver(it, w)
    const fed = w.time < it.fedUntil || (it.hops > 0 && it.hops < Infinity && suits(it, 'power'))
    if (it.takes && fed !== it.fed) {
      it.fed = fed
      if (fed) w.noise('hum', mouthX(it), mouthY(it))
      if (it.sets) w.set(it.land, it.sets, fed, it.keeps)
    }
    // Lamps and wheels need a moment to come up and to die down.
    it.warm += ((it.fed || it.charge === 'power' ? 1 : 0) - it.warm) * Math.min(1, dt * 7)
    it.look.step?.(it, w, dt)
  },
  // No current comes through it any more, and she does not hang from it.
  leave(it, w) {
    w.gear.tools.cable.strain(it)
    it.sent.length = 0
    it.hops = Infinity
    it.live = false
    it.charge = null
    if (it.sets && it.fed && !it.keeps) w.set(it.land, it.sets, false)
    it.fed &&= !!it.keeps
  },
  hear(it, w, sound) {
    if (sound.by?.kind === jack || sound.by?.kind === overhead) return
    it.look.hear?.(it, w, sound)
    if (it.gives === 'sound' && it.live)
      send(it, w, { what: 'sound', name: sound.name, call: sound, steps: 0 })
  },
  prompt: (it, w) => w.gear.tools.cable.offer(it, w.hero) ?? it.look.word ?? null,
  use(it, w, h) {
    const { cable } = w.gear.tools
    if (cable.offer(it, h)) return cable.plug(it, h)
    return it.look.tap(it, w)
  },
  light: (it) => (it.warm > 0.3 ? { x: mouthX(it), y: mouthY(it), radius: 34 * it.warm } : null),
  paint(it, b, w, t) {
    for (const id of [it.to ?? []].flat()) {
      const other = it.mates.find((one) => one.name === id)
      if (other) pipe(b, it, other, w)
    }
    it.look.paint(it, b, w, t)
    if (it.warm > 0.1) emit(b.ctx, mouthX(it), mouthY(it), 26, undefined, 0.8 * it.warm)
  },
}
/** @type {typeof jack & { sign?: any }} */
export const overhead = { ...jack, sign: { x: 0, y: 62 } }
