import { ease } from '@hermretro/hermatic-engine/core/math'
import { figure, picture, ground, middle } from '../../character/figure.js'
import * as as from '../../character/stances.js'
import { dropping, lifting, tossing, touching } from '../../character/acts.js'
import { between, loadOf } from '../../character/between.js'
import { holding } from '../../character/holding.js'
import { dressed } from '../../character/dressed.js'
import { feet } from './her/feet.js'
import { busy, postures } from './her/postures.js'
import { springs } from './her/springs.js'
import { sense } from './sense.js'
import { windAt } from './parts/currents/winds.js'
import { portraits } from './portrait.js'

// How she looks follows from what she does. Nothing here changes the game: it
// reads her state once for every picture and picks the drawing that belongs to
// it, with a few drawings in between so that she never jumps from one to the
// other. Only while she stands and does nothing her own portrait with its small habits passes through.

const S = Math.sin
const R = Math.round

// Where her hands are in the drawing that is shown, for `hands`.
const shown = new WeakMap()
const atRest = { front: [7, 27], back: [12, 27], load: [middle, 4], tilt: 0 }

/**
 * Where her hands are in the picture that is shown, in world pixels:
 * `front` is the one towards where she looks, `back` the other, `left` and `right` are the
 * same two as they lie on the screen. `load` is the middle of the underside of what she carries,
 * also while she lifts it, and `tilt` how far its front hangs down. For painting only: rules should not
 * depend on it.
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
  return { front, back, left, right, load: spot(at.load), tilt: at.tilt ?? 0 }
}

/** A place in the world as cells of her picture. */
const cellOf = (h, x, y) => [middle - 1 - (R(x) - R(h.x)) * h.dir, ground - (R(h.y) - R(y)) * sense(h)]

/**
 * Lets her do something once, while she stands still: `nod`, `tilt` (her head), `no`, `startle`.
 * May be called from rules; it changes nothing but her picture.
 */
export const act = (h, name) => (h.act = { name })

// How long she takes to get into a stance, and out of it.
const into = {
  tread: 0.24,
  stroke: 0.2,
  dive: 0.22,
  rise: 0.22,
  plunge: 0.08,
  slip: 0.1,
  duck: 0.1,
  crawl: 0.1,
  lie: 0.25,
  sit: 0.45,
  dangle: 0.45,
  record: 0.3,
  plain: 0,
}
const outOf = { duck: 0.12, crawl: 0.14, lie: 0.22, sit: 0.26, dangle: 0.26, record: 0.26 }
const usual = 0.12
// How soon she is on her feet again out of them, and which of her drawings answer at once.
const nimble = {
  run: 0.05,
  air: 0.06,
  brake: 0.03,
  wall: 0.06,
  down: 0.03,
  plain: 0.08,
  stand: 0.08,
  climb: 0.08,
}
const brisk = new Set(['push', 'turn', 'touch', 'act'])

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

