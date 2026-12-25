import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink, peach, cream } from '../../../art/brush.js'
import { fits, footingAt, shiftX, shiftY, sense } from '../body.js'
import { hands as handsOf } from '../../stance.js'
import { prompts } from '../../words.js'

// The kind of cable two handhelds were joined with. She wears it as a belt.
// One end in a socket and the other at her hip, it is a leash; overhead it is a
// swing; with both ends in sockets it is a wire, and stays when she walks away.
//
// For whoever builds a place: two sockets can be joined over nine squares. Off a
// ledge with a post on it she lets herself down until her feet are ten squares
// below its foot, and Up brings her back over the edge. How far a swing carries
// stands with `ring` in parts/sockets/ring.js.

/** How long the cable is, and how short she can pull it up. */
export const longest = 144
export const shortest = 24
// Where it is tied on, and where her hands are when she hangs.
const hip = 14
export const hands = 42
// The last stretch of the leash, over which it slows her down.
const give = 26
// Further than this and a plug slips out instead of anything being dragged along.
const slack = 34
const pull = 1100
const pump = 330
const reeling = 110
const fastest = 640
// What the air takes off a swing: little while she drives it, more once she only hangs, and the
// last small swings die at once.
const dragOn = (driven, speed) => (driven ? 0.1 : 0.7 + 30 / (12 + Math.abs(speed)))
const patience = 0.35

/** Where a plug goes into a socket. `it.mouth` is measured from the foot of the thing. */
export const mouthX = (it) => it.x + it.mouth[0]
export const mouthY = (it) => it.y + it.mouth[1]
export const span = (a, b) => Math.hypot(mouthX(a) - mouthX(b), mouthY(a) - mouthY(b))
// A cable between two places hangs a little longer than the way between them.
const sagging = (far) => Math.min(Math.max(longest, far), far * 1.15 + 9)
/** How much cable hangs between two joined sockets. */
export const lengthOf = (a, b) => sagging(span(a, b))

// What each kind of current looks like on its way through.
export const currents = {
  power: ['#fff3bb', '#ffcc87'],
  sound: ['#e6fffb', '#7fe0d4'],
  water: ['#d8f4ff', '#5fb7e6'],
}

/**
 * What sockets ask of it:
 * `far(it)` the socket at the other end of the wire, or null
 * `holds(it)` whether a plug sits in this one
 * `offer(it, h)` the word for E there, `plug(it, h)` what E does
 * `strain(it)` lets go when something moved too far away
 * `hanging` the ring she swings from, `tight(h)` whether her leash is at its end
 * @param {any} w
 */
