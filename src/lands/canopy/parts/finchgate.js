import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { wings } from '../../kit/parts/creatures/wings.js'

// The entrance of the finches at the inn: a saucer to step on, a pair of scales that looks closely, and a door as
// high as a finch. Whoever weighs one finch is one, and is let in by a flap in the floor if the door is too small.
const R = Math.round
// What a finch weighs, with a little breakfast, and where the scale ends.
const most = 0.3
const full = 1
// So long somebody has to stand still on it, and so long the flap stays down.
const looking = 0.45
const held = 6
const dial = { u: 18, v: -27 }
const door = { u: 33 }

// The regular guest: seconds from beyond the picture to the inside, and between two of them.
const guest = { in: 1.7, weighed: 3.1, inside: 4.1 }
const pause = 13
const from = [-190, -58]

/** Where the guest is `t` seconds after it was first seen, from the middle of the saucer, and what it does. */
function guestAt(t) {
  if (t < guest.in) {
    const u = 1 - t / guest.in
    return [from[0] * u, -5 + from[1] * u * (2 - u) + 5 * Math.sin(u * 17) * u, 'fly']
  }
  if (t < guest.weighed) return [0, -4, t > guest.in + 0.5 && t < guest.in + 0.8 ? 'peck' : 'sit']
  // Three hops to the door.
  const u = (t - guest.weighed) / (guest.inside - guest.weighed)
  return [door.u * u, -4 * (1 - u) - 6 * Math.abs(Math.sin(u * 3 * Math.PI)), 'sit']
}

function visit(it, w, dt) {
  const far = !w.hero || Math.hypot(w.hero.x - it.x, w.hero.y - it.y) > 74
  if (!it.guest) {
    it.wait -= dt
    if (it.wait > 0 || !far || it.lying) return
    it.guest = 0.001
    it.scared = false
    return w.noise('wings', it.x + from[0], it.y + from[1])
  }
  if (it.scared) {
    it.guest += dt
    if (it.guest > 1.6) Object.assign(it, { guest: 0, wait: pause })
    return
  }
  const before = it.guest
  it.guest += dt
  if (before < guest.weighed && !far) {
    // Not with somebody looking over its shoulder.
    const [u, v] = guestAt(before)
    Object.assign(it, { scared: true, guest: 0.001, fled: [u, v] })
    return w.noise('bird', it.x + u, it.y + v)
  }
  if (before < guest.in && it.guest >= guest.in) w.noise('bird', it.x, it.y - 8)
  if (it.guest >= guest.inside) Object.assign(it, { guest: 0, wait: pause })
}

function judge(it, w, dt) {
  const lies = w.load(it)
  if (lies !== it.lying) {
    it.lying = lies
    it.since = 0
    it.said = false
  }
  it.since += dt
  if (it.said || it.since < looking || !lies) return
  it.said = true
  const known = w.kept(it)
  if (lies > most && !known) {
    // Tut.
    it.locked = 1.6
    it.shaken = 0.5
    w.noise('unplug', it.x + door.u, it.y - 8)
    w.noise('locked', it.x + door.u, it.y - 8)
    return
  }
  w.noise('handbell', it.x + door.u, it.y - 12)
  it.flap = held
  done(w, it, { x: it.x + door.u, y: it.y - 8 })
}

const kind = {
  layer: -1,
  // Ask the regular guest to show what this door weighs. Step back
  // to watch it or it will shy away from the scale.
  hear(it,w,{name}) {
    if (name==='whistle' && !it.guest) it.wait=0
  },
  start(it) {
    Object.assign(it, {
      guest: 0,
      wait: 3,
      scared: false,
      fled: null,
      lying: 0,
      since: 0,
      said: false,
      locked: 0,
      shaken: 0,
      flap: 0,
      hand: 0,
      speed: 0,
      ajar: 0,
      clock: 0,
    })
    it.wings = wings.finch
  },
  box: (it) => ({ left: it.x - 8, right: it.x + 8, top: it.y - 2, bottom: it.y + 2 }),
  step(it, w, dt) {
    it.clock = w.time
    judge(it, w, dt)
    visit(it, w, dt)
    it.locked = Math.max(0, it.locked - dt)
    it.shaken = Math.max(0, it.shaken - dt)
    if (it.lying && it.flap) it.flap = held
    it.flap = Math.max(0, it.flap - dt)
    w.set(it.land, it.dial, it.flap > 0)
    const sits = it.guest > guest.in && it.guest < guest.weighed && !it.scared
    // The needle overshoots, and shivers at the end of the scale.
    const goal = Math.min(1.08, (sits ? 0.25 : it.lying) / full)
    it.speed += ((goal - it.hand) * 130 - it.speed * 9) * dt
    it.hand += it.speed * dt
    if (it.hand > 1.12) it.speed = -Math.abs(it.speed) * 0.4
    it.hand = Math.min(1.12, it.hand)
    const wide = !it.scared && it.guest > guest.weighed - 0.5 ? 1 : 0
    it.ajar += Math.max(-dt * 5, Math.min(dt * 5, wide - it.ajar))
  },
  light: (it) =>
    it.locked ? null : { x: it.x + door.u, y: it.y - 8, radius: 20 + 14 * it.ajar, hot: false },
  paint(it, b, w) {
    saucer(it, b)
    scales(it, b, w)
    small(it, b)
    if (!it.guest) return
    const [u, v, what] = it.scared ? fleeing(it) : guestAt(it.guest)
    it.wings.draw(it, b, w, 0, R(it.x + u), R(it.y + v), it.scared ? -1 : 1, what)
  },
}
const fleeing = ({ guest: t, fled: [u, v] }) => [u - 150 * t - 40 * t * t, v - 90 * t, 'fly']