// What she does once and lays over whatever her legs are doing, or instead of it.
const answers = {
  drop: () => dropping,
  throw: () => tossing,
  lift: (w, h) =>
    lifting(cellOf(h, w.carried?.fetched?.x ?? h.x, w.carried?.fetched?.y ?? h.y), w.carried?.weight),
  talk: (w, h, turns) => as.clipNamed(turns % 3 === 1 ? 'tilt' : 'nod'),
  locked: () => as.clipNamed('no'),
}
// Her hand goes to these. It is on them in the picture in which they answer, stays with them and lets go.
const handled = new Set(['plug', 'unplug', 'operate', 'light'])
const touch = { time: 0.22 }
// So long after a swim she still shakes the water off when she comes to stand.
const dripping = 2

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
  let owner = null
  let place = null
  let before = {}
  let wet = -Infinity
  let aired = Infinity
  const path = []
  const pictures = new Map()
  const portrait = portraits()
  const walks = feet()
  const loose = springs()
  const postured = postures()

  // Every drawing is made once and kept while it is in use.
  function drawn(what) {
    const key = JSON.stringify(what)
    let image = pictures.get(key)
    if (image) pictures.delete(key)
    else image = picture(figure(what))
    pictures.set(key, image)
    if (pictures.size > 320) pictures.delete(pictures.keys().next().value)
    return image
  }

  const plain = { name: 'plain', at: atRest }

  // Something she does once, over or instead of what her legs do.
  function gesture(w, h, event, still, goal) {
    const asked = h.act !== before.act && h.act && as.clipNamed(h.act.name)
    const shaken = w?.shake > (before.shake ?? 0) + 0.05 && as.clipNamed('startle')
    const turned = !!h.turned !== before.turned && as.clipNamed('turn')
    before = { ...before, act: h.act, shake: w?.shake ?? 0, turned: !!h.turned }
    const it = handled.has(event) ? w?.target(h)?.it : null
    const reach = it || goal ? { ...touch, ...goal, it } : handled.has(event) && w && touch
    const answer = reach || answers[event]?.(w, h, turns)
    const next = answer || turned || asked || shaken || dried(h)
    if (event === 'talk') turns++
    if (next && (!still || next === reach)) clip = { ...next, at: clock }
    if (clip && clock - clip.at >= clip.time) clip = null
    return clip
  }

  // Once after a swim, when she stands again.
  function dried(h) {
    if (h.swimming) wet = clock
    const now = h.ground && Math.abs(h.vx) < 1 && clock > wet
    if (!now) return null
    const drips = clock - wet < dripping
    wet = -Infinity
    return drips && as.clipNamed('shake')
  }

  // Where her hand belongs on a thing: a kind may say it with `grip(it)`. The old trails say the `spot`.
  function gripOf({ it, spot }, h) {
    if (spot) return cellOf(h, ...spot)
    if (!it) return [-2, 24]
    if (it.kind.grip) return cellOf(h, ...it.kind.grip(it))
    // A socket says where its mouth is. For an outline the word only tells that it has one.
    if (Array.isArray(it.mouth)) return cellOf(h, it.x + it.mouth[0], it.y + it.mouth[1])
    return cellOf(h, it.x, it.y - it.h * 0.6)
  }

  // On her own feet, with whatever is in her hands or on her head.
  function afoot(w, h, still) {
    const heavy = w?.carried && w.carried.weight >= 1.5 ? 1 : 0
    const next = walks.pose(w, h, { still, heavy })
    const hold = busy(w, h)
    if (!next && !hold && !w?.carried && !h.wears && !loose.sway && !loose.hem && !loose.rise)
      return plain
    const { name, pose } = next ?? { name: 'stand', pose: postured.standing(still) }
    // Her hair gives a little under a load.
    const low = w?.carried?.weight >= 1 ? 1 : 0
    return { name, pose: holding(hold, { ...pose, low }) }
  }

  function choose(w, h, event, still, trail) {
    const once = gesture(w, h, event, still, trail?.goal)
    if (trail?.pose) return trail.pose(walks.pose(w, h, { still, heavy: 0 })?.pose)
    if (h.ride) return postured.aboard(w, h, still)
    if (h.hold) return postured.held(w, h, still)
    // On the bed of the drowned district she walks in lead boots.
    if (h.swimming && (w || !h.ground)) return postured.afloat(w, h, still)
    if (h.low) return postured.low(w, h, still, last.name)
    if (h.sliding && h.ground && Math.abs(h.vx) > 40) return postured.slide(h, still)
    if (h.climbing) return postured.climb(h.y, still, !!h.ladderStart)
    if (h.gliding && !h.ground) return postured.gliding(still)
    const next = afoot(w, h, still)
    if (!once) return next
    const u = (clock - once.at) / once.time
    if (once.over) return { ...next, name: 'act', pose: once.over(next.pose ?? as.stand(), u) }
    const moving = Math.abs(h.vx) > 6 || !h.ground
    if (once.it || once.spot) {
      const pose = touching(gripOf(once, h))
      if (!moving) return { name: 'touch', pose }
      return { ...next, pose: { ...next.pose, arms: [next.pose.arms[0], pose.arms[1]] } }
    }
    if (!moving && once.keys) return { name: 'clip', pose: as.during(once, u) }
    clip = null
    return next
  }

  // Under a cloak or a coat her finished pictures give way to a pose of the same kind.
  function clothed(next, h, still) {
    return h.wears ? { ...next, pose: dressed(next.pose ?? postured.standing(still), h.wears) } : next
  }

  // What comes after her: hair, skirt and load.
  const free = new Set([
    'run',
    'air',
    'push',
    'brake',
    'turn',
    'down',
    'stand',
    'wall',
    'act',
    'climb',
    'touch',
  ])
  function after(next, still) {
    if (still || !next.pose || !free.has(next.name)) return next
    const { sway, rise, hem } = loose
    const { pose } = next
    return {
      ...next,
      pose: { ...pose, sway: (pose.sway ?? 0) + sway, rise, hem: (pose.hem ?? 0) + hem },
    }
  }

  // From the drawing she was in to the one she should be in.
  function pass(next, dt, still) {
    if (next.name !== last.name) {
      const enter = into[next.name] ?? nimble[next.name] ?? usual
      span = still || brisk.has(next.name) ? 0 : Math.max(outOf[last.name] ?? 0, enter)
      from = shape ?? as.stand()
      // Already in this picture she is on her way.
      since = clock - dt
    }
    last = next
    const u = span ? (clock - since) / span : 1
    if (u >= 1) return next
    const goal = next.pose ?? as.stand()
    return { ...next, pose: between(from, goal, ease(u)) }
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
    const at = now.still ? hair.length : Math.floor(aired / strand)
    if (at >= hair.length) return next
    const pose = next.pose ?? postured.standing(false)
    const [rise, sway] = hair[at]
    return { ...next, pose: { ...pose, rise, sway: (pose.sway ?? 0) + sway } }
  }

  // Air that moves takes her hair along while she stands or sits. In a gust it goes to and fro, slowly.
  function blown(next, h, w, now) {
    const calm = !w || !h.ground || h.ride || h.hold || h.against
    const air = calm ? 0 : windAt(w, h.x, h.y - 26)
    const strong = Math.abs(air)
    // She leans into a wind that blows in her face, and against one that pushes her on.
    if (strong >= 90 && next.name === 'run') {
      const far = air * h.dir < 0 ? -2 : 1
      const [x, y] = next.pose.crownAt
      return { ...next, pose: { ...next.pose, crownAt: [x + far, y + (far < 0 ? 1 : 0)] } }
    }
    if (strong < 90 || (next.name !== 'sit' && next.name !== 'stand' && next.name !== 'plain'))
      return next
    const wave = now.still || S(clock * 6) < 0.2 ? 0 : 1
    const far = Math.min(4, R(strong / 95) + (strong > 210 ? 2 * wave : wave))
    const pose = next.pose ?? postured.standing(now.still)
    return { ...next, pose: { ...pose, sway: (pose.sway ?? 0) - Math.sign(air) * h.dir * far } }
  }

  function record(h, frame) {
    const newest = path.at(-1)
    if (newest && newest.x === h.x && newest.y === h.y) path.pop()
    path.push({ ...frame, x: h.x, y: h.y })
    if (path.length > 500) path.shift()
  }

  function follow(w, h, dt, still) {
    walks.watch(h, dt, still)
    if (!still) loose.step(h, sense(h), w?.carried?.weight ?? 0, dt)
    postured.follow(w, h, dt, still)
  }

  const placeOf = (g) => g.room ?? g.away?.zone ?? null

  function reset(g, h) {
    owner = g
    place = placeOf(g)
    path.length = 0
    last = plain
    shape = clip = null
    wet = -Infinity
    before = { act: h.act, turned: !!h.turned, shake: 0 }
    aired = Infinity
    walks.clear(h)
    loose.clear()
    shown.set(h, atRest)
  }

  /**
   * Her picture now. `base` is her portrait with whatever she does out of habit, and is shown as it is while she
   * stands. In the houses and on the far shores she is `away` from the ground of the lands, and `trail` has what
   * only the old trails ask of her (scene/gestures.js).
   * @param {{ dt: number, time: number, still: boolean, away: boolean, trail?: any }} now
   */
  return (base, g, hero, event, now) => {
    const { dt, still, away, trail } = now
    const w = away ? null : (g.wild ?? null)
    if (owner !== g || place !== placeOf(g) || !g.started) reset(g, hero)
    if (!g.started) return base
    clock += dt
    const h = w ? hero : bare(hero)
    aired = !!h.turned !== before.turned && !h.ride ? 0 : aired + dt
    if (w?.rewinding) {
      const frame = wind(h)
      if (!frame) return base
      shown.set(h, frame.at)
      return frame.image ?? drawn(frame.pose)
    }
    follow(w, h, dt, still)
    const next = after(pass(clothed(choose(w, h, event, still, trail), h, still), dt, still), still)
    shape = next.pose ?? null
    const { pose, image } = trailing(blown(next, h, w, now), h, now)
    const at = next.pose ? placesOf(next.pose, still ? null : loose) : next.at
    const frame = { name: next.name, pose, image: pose ? null : (image ?? base), at }
    record(h, frame)
    shown.set(hero, at)
    return portrait(hero, frame.image ?? drawn(frame.pose), dt, still)
  }
}

// Of what the lands know about her nothing holds indoors and on the far shores.
function bare({ x, y, vx, vy, dir, ground, climbing, ladderStart, swimming, wears, act }) {
  return { x, y, vx, vy, dir, ground, climbing, ladderStart, swimming, wears, act }
}

const placesOf = (pose, loose) => {
  const [far, near] = pose.arms
  const [x, y] = loadOf(pose)
  // While it is on its way to her head it goes its own way.
  const [dx, dy] = pose.load || !loose ? [0, 0] : loose.load
  return {
    front: near?.path.at(-1) ?? atRest.front,
    back: far?.path.at(-1) ?? atRest.back,
    load: [x + dx, y + dy],
    tilt: pose.load || !loose ? 0 : loose.tilt,
  }
}
