import { clamp, ease } from '@hermretro/hermatic-engine/core/math'
import { pose } from '../../character/poses.js'
import { figure, picture, ground, middle } from '../../character/figure.js'
import * as as from '../../character/stances.js'
import { climbing, dressed, leaning } from '../../character/dressed.js'
import { firm, fits, stature } from './body.js'
import { sense } from './sense.js'
import { windAt } from './parts/currents/winds.js'
import { portraits } from './portrait.js'

// How she looks follows from what she does. Nothing here changes the game: it
// reads her state once for every picture and picks the drawing that belongs to
// it, with a few drawings in between so that she never jumps from one to the
// other. Where nothing new applies, her old frame passes through untouched.

const S = Math.sin
const R = Math.round

// Where her hands are in the drawing that is shown, for `hands`.
const shown = new WeakMap()
const atRest = { front: [6, 27], back: [13, 26], load: [middle, 3] }
const onRails = { front: [4, 18], back: [19, 23], load: [middle, 3] }

/**
 * Where her hands are in the picture that is shown, in world pixels:
 * `front` is the one towards where she looks, `back` the other, `left` and `right` are the
 * same two as they lie on the screen. `load` is the middle of the underside of what she carries,
 * also while she lifts it or sets it down. For painting only: rules should not depend on it.
 */
export function hands(h) {
  const at = shown.get(h) ?? atRest
  const s = sense(h)
  const spot = ([x, y]) => ({
    x: R(h.x) + (h.dir > 0 ? middle - 1 - x : x - middle),
    y: R(h.y) - s * (ground - y) + (s < 0 ? -1 : 0),
  })
  const front = spot(at.front)
  const back = spot(at.back)
  const [left, right] = front.x < back.x ? [front, back] : [back, front]
  return { front, back, left, right, load: spot(at.load) }
}

/**
 * Lets her do something once, while she stands still: `nod`, `tilt` (her head), `no`, `startle`.
 * May be called from rules; it changes nothing but her picture.
 */
export const act = (h, name) => (h.act = { name })

// How long she takes to get into a stance, and out of it.
const into = { duck: 0.1, crawl: 0.1, lie: 0.25, sit: 0.45, dangle: 0.45, record: 0.3, plain: 0 }
const outOf = { duck: 0.12, crawl: 0.14, lie: 0.22, sit: 0.26, dangle: 0.26, record: 0.26 }
const usual = 0.12
// These drawings keep their own rhythm and follow each other at once.
const brisk = new Set(['plain', 'move', 'image', 'clip'])