function saucer(it, b) {
  const y = it.y - (it.lying ? 1 : 2)
  b.d(ink, it.x - 9, y, 18, 3)
  b.d('#c57351', it.x - 8, y, 16, 2)
  b.d('#ffcc87', it.x - 8, y, 16, 1)
  b.d('#fff3bb', it.x - 5, y, 4, 1)
  b.d(ink, it.x - 4, it.y + 1, 8, 1)
}

// A brass face on a post. A finch is drawn where a finch would be; at the other end there is a boot.
function scales({ x, y, hand, shaken, lying }, b, w) {
  const [cx, cy] = [x + dial.u, y + dial.v]
  b.d(ink, cx - 2, cy, 5, -dial.v)
  b.d('#9b4c40', cx - 1, cy, 3, -dial.v - 1)
  b.d('#e59a6a', cx - 1, cy, 1, -dial.v - 1)
  b.d(ink, cx - 5, y - 3, 11, 3)
  b.d('#c57351', cx - 4, y - 2, 9, 1)
  b.disk(ink, cx, cy, 16)
  b.disk('#c57351', cx, cy, 15)
  b.disk('#ffcc87', cx - 1, cy - 1, 14)
  b.disk('#fff3bb', cx, cy, 12)
  // The finch, and green behind it.
  const at = (part, far) => {
    const a = -2.1 + part * 4.2
    return [R(cx + far * Math.sin(a)), R(cy - far * Math.cos(a))]
  }
  const [fx, fy] = at(0.25, 8)
  b.disk('#b9c46a', fx, fy, 4)
  b.d(ink, fx - 2, fy - 2, 4, 4)
  b.d('#5fb7c6', fx - 1, fy - 2, 2, 2)
  b.d('#e17c50', fx - 1, fy, 3, 1)
  b.d('#efa855', fx + 2, fy - 1, 1, 1)
  const [bx, by] = at(1, 8)
  b.d('#5b3044', bx - 2, by - 3, 3, 5)
  b.d('#5b3044', bx - 2, by + 1, 5, 2)
  for (const part of [0.45, 0.6, 0.75]) b.d('#c57351', ...at(part, 10), 1, 1)
  const quiver = shaken && !w.reduced ? 0.02 * Math.sin(w.time * 40) : 0
  const [px, py] = at(hand + quiver, 9)
  b.line(ink, cx, cy, px, py, 2)
  b.d(ink, cx - 2, cy - 2, 5, 5)
  b.d('#e0483f', cx - 1, cy - 1, 3, 3)
  // A rag at the post shows that it draws here.
  const lift = w.reduced ? 1 : Math.sin(w.time * 6)
  for (let n = 0; n < 11; n++)
    b.d(n % 4 < 2 ? '#e0483f' : '#a4343c', cx - 3 - n, y - 12 + R(n * 0.12 + lift * n * 0.12), 1, 3)
  if (!lying) return
  b.d('#fff3bb', cx - 12, cy - 5, 2, 3)
}

// In the wall, with a lintel, a step and a lamp behind it.
function small({ x, y, locked, ajar }, b) {
  const l = x + door.u - 7
  b.d(ink, l - 2, y - 19, 18, 19)
  b.d(ink, l, y - 21, 14, 2)
  b.d('#9f514b', l - 1, y - 18, 16, 18)
  b.d('#d48a59', l, y - 20, 14, 2)
  b.d('#d48a59', l - 1, y - 18, 1, 18)
  b.d(ink, l + 1, y - 16, 12, 16)
  b.d(ink, l + 3, y - 18, 8, 2)
  const light = locked ? '#3a2438' : '#ffbe74'
  b.d(light, l + 2, y - 15, 10, 14)
  b.d(light, l + 4, y - 17, 6, 2)
  // Its leaf swings away from the saucer: narrower the wider it stands.
  const leaf = R(10 * (1 - 0.8 * ajar))
  const edge = l + 12 - leaf
  b.d('#2f7f97', edge, y - 15, leaf, 14)
  if (leaf > 5) {
    b.d('#2f7f97', edge + 2, y - 17, leaf - 4, 2)
    b.d('#5fb7c6', edge, y - 15, 1, 14)
    b.d(ink, edge + 3, y - 14, 4, 4)
    b.d(locked ? '#928a9c' : '#fff3bb', edge + 4, y - 13, 2, 2)
    b.d('#ffcc87', edge + 1, y - 7, 1, 2)
    if (locked) b.d('#ffcc87', edge - 1, y - 9, 5, 2)
  }
  b.d('#ffcc87', l - 1, y - 1, 16, 1)
  if (!locked) emit(b.ctx, l + 7, y - 9, 18 + 14 * ajar, undefined, 0.5 + 0.4 * ajar)
}

/** Its square is the one of the saucer; the scales and the door stand to the right of it. `dial` is the signal that opens the flap. */
export const finchGate = ({ dial: signal, ...more }) => ({
  kind,
  dial: signal,
  w: 16,
  h: 40,
  reach: 0,
  ...more,
})