export function cable(w) {
  // Two sockets make a wire, one alone holds her.
  let one = null
  let two = null
  let left = []
  let known = null
  let tapped = -1
  let moved = 0
  const line = strand(w)
  // Where the loose end was when it came home, for the eye only.
  let home = null

  const name = (a, b) => 'cable:' + a.id + '|' + b.id
  const named = (id) => {
    const land = w.lands.get(id.slice(0, id.indexOf('/')))
    return land?.things.find((it) => it.id === id)
  }

  // A wire left between two sockets is part of the save. It is read again
  // whenever another game is loaded, once the land it hangs in is there.
  function mind() {
    if (w.found !== known) {
      known = w.found
      one = two = home = null
      left = []
      for (const entry of known) if (entry.startsWith('cable:')) left = entry.slice(6).split('|')
    }
    if (!left.length) return
    const [a, b] = left.map(named)
    if (!a || !b) return
    left = []
    one = a
    two = b
  }

  const wound = () => !one && !left.length
  const leashed = () => one && !two

  // From the loose end she holds it at her hip, or above her head once it carries her.
  const above = (h, it) => (h.y - sense(h) * hands - mouthY(it)) * sense(h)
  const gripX = (h) => h.x
  const gripY = (h, it) => h.y - sense(h) * (above(h, it) > 0 && !h.ground ? hands : hip)
  const away = (h, it) => Math.hypot(gripX(h) - mouthX(it), gripY(h, it) - mouthY(it))

  function clear(h, it) {
    const x0 = Math.round(h.x)
    const y0 = Math.round(h.y - sense(h) * 26)
    const x1 = mouthX(it)
    const y1 = mouthY(it)
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5)
    for (let i = 1; i < n - 1; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n)
      const y = Math.round(y0 + ((y1 - y0) * i) / n)
      if (w.plane.filled(x, y, y + 1)) return false
      for (const b of w.boxes)
        if (!b.ledge && b.thing !== it.host && b.thing !== it && x >= b.left && x < b.right)
          if (y >= b.top && y < b.bottom) return false
    }
    return true
  }

  function offer(it, h) {
    mind()
    if (!w.gear.has('cable') || !h) return null
    if (it === one || it === two) return prompts.unplug
    if (left.length || two) return null
    if (one) return it.kind.ring || span(one, it) > longest ? null : prompts.join
    // Whatever hangs overhead is reached by throwing the plug up to it.
    if (it.hang && (above(h, it) < 10 || !within(h, it) || !clear(h, it))) return null
    return it.kind.ring ? prompts.swing : prompts.plugIn
  }
  const within = (h, it) =>
    Math.hypot(h.x - mouthX(it), h.y - sense(h) * hands - mouthY(it)) < longest - 2

  function plug(it, h) {
    mind()
    if (it === one || it === two) return pullOut(it, h)
    if (!one) line.throw(it, h)
    w.puff({ x: mouthX(it), y: mouthY(it), count: 4, spread: 30, life: 0.3, colors: [cream, peach] })
    if (one) {
      two = it
      w.found.add(name(one, two))
      return 'plug'
    }
    one = it
    if (it.kind.ring || (!h.ground && above(h, it) > 10)) swing(h, h.ground ? 12 : 0)
    return 'plug'
  }

  function pullOut(it, h) {
    if (two) {
      w.found.delete(name(one, two))
      one = it === one ? two : one
      two = null
      // Too far from the other end to hold it: then it comes home altogether.
      if (away(h, one) > longest + slack) whistle(h)
      return 'unplug'
    }
    whistle(h)
    return 'unplug'
  }

  /** Both ends come home, wherever they are. */
  function whistle(h) {
    if (one) home = { at: w.ticks, x: mouthX(one), y: mouthY(one) }
    for (const entry of w.found) if (entry.startsWith('cable:')) w.found.delete(entry)
    if (h.hold?.kind === 'cable') h.hold = null
    one = two = null
    left = []
  }

  // What is pulled too far apart slips out and comes home.
  function strain(it) {
    mind()
    const h = w.hero
    if (it !== one || !h) return
    // A wire stays with its sockets and comes back with them. What holds her does not.
    const torn = one.gone || two?.gone || (!two && !w.sideOf(one))
    if (!torn && (two ? span(one, two) < longest + 10 : away(h, one) < longest + slack)) return
    w.noise('unplug', mouthX(it), mouthY(it))
    w.puff({ x: mouthX(it), y: mouthY(it), count: 6, spread: 40, life: 0.35 })
    whistle(h)
  }

  function swing(h, lift = 0) {
    const s = sense(h)
    const long = Math.hypot(h.x - mouthX(one), h.y - s * hands - mouthY(one))
    h.hold = {
      kind: 'cable',
      stance: 'hang',
      step,
      long: clamp(long, shortest, longest),
      lift,
      x: mouthX(one),
      y: mouthY(one),
      side: 0,
    }
    h.ground = null
    h.swimming = h.low = h.aloft = h.flung = false
    h.buffer = h.coyote = h.sit = 0
    h.dropping = 0.05
  }

  // A pendulum with her weight at the end. The cable only ever pulls: thrown up
  // past the ring she is free for a moment, until it draws tight again.
  function step(h, input, dt) {
    const { hold } = h
    const s = sense(h)
    if (!one || two) return (h.hold = null)
    if (input.jump) return letGo(h, input)
    // A socket on a lift or a carriage takes her along.
    const x0 = mouthX(one)
    const y0 = mouthY(one)
    const rideX = (x0 - hold.x) / dt
    const rideY = (y0 - hold.y) / dt
    hold.x = x0
    hold.y = y0

    const direction = Number(!!input.right) - Number(!!input.left)
    if (direction) h.dir = direction
    let handsX = h.x
    let handsY = h.y - s * hands
    const far = Math.max(1, Math.hypot(handsX - x0, handsY - y0))
    const steep = ((handsY - y0) * s) / far
    if (direction && steep > 0) {
      // Leaning with the swing drives it; leaning against it hardly slows her.
      const help = h.vx * direction >= -4 ? 1 : 0.3
      h.vx += direction * pump * help * steep * steep * dt
    }
    h.vy += s * pull * dt
    w.forces(h, input, dt)

    const way = Number(!!(input.down || input.drop)) - Number(!!(input.up || input.upTap))
    if (way < 0 && overEdge(h, direction || Math.sign(x0 - h.x))) return
    const before = hold.long
    let reel = way * reeling * dt
    if (hold.lift > 0) {
      reel = -reeling * dt
      hold.lift += reel
    }
    hold.long = clamp(before + reel, Math.min(shortest, before), longest)

    handsX += h.vx * dt
    handsY += h.vy * dt
    const dx = handsX - x0
    const dy = handsY - y0
    const reach = Math.hypot(dx, dy) || 1
    let aimX = handsX
    let aimY = handsY
    const tight = reach >= hold.long
    if (tight) {
      const ux = dx / reach
      const uy = dy / reach
      aimX = x0 + ux * hold.long
      aimY = y0 + uy * hold.long
      // Pulled shorter in full swing she goes faster, the way skaters do.
      let round = ((h.vx - rideX) * uy - (h.vy - rideY) * ux) * (before / hold.long)
      round = clamp(round * (1 - dragOn(direction, round) * dt), -fastest, fastest)
      const along = (hold.long - before) / dt
      h.vx = rideX + round * uy + along * ux
      h.vy = rideY - round * ux + along * uy
    }
    settle(h, aimX, aimY + s * hands, x0, y0, tight)
    if (!h.hold) return
    // One creak at the end of every swing.
    const side = Math.sign(h.vx)
    if (side && side !== hold.side && Math.abs(h.x - x0) > 18) w.noise('creak', x0, y0, { quiet: true })
    if (side) hold.side = side
  }

  // Up at the brink of a wall she pulls herself over it: first up, then onto it.
  function overEdge(h, way) {
    const s = sense(h)
    const x = Math.round(h.x)
    const y = Math.round(h.y)
    if (!way || h.vx * way < -30 || fits(w, h, x + way * 2, y)) return false
    for (let rise = 6; rise <= hands + 6; rise++)
      for (let u = 14; u >= 8; u -= 3) {
        const spot = { x: x + way * u, y: y - s * rise }
        if (!fits(w, h, spot.x, spot.y) || !footingAt(w, h, spot.x, spot.y)) continue
        if (!fits(w, h, x, spot.y)) return false
        h.hold = {
          kind: 'cable',
          stance: 'climb',
          step: climbOver,
          long: 0,
          from: { x, y },
          spot,
          u: 0,
        }
        h.dir = way
        h.vx = h.vy = 0
        return true
      }
    return false
  }

  function climbOver(h, input, dt) {
    const { from, spot } = h.hold
    const u = (h.hold.u += dt * 3.2)
    h.y = from.y + (spot.y - from.y) * Math.min(1, u / 0.6)
    h.x = from.x + (spot.x - from.x) * clamp((u - 0.6) / 0.4, 0, 1)
    if (u < 1) return
    h.hold = null
    h.ground = footingAt(w, h, spot.x, spot.y)
  }

  function settle(h, x, y, x0, y0, tight) {
    const { hold } = h
    const s = sense(h)
    if (!shiftX(w, h, x - h.x)) {
      // Against a wall she bumps, and hangs down along it.
      const hard = Math.abs(h.vx)
      if (hard > 90) {
        w.noise('bump', h.x, h.y - s * 20)
        w.puff({ x: h.x + Math.sign(h.vx) * 8, y: h.y - s * 18, count: 5, spread: 26, life: 0.4 })
      }
      h.vx = hard > 50 ? -h.vx * 0.35 : 0
      h.vy *= 0.6
      if (tight) {
        const lean = h.x - x0
        const low = y0 + s * (Math.sqrt(Math.max(0, hold.long ** 2 - lean ** 2)) + hands)
        if ((h.y - low) * s > -3) {
          y = low
          h.vy = 0
        }
      }
    }
    const falling = (y - h.y) * s > 0
    const speed = h.vy
    const support = shiftY(w, h, y - h.y)
    if (support && falling && !(hold.lift > 0)) {
      h.hold = null
      h.ground = support
      h.y = Math.round(h.y)
      h.vy = 0
      return
    }
    // Her head meets a roof: no shorter than this.
    if (!falling && Math.abs(h.y - y) > 1) {
      h.vy = 0
      h.vx *= Math.abs(speed) > 60 ? 0.5 : 0.98
      hold.long = clamp(
        Math.max(hold.long, Math.hypot(h.x - x0, h.y - s * hands - y0)),
        shortest,
        longest,
      )
    }
  }

  function letGo(h, input) {
    const s = sense(h)
    whistle(h)
    if (!(input.down || input.drop)) h.vy -= s * 120
    h.flung = h.aloft = true
    h.grip = 0.22
    w.event ??= 'unplug'
  }

  // The leash: nothing at first, then a soft pull, then no further.
  function forces(h) {
    mind()
    if (!leashed() || h.hold || h.ride) return
    const far = away(h, one)
    if (far < longest - give || (!h.ground && above(h, one) > 0)) return
    const ux = (gripX(h) - mouthX(one)) / far
    const uy = (gripY(h, one) - mouthY(one)) / far
    const room = Math.max(0, longest - far) / give
    const over = Math.max(0, far - longest)
    const most = 200 * room - over * 9
    if (h.ground) {
      if (Math.abs(ux) > 0.1) h.vx = Math.min(h.vx * Math.sign(ux), most) * Math.sign(ux)
      return
    }
    const out = h.vx * ux + h.vy * uy
    if (out <= most) return
    h.vx -= (out - most) * ux
    h.vy -= (out - most) * uy
  }

  function after(h, input) {
    if (one) strain(one)
    else mind()
    if (leashed() && !h.hold) {
      const s = sense(h)
      const high = above(h, one)
      if (h.ground) {
        const reachable = high > 12 && within(h, one) && high > Math.abs(h.x - mouthX(one)) * 0.5
        if (reachable && input.up && !h.low && !w.carried) swing(h, 6)
      } else if (!h.swimming && h.vy * s > 0 && high > 14) {
        // Rings catch her as soon as she falls, sockets at the end of the cable.
        if (one.kind.ring || away(h, one) >= longest - 1) swing(h)
      }
    }
    if (!input.use || wound() || !w.gear.has('cable') || w.carried || w.target(h)) return
    if (w.time - tapped < patience) {
      whistle(h)
      w.call('whistle', h.x, h.y - 30)
      w.event = 'unplug'
      tapped = -1
    } else tapped = w.time
  }

  return {
    name: 'cable',
    w,
    offer,
    plug,
    strain,
    whistle,
    far: (it) => {
      mind()
      return two && (it === one ? two : it === two ? one : null)
    },
    holds: (it) => it === one || it === two,
    get hanging() {
      return w.hero?.hold?.kind === 'cable' ? one : null
    },
    tight: (h) => !!leashed() && away(h, one) > longest - give * 0.7,
    forces,
    after,
    prompt: () => (w.gear.has('cable') && !wound() && !w.hero?.hold ? prompts.whistle : null),
    // It comes along to a place that looks the same if its plug does. A wire was left behind anyway.
    shift(dx, came) {
      if (leashed() && !came.has(one)) whistle(w.hero)
      else if (w.hero.hold?.kind === 'cable') w.hero.hold.x += dx
      if (home) home.x += dx
      if (!two) line.shift(dx)
    },
    // Being wound back undoes what she was holding, never what she left behind.
    drop(h) {
      if (leashed()) whistle(h)
    },
    paint(b) {
      mind()
      const h = w.hero
      if (!h || !w.gear.has('cable')) return
      const ticks = clamp(w.ticks - moved, 0, 12)
      moved = w.ticks
      if (one && two && w.sideOf(one) && w.sideOf(two)) {
        line.hang(mouthX(one), mouthY(one), mouthX(two), mouthY(two), ticks, lengthOf(one, two))
        line.paint(b)
        plugIn(b, one)
        plugIn(b, two)
        run(b, one, two)
      } else if (one && !two) {
        const [x, y] = gripOf(h)
        const far = Math.hypot(x - mouthX(one), y - mouthY(one))
        const { hold } = h
        if (hold?.kind === 'cable' && far > hold.long - 7)
          line.stretch(mouthX(one), mouthY(one), x, y, h)
        else line.hang(mouthX(one), mouthY(one), x, y, ticks, hold ? hold.long : sagging(far))
        line.paint(b)
        plugIn(b, one)
        run(b, one, null)
      } else if (home) retract(b, h, ticks)
      if (!one || two) belt(b, h)
    },
    front(b) {
      const h = w.hero
      if (!h || !w.gear.has('cable') || !one || two || h.hold) return
      const [x, y] = gripOf(h)
      // The end she holds, live or not.
      const live = one.charge && currents[one.charge]
      b.d('#ffffff', x - 2, y - 2, 5, 5)
      b.d(ink, x - 1, y - 1, 3, 3)
      b.d(live ? live[0] : '#8d88a8', x, y, 1, 1)
    },
  }

  // In her upper hand while she hangs from it, tied on at her back otherwise.
  function gripOf(h) {
    const s = sense(h)
    if (h.hold?.kind !== 'cable') return [h.x - h.dir * 4, h.y - s * (h.low ? 9 : hip)]
    const { front, back } = handsOf(h)
    const upper = (front.y - back.y) * s < 0 ? front : back
    return [upper.x, upper.y]
  }

  function retract(b, h, ticks) {
    const u = (w.ticks - home.at) / 26
    if (u >= 1 || w.reduced) return (home = null)
    const x = h.x - h.dir * 4
    const y = h.y - hip
    const k = u * u
    const far = [home.x + (x - home.x) * k, home.y + (y - home.y) * k - 26 * Math.sin(u * Math.PI)]
    line.hang(...far, x, y, ticks, sagging(Math.hypot(far[0] - x, far[1] - y)))
    line.paint(b)
    b.d('#ffffff', far[0] - 2, far[1] - 2, 4, 5)
    b.d(ink, far[0] - 1, far[1] - 1, 2, 3)
  }

  // Wound round her hip, with one plug dangling at her back.
  function belt(b, h) {
    if (h.swimming || h.ride) return
    const x = Math.round(h.x) - h.dir * 9
    const y = Math.round(h.y) - (h.low ? 11 : 17)
    const swing = w.reduced ? 0 : clamp(Math.round(-h.vx / 90), -2, 2)
    b.d('#ffffff', x - 1, y, 3, 4)
    b.d('#ffffff', x - 2, y + 1, 5, 2)
    b.d(ink, x - 1, y + 1, 3, 2)
    b.line('#ffffff', x - h.dir, y + 4, x - h.dir + swing, y + 7)
    b.d('#ffffff', x - h.dir + swing - 1, y + 7, 3, 3)
    b.d(ink, x - h.dir + swing, y + 8, 1, 1)
  }

  function plugIn(b, it) {
    const x = Math.round(mouthX(it))
    const y = Math.round(mouthY(it))
    if (it.kind.ring) {
      // Looped through the ring and clipped back on itself.
      b.d('#ffffff', x - 2, y - 2, 4, 6)
      b.d(ink, x - 1, y - 1, 2, 4)
      b.d(peach, x - 1, y, 2, 1)
      return
    }
    b.d('#ffffff', x - 3, y - 3, 6, 7)
    b.d(ink, x - 2, y - 2, 4, 5)
    b.d('#ffffff', x - 1, y - 1, 2, 1)
  }

  // Small lights travel from whoever gives to whoever takes.
  function run(b, from, to) {
    const back = to && from.hops > to.hops
    if ((back ? to : from).charge === 'power') {
      const move = w.reduced ? 0 : (w.time * 84) % 22
      for (let along = move; along < line.long; along += 22)
        line.light(b, along, back, currents.power, 2)
    }
    if (!to) return
    for (const it of [from, to]) {
      for (const { at, what } of it.sent) {
        const along = (w.time - at) * pace
        if (along < line.long) line.light(b, along, it === to, currents[what], what === 'water' ? 4 : 3)
      }
    }
  }
}