// How far her hair stands up and how far it swings aside, one after the other, once she has been turned over.
const strand = 0.08
const hair = [
  [8, -1],
  [8, -1],
  [8, 0],
  [7, 0],
  [5, 1],
  [4, 2],
  [2, 2],
  [0, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
]

const answers = {
  lift: () => as.clipNamed('lift'),
  drop: () => as.clipNamed('drop'),
  throw: () => as.clipNamed('throw'),
  talk: (at, turns) => as.clipNamed(turns % 3 === 1 ? 'tilt' : 'nod'),
  locked: () => as.clipNamed('no'),
  plug: (at) => as.reaching(at),
  unplug: (at) => as.reaching(at, -2),
  operate: (at) => as.reaching(at),
  light: () => as.reaching(26),
}
// On the old trails these have their own gesture already.
const known = new Set(['operate', 'locked', 'light'])
// Her arms may do these while her legs run.
const handy = new Set(['lift', 'drop', 'throw', 'plug', 'unplug'])

/** Keeps her picture. Call what it returns once a frame with her ordinary one. */
export function stances() {
  let clock = 0
  let last = { name: 'plain' }
  let shape = null
  let from = null
  let since = 0
  let span = 0
  let clip = null
  let turns = 0
  let way = 0
  let slow = 0
  let sway = 0
  let speed = 0
  let owner = null
  let before = {}
  let spin = 0
  let aloft = Infinity
  const path = []
  const pictures = new Map()
  const portrait = portraits()

  // Every drawing is made once and kept while it is in use.
  function drawn(what) {
    const key = JSON.stringify(what)
    let image = pictures.get(key)
    if (image) pictures.delete(key)
    else image = picture(figure(what))
    pictures.set(key, image)
    if (pictures.size > 160) pictures.delete(pictures.keys().next().value)
    return image
  }

  const plain = { name: 'plain', at: atRest }
  const image = (name, one, at = atRest) => ({ name, image: one, at })

  function carrying(w, h) {
    if (w?.carried) return 'carry'
    if (h.holds) return h.holds
    if (h.looking) return 'look'
    if (w?.paper) return 'read'
    if (w?.gear.tools.stick.lit) return 'stick'
    return w?.gear.tools.umbrella.open > 0.5 ? 'umbrella' : ''
  }

  // Which of the running and jumping drawings belongs to this moment.
  function gait(h, time) {
    const v = h.vy * sense(h)
    if (h.landing > 0.001) return ['land', 0]
    if (h.ground) return ['run', Math.floor(time * 14) % 8]
    if (Math.abs(v) < 55) return ['top', 0]
    return v < 0 ? ['up', 0] : ['fall', Math.floor(time * 8) % 2]
  }

  // While she sits: breath, a look up, a foot that taps, eyes that fall shut.
  function rest(w, h, still) {
    const breath = still || S(clock * 1.9) < 0.2 ? 0 : 1
    const u = still ? 0 : (h.sit ?? 0) % 19
    const between = (a, b) => u > a && u < b
    const face = between(4, 6)
      ? 'up'
      : between(6.3, 7.4)
        ? 'back'
        : (w.quiet === 1 && between(9.5, 16)) || between(2.9, 3.05) || between(8.1, 8.25)
          ? 'shut'
          : 'open'
    const tap = between(1.4, 3.9) || between(16.5, 18.5) ? Number(S(clock * 7) > 0) : 0
    return { breath, face, tap, tilt: face === 'shut' && breath ? -1 : 0 }
  }

  function low(w, h, still) {
    if (h.sliding) return down(h, still)
    if (Math.abs(h.vx) > 1) return { name: 'crawl', pose: as.crawl(still ? 0 : cycle(34, 16)) }
    if (!(h.sit > 0.16)) {
      const under = !fits(w, h, R(h.x), R(h.y), stature)
      return under || last.name === 'crawl'
        ? { name: 'crawl', pose: as.crawl(0) }
        : { name: 'duck', pose: as.duck() }
    }
    const idle = rest(w, h, still)
    if (h.recording) return { name: 'record', pose: as.record(idle.breath) }
    if (!fits(w, h, R(h.x), R(h.y), stature))
      return { name: 'lie', pose: as.lie(0, idle.face, Number(h.sit > 0.5)) }
    if (atEdge(w, h))
      return { name: 'dangle', pose: as.dangle({ ...idle, swing: still ? 0 : R(1.6 * S(clock * 2.4)) }) }
    return { name: 'sit', pose: as.sit(idle) }
  }

  // On her seat, feet first, down whatever is too steep or too smooth.
  const down = (h, still) => {
    const wind = still ? 0 : Math.min(3, R(Math.hypot(h.vx, h.vy) / 110))
    return { name: 'slide', pose: { ...as.sit({ slip: 0, breath: 0 }), sway: wind } }
  }

  // Nothing before her feet: then her legs hang over the edge.
  function atEdge(w, h) {
    if (!firm(h.ground)) return false
    const s = sense(h)
    const y = R(h.y)
    return [8, 15].every((d) => {
      const x = R(h.x) + h.dir * d
      return s > 0 ? !w.plane.filled(x, y - 2, y + 12, h.old) : !w.plane.filled(x, y - 12, y + 2, h.old)
    })
  }

  // Around once every so many pixels of the way, in a fixed number of drawings.
  const cycle = (length, count) => Math.floor(((way / length) % 1) * count) / count
  const beat = (rate, count) => Math.floor(((clock * rate) % 1) * count) / count

  function afloat(w, h, still) {
    const s = sense(h)
    const surface = w?.surface(h) ?? null
    const depth = surface === null ? 0 : (h.y - surface) * s
    const v = h.vy * s
    const u = still ? 0 : beat(0.9, 14)
    if (v > 55) return { name: 'dive', pose: as.dive(still ? 0 : beat(1.6, 10)) }
    if (v < -55 && depth > 34) return { name: 'rise', pose: as.dive(u, true) }
    if (Math.abs(h.vx) > 24) return { name: 'stroke', pose: as.stroke(still ? 0 : cycle(128, 18)) }
    return { name: 'tread', pose: as.tread(u) }
  }

  // The cable or rope above her leans, and her hands lie along it.
  function slopeOf(h) {
    const { x, y } = h.hold ?? {}
    if (x === undefined) return 0
    const rise = Math.max(8, Math.abs(h.y - sense(h) * ground - y))
    return clamp(R((((x - h.x) * -h.dir) / rise) * 4) / 4, -1.5, 1.5)
  }

  function climb(h, travel) {
    const edge = Math.max(Math.abs(travel), (clock - since) * 140)
    const phase = -travel / 72
    return image('climb', pose('climb', phase - Math.floor(phase), null, edge), onRails)
  }

  // What holds or carries her may say how she does it.
  function stanced(w, h, by, still) {
    const breath = still || S(clock * 2.7) < 0.3 ? 0 : 1
    const wind = Math.min(3, R(Math.hypot(h.vx, h.vy) / 110))
    switch (by.stance) {
      case 'sit':
        return { name: 'ride', pose: as.ride({ breath, sway: wind, grip: wind > 1 }) }
      // Flat on what carries her, as on the ground.
      case 'rest':
        return { name: 'sit', pose: { ...as.sit(rest(w, h, still)), sway: wind } }
      case 'hold':
        return { name: 'brace', pose: as.brace(breath, wind) }
      case 'haul':
        return Math.abs(h.vx) > 1
          ? { name: 'haul', pose: as.haul(still ? 0 : cycle(46, 12)) }
          : { name: 'brace', pose: as.brace(breath, 1) }
      case 'lie':
        return { name: 'lie', pose: as.lie(still ? 0 : beat(0.5, 12)) }
      case 'crank': {
        // Whoever knows how far its handle has turned says so.
        const u = by.turn ?? (still ? 0 : clock * 0.9)
        return { name: 'crank', pose: as.crank(Math.floor((((u % 1) + 1) % 1) * 16) / 16) }
      }
      case 'hang':
        return { name: 'hang', pose: hanging(h, still) }
      case 'glide':
        return { name: 'glide', pose: as.glide(R(sway)) }
      case 'climb':
        return climb(h, h.y)
    }
    const hold = carrying(w, h)
    return { name: 'stand', pose: hold ? as.holding(hold, breath) : { ...as.stand(breath), sway: wind } }
  }

  // Quick on a swing she throws her legs ahead and tucks them behind her.
  function hanging(h, still) {
    if (still || Math.abs(speed) < 90) return as.hang(R(sway), slopeOf(h))
    return as.pump(R(clamp(-sway / 3, -1, 1) * 4) / 4, slopeOf(h))
  }

  function held(w, h, still) {
    const { hold } = h
    if (hold.kind === 'rope') return climb(h, hold.travel)
    // Afloat in her umbrella she sits as she does on the ground.
    if (hold.kind === 'boat') return { name: 'sit', pose: as.sit(rest(w, h, still)) }
    return stanced(w, h, hold, still)
  }

  function aboard(w, h, still) {
    // Getting on and off is a hop.
    if (h.ride.phase === 'in' || h.ride.phase === 'out')
      return { name: 'move', pose: as.moving('', 'top') }
    return stanced(w, h, h.ride, still)
  }

  // Something she does once, over or instead of what her legs do.
  function gesture(g, h, event, still) {
    const w = g.wild
    const asked = h.act !== before.act && h.act && as.clipNamed(h.act.name)
    const shaken = w?.shake > (before.shake ?? 0) + 0.05 && as.clipNamed('startle')
    const turned = !!h.turned !== before.turned && as.clipNamed('turn')
    before = { act: h.act, shake: w?.shake ?? 0, turned: !!h.turned }
    const answer = (g.land || !known.has(event)) && answers[event]?.(heightOf(w, h), turns)
    const next = answer || turned || asked || shaken
    if (event === 'talk') turns++
    if (next && !still) clip = { ...next, at: clock, event: answer ? event : '' }
    if (clip && clock - clip.at >= clip.time) clip = null
    return clip
  }

  // How high the thing is that she reaches for, counted from her crown.
  function heightOf(w, h) {
    const it = w?.target(h)?.it
    if (!it) return 22
    // A socket says where its mouth is. For an outline the word only tells that it has one.
    const y = Array.isArray(it.mouth) ? it.y + it.mouth[1] : it.y - it.h * 0.6
    return clamp(R(ground - (h.y - y) * sense(h)), -5, 34)
  }

  function choose(g, h, base, event, { time, still }) {
    const w = g.wild
    const once = gesture(g, h, event, still)
    if (h.ride) return aboard(w, h, still)
    if (h.hold) return held(w, h, still)
    if (h.swimming) return afloat(w, h, still)
    if (h.low) return low(w, h, still)
    if (h.sliding && h.ground && Math.abs(h.vx) > 40) return down(h, still)
    if (h.climbing) return { ...plain, at: onRails }
    const hold = carrying(w, h)
    const moving = Math.abs(h.vx) > 6 || !h.ground
    if (once && (!moving || handy.has(once.event))) {
      const now = as.during(once, (clock - once.at) / once.time)
      return { name: 'clip', pose: moving ? as.onTheRun(now, ...gait(h, time)) : now }
    }
    if (moving) clip = null
    if (h.gliding && !h.ground)
      return { name: 'glide', pose: as.glide(R(sway), still ? 0 : Number(S(clock * 12) > 0)) }
    // Leaning on something that does not give way.
    if (h.against && h.ground && !hold && h.against === h.dir)
      return image('push', still ? pose('push', 0.375) : pose('push', (clock * 2) % 1), {
        ...atRest,
        front: [0, 23],
        back: [14, 24],
      })
    if (!hold && !(slow && w)) return plain
    const strolls = h.ground && Math.abs(h.vx) < 145 && (hold === 'look' || slow > 0.12)
    if (Math.abs(h.vx) > 1 && strolls)
      return { name: 'walk', pose: as.walking(hold, still ? 0 : cycle(46, 12)) }
    if (!hold) return plain
    if (Math.abs(h.vx) > 1 || !h.ground || h.landing > 0.001)
      return { name: 'move', pose: as.moving(hold, ...gait(h, time)) }
    const breath = still || S(clock * 2.7) < 0.3 ? 0 : 1
    const blink = !still && hold !== 'read' && clock % 3.7 > 3.56
    return { name: 'holding', pose: as.holding(hold, breath, blink ? 'shut' : undefined) }
  }

  // Under a cloak or a coat her finished pictures give way to a pose of the same kind.
  function clothed(next, h, { time, still }) {
    if (!h.wears) return next
    const pose = next.pose ?? poseLike(next.name, h, time, still)
    return { ...next, pose: dressed(pose, h.wears) }
  }
  const twelfth = (u) => Math.floor((u - Math.floor(u)) * 12) / 12
  function poseLike(name, h, time, still) {
    if (h.climbing || name === 'climb') return climbing(twelfth(-(h.hold?.travel ?? h.y) / 72))
    if (name === 'push') return leaning(still ? 0.4 : twelfth(clock * 2))
    if (Math.abs(h.vx) > 1 || !h.ground || h.landing > 0.001) return as.moving('', ...gait(h, time))
    const breath = still || S(clock * 2.7) < 0.3 ? 0 : 1
    return as.stand(breath, !still && clock % 3.7 > 3.56 ? 'shut' : 'open')
  }

  // From the drawing she was in to the one she should be in.
  function pass(next, still) {
    if (next.name !== last.name) {
      const enter = into[next.name] ?? (brisk.has(next.name) ? 0 : usual)
      // Out of a run or a jump she is upright already.
      span = still || shape?.stride ? 0 : Math.max(outOf[last.name] ?? 0, enter)
      from = shape ?? as.stand()
      since = clock
    }
    last = next
    const u = span ? (clock - since) / span : 1
    if (u >= 1) return next
    const goal = next.pose && !next.pose.stride ? next.pose : as.stand()
    return { ...next, pose: as.between(from, goal, ease(u)) }
  }

  // The tape runs back: what was shown last comes first.
  function wind(h) {
    while (path.length > 1) {
      const a = path.at(-1)
      const b = path.at(-2)
      if (Math.hypot(a.x - h.x, a.y - h.y) < Math.hypot(b.x - h.x, b.y - h.y)) break
      path.pop()
    }
    const frame = path.at(-1)
    shape = frame?.pose ?? null
    last = { name: frame?.name ?? 'plain' }
    return frame
  }

  // Turned over, she is round before her hair is: for a moment it still falls to where down was, then it comes
  // after her and swings a little too far.
  function trailing(next, h, now) {
    const at = now.still ? hair.length : Math.floor(aloft / strand)
    if (at >= hair.length) return next
    const pose = next.pose ?? poseLike(next.name, h, now.time, false)
    const [rise, sway] = hair[at]
    return { ...next, pose: { ...pose, rise, sway: (pose.sway ?? 0) + sway } }
  }

  // Air that moves takes her hair along while she stands or sits. In a gust it goes to and fro, slowly.
  function blown(next, h, w, now) {
    const calm =
      !w || !h.ground || h.ride || h.hold || h.against || Math.abs(h.vx) > 1 || next.pose?.stride
    const air = calm ? 0 : windAt(w, h.x, h.y - 26)
    const strong = Math.abs(air)
    if (strong < 90 || (next.name !== 'sit' && next.name !== 'holding' && next.name !== 'plain'))
      return next
    const wave = now.still || S(clock * 6) < 0.2 ? 0 : 1
    const far = Math.min(4, R(strong / 95) + (strong > 210 ? 2 * wave : wave))
    const pose = next.pose ?? poseLike(next.name, h, now.time, now.still)
    return { ...next, pose: { ...pose, sway: (pose.sway ?? 0) - Math.sign(air) * h.dir * far } }
  }

  function record(h, frame) {
    const newest = path.at(-1)
    if (newest && newest.x === h.x && newest.y === h.y) path.pop()
    path.push({ ...frame, x: h.x, y: h.y })
    if (path.length > 500) path.shift()
  }

  function follow(h, dt, still) {
    const ahead = h.vx * h.dir
    if (Math.abs(h.vx) > 1) way += Math.abs(h.vx) * dt
    slow = h.ground && Math.abs(h.vx) > 1 && Math.abs(h.vx) < 145 ? slow + dt : 0
    speed = h.vx
    // Her legs trail behind what her hands do, and swing on for a moment.
    const goal = still ? 0 : clamp(ahead / 45, -4, 4)
    spin += ((goal - sway) * 70 - spin * 9) * dt
    sway = still ? 0 : clamp(sway + spin * dt, -4, 4)
  }

  /**
   * Her picture now. `base` is her ordinary frame and comes back as it is where nothing else applies.
   * @param {{ dt: number, time: number, still: boolean, away: boolean }} now
   */
  return (base, g, h, event, now) => {
    const { dt, still, away } = now
    if (owner !== g || away || !g.started) {
      owner = g
      path.length = 0
      last = plain
      shape = clip = null
      before = { act: h.act, turned: !!h.turned, shake: 0 }
      aloft = Infinity
      shown.set(h, atRest)
      return base
    }
    clock += dt
    aloft = !!h.turned !== before.turned && !h.ride ? 0 : aloft + dt
    if (g.wild?.rewinding) {
      const frame = wind(h)
      if (!frame) return base
      shown.set(h, frame.at)
      return frame.image ?? drawn(frame.pose)
    }
    follow(h, dt, still)
    const next = pass(clothed(choose(g, h, base, event, now), h, now), still)
    shape = next.pose ?? null
    const { pose, image } = trailing(blown(next, h, g.wild, now), h, now)
    const at = next.pose ? placesOf(next.pose) : next.at
    const frame = { name: next.name, pose, image: pose ? null : (image ?? base), at }
    record(h, frame)
    shown.set(h, at)
    return portrait(h, frame.image ?? drawn(frame.pose), dt, still)
  }
}

const placesOf = (pose) => {
  const [far, near] = pose.arms
  return {
    front: near?.path[2] ?? atRest.front,
    back: far?.path[2] ?? atRest.back,
    load: as.loadOf(pose),
  }
}