/** How fast a sound or a knock runs through the cable, in pixels a second. */
export const pace = 260

// The cable as the eye sees it: a chain of points that sags, swings after her
// and lies down on the ground. Nothing in the rules depends on it.
const links = 18
function strand(w) {
  const x = new Float32Array(links + 1)
  const y = new Float32Array(links + 1)
  const px = new Float32Array(links + 1)
  const py = new Float32Array(links + 1)
  let fresh = true
  let thrown = null
  let bow = 0
  const self = { long: 0, throw: toss, hang, stretch, paint, light, shift }

  // The plug takes a few steps to arrive. She is held at once.
  function toss(it, h) {
    thrown = w.reduced ? null : { at: w.ticks, x: h.x + h.dir * 6, y: h.y - 30 }
    fresh = true
  }

  function shift(dx) {
    for (let i = 0; i <= links; i++) {
      x[i] += dx
      px[i] += dx
    }
    if (thrown) thrown.x += dx
  }

  function lay(ax, ay, bx, by) {
    for (let i = 0; i <= links; i++) {
      x[i] = px[i] = ax + ((bx - ax) * i) / links
      y[i] = py[i] = ay + ((by - ay) * i) / links
    }
    fresh = false
  }

  function arrive(ax, ay) {
    if (!thrown) return [ax, ay]
    const u = Math.min(1, (w.ticks - thrown.at) / 9)
    const at = [thrown.x + (ax - thrown.x) * u, thrown.y + (ay - thrown.y) * u]
    if (u === 1) thrown = null
    return at
  }

  // Tight under her weight, and only bent a little by its own way through the air.
  function stretch(mx, my, bx, by, h) {
    const [ax, ay] = arrive(mx, my)
    const far = Math.hypot(bx - ax, by - ay) || 1
    const ux = (by - ay) / far
    const uy = (ax - bx) / far
    const goal = w.reduced ? 0 : clamp(-(h.vx * ux + h.vy * uy) / 70, -7, 7)
    bow += (goal - bow) * 0.2
    lay(ax, ay, bx, by)
    for (let i = 1; i < links; i++) {
      const out = bow * Math.sin((i / links) * Math.PI)
      px[i] = x[i] += ux * out
      py[i] = y[i] += uy * out
    }
    self.long = far
  }

  function hang(mx, my, bx, by, ticks, total) {
    const [ax, ay] = arrive(mx, my)
    if (
      fresh ||
      Math.hypot(x[0] - ax, y[0] - ay) > 60 ||
      Math.hypot(x[links] - bx, y[links] - by) > 90
    ) {
      lay(ax, ay, bx, by)
      ticks = 160
    }
    const part = total / links
    for (let n = 0; n < ticks; n += 2) {
      for (let i = 1; i < links; i++) {
        const vx = (x[i] - px[i]) * 0.975
        const vy = (y[i] - py[i]) * 0.975
        px[i] = x[i]
        py[i] = y[i]
        x[i] += vx
        y[i] += vy + 0.16
      }
      x[0] = ax
      y[0] = ay
      x[links] = bx
      y[links] = by
      for (let k = 0; k < 9; k++) tie(part)
      for (let i = 1; i < links; i++) rest(i)
    }
    x[0] = ax
    y[0] = ay
    x[links] = bx
    y[links] = by
    self.long = total
  }

  function tie(part) {
    for (let i = 0; i < links; i++) {
      const dx = x[i + 1] - x[i]
      const dy = y[i + 1] - y[i]
      const far = Math.hypot(dx, dy) || 1
      const off = (far - part) / far
      const a = i === 0 ? 0 : i === links - 1 ? 1 : 0.5
      const b = i === links - 1 ? 0 : i === 0 ? 1 : 0.5
      x[i] += dx * off * a
      y[i] += dy * off * a
      x[i + 1] -= dx * off * b
      y[i + 1] -= dy * off * b
    }
  }

  // Points that sank into the ground come up again and drag.
  function rest(i) {
    const u = Math.round(x[i])
    const v = Math.round(y[i])
    let n = 0
    while (n < 7 && w.plane.filled(u, v - n, v - n + 1)) n++
    if (!n) return
    if (n < 7) {
      y[i] = v - n
      px[i] = x[i] - (x[i] - px[i]) * 0.4
      py[i] = y[i]
    } else {
      x[i] = px[i]
      y[i] = py[i]
    }
  }

  function paint(b) {
    for (let i = 0; i < links; i++) b.line(ink, x[i] - 1, y[i] - 1, x[i + 1] - 1, y[i + 1] - 1, 3)
    for (let i = 0; i < links; i++) b.line(i % 4 ? '#ffffff' : '#c3bfd6', x[i], y[i], x[i + 1], y[i + 1])
  }

  function light(b, along, back, tones, size) {
    const [core, halo] = tones
    const u = clamp((back ? self.long - along : along) / self.long, 0, 1) * links
    const i = Math.min(links - 1, Math.floor(u))
    const lx = Math.round(x[i] + (x[i + 1] - x[i]) * (u - i))
    const ly = Math.round(y[i] + (y[i + 1] - y[i]) * (u - i))
    const r = size >> 1
    b.d(halo, lx - r, ly - r, size + 1, size + 1)
    b.d(core, lx - r + 1, ly - r + 1, Math.max(1, size - 1), Math.max(1, size - 1))
  }
  return self
}
