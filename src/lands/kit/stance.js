import { ease } from '@hermretro/hermatic-engine/core/math'
import { figure, picture, ground, middle } from '../../character/figure.js'
import * as as from '../../character/stances.js'
import { dropping, lifting, tossing } from '../../character/acts.js'
import { between, loadOf } from '../../character/between.js'
import { handling, kneeling, reaching, refused, settling, wanting } from '../../character/handling.js'
import { holding } from '../../character/holding.js'
import { dressed } from '../../character/dressed.js'
import { cellOf } from './her/cells.js'
import { doorway } from './her/doorway.js'
import { feet } from './her/feet.js'
import { gripOf } from './her/grips.js'
import { busy, postures } from './her/postures.js'
import { springs } from './her/springs.js'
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
const atRest = { front: [7, 27], back: [12, 27], load: [middle, 4], tilt: 0 }
const onRails = { ...atRest, front: [4, 18], back: [19, 23] }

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

/**
 * Lets her do something once, while she stands still: `nod`, `tilt` (her head), `no`, `startle`.
 * May be called from rules; it changes nothing but her picture.
 */
export const act = (h, name) => (h.act = { name })

// How long she takes to get into a stance, and out of it.
const into = {
  seat: 0.28,
  duck: 0.1,
  crawl: 0.1,
  lie: 0.25,
  sit: 0.45,
  dangle: 0.45,
  record: 0.3,
  plain: 0,
}
const outOf = { seat: 0.2, duck: 0.12, crawl: 0.14, lie: 0.22, sit: 0.26, dangle: 0.26, record: 0.26 }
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
  climb: 0.07,
  cling: 0.1,
  slip: 0.09,
}
const brisk = new Set(['push', 'turn', 'touch', 'act', 'crank'])
// From one height to another in one picture: where she comes from is already there.
const sudden = { seat: settling }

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
  talk: (w, h, turns) => as.clipNamed(['nod', 'tell', 'tilt'][turns % 3]),
}
// Her hand goes to these. It is on them in the picture in which they answer, stays with them and lets go.
const handled = new Set([
  'plug',
  'unplug',
  'operate',
  'light',
  'found',
  'read',
  'gear',
  'bell',
  'locked',
])
const touch = handling(0.42)
const tried = handling(0.6, 0.75)
// With a fork, a lens or a bottle of ink in it, it stays as long as that is seen.
const played = handling(0.75, 0.8)
// On the old trails these have their own gesture already.
const known = new Set(['operate', 'locked', 'light'])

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
  let before = {}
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
  function gesture(g, h, event, still) {
    const w = g.wild
    const asked = h.act !== before.act && h.act && as.clipNamed(h.act.name)
    const shaken = w?.shake > (before.shake ?? 0) + 0.05 && as.clipNamed('startle')
    const turned = !!h.turned !== before.turned && as.clipNamed('turn')
    // What E did just now, also when it is hers and gone from where it was.
    const did = w?.handled !== before.handled ? w?.handled : null
    // Whoever hands her something to carry has not made her set anything down.
    const given = event === 'drop' && !before.carried
    before = {
      act: h.act,
      shake: w?.shake ?? 0,
      turned: !!h.turned,
      handled: w?.handled,
      carried: w?.carried,
    }
    const own = g.land || !known.has(event)
    const it = did?.it ?? (event ? w?.target(h)?.it : null)
    const hand = event === 'locked' ? tried : it?.shows?.until > w?.time ? played : touch
    const answer =
      own &&
      (h.ride?.stance === 'gift' && did
        ? lifting(cellOf(h, ...h.ride.from), 0.8)
        : handled.has(event) || given
          ? (it || event !== 'found') && hand
          : answers[event]?.(w, h, turns))
    // What stays where it is she reads there, with a hand on it.
    if (event === 'read') h.reads = did && !did.hers ? did.it : null
    else if (!w?.paper) h.reads = null
    const next = answer || turned || asked || shaken
    if (event === 'talk') turns++
    const hands = next === hand
    if (next && (hands || !still)) clip = { ...next, at: clock, it: hands ? it : null, hands }
    if (clip && clock - clip.at >= clip.time) clip = null
    return clip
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

  // On her knees she stays there: only the hand goes to it.
  function lowly(once, next, h) {
    if (!once?.hands || clock - once.at > once.time / 2) return next
    return { ...next, pose: kneeling(next.pose, gripOf(once.it, h)) }
  }

  // Her hand on what she uses. In passing only the hand goes there.
  function handed(once, next, h, u) {
    const to = gripOf(once.it, h)
    // A knock is there and off again.
    if (once.it?.knocks?.length && u > 0.12) to[0] += 3
    const pose = next.pose ?? as.stand()
    if (Math.abs(h.vx) > 6 || !h.ground)
      return u > 0.5 ? next : { ...next, pose: { ...pose, arms: [pose.arms[0], reaching(to).arms[1]] } }
    once.gone ??= wanting(to)
    const now = once.over(pose, u, to, once.gone)
    return { name: 'touch', pose: once.time === tried.time ? refused(now, u) : now }
  }

  function choose(g, h, event, still) {
    const w = g.wild
    const once = gesture(g, h, event, still)
    if (h.ride?.stance === 'gift') {
      const pose = postured.standing(still)
      return { name: 'act', pose: once?.over ? once.over(pose, (clock - once.at) / once.time) : pose }
    }
    if (h.ride) return postured.aboard(w, h, still)
    if (h.hold) return postured.held(w, h, still)
    if (h.swimming) return postured.afloat(w, h, still)
    if (h.low) return lowly(once, postured.low(w, h, still, last.name), h)
    if (h.sliding && h.ground && Math.abs(h.vx) > 40) return postured.slide(h, still)
    if (h.climbing) return { ...plain, at: onRails }
    if (h.gliding && !h.ground) return postured.gliding(still)
    const next = afoot(w, h, still)
    if (!once) return h.reads ? { name: 'touch', pose: reaching(gripOf(h.reads, h)) } : next
    const u = (clock - once.at) / once.time
    if (once.hands) return handed(once, next, h, u)
    if (once.over) return { ...next, name: 'act', pose: once.over(next.pose ?? as.stand(), u) }
    const moving = Math.abs(h.vx) > 6 || !h.ground
    if (!moving && once.keys) return { name: 'clip', pose: as.during(once, u) }
    // Coming to a stop she still says it, on her way she does not.
    if (!h.ground || Math.abs(h.vx) > 90) clip = null
    return next
  }

  // Under a cloak or a coat her finished pictures give way to a pose of the same kind.
  function clothed(next, h, still) {
    return h.wears ? { ...next, pose: dressed(next.pose ?? poseLike(h, still), h.wears) } : next
  }
  function poseLike(h, still) {
    return h.climbing ? postured.climb(h.y, still).pose : postured.standing(still)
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
    'cling',
    'slip',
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
      from = sudden[next.name]?.down() ?? sudden[last.name]?.up() ?? shape ?? as.stand()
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
    const pose = next.pose ?? poseLike(h, false)
    const [rise, sway] = hair[at]
    return { ...next, pose: { ...pose, rise, sway: (pose.sway ?? 0) + sway } }
  }

  // Air that moves takes her hair along while she stands or sits. In a gust it goes to and fro, slowly.
  function blown(next, h, w, now) {
    const calm = !w || !h.ground || h.ride || h.hold || h.against || Math.abs(h.vx) > 1
    const air = calm ? 0 : windAt(w, h.x, h.y - 26)
    const strong = Math.abs(air)
    if (strong < 90 || (next.name !== 'sit' && next.name !== 'stand' && next.name !== 'plain'))
      return next
    const wave = now.still || S(clock * 6) < 0.2 ? 0 : 1
    const far = Math.min(4, R(strong / 95) + (strong > 210 ? 2 * wave : wave))
    const pose = next.pose ?? poseLike(h, now.still)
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
    postured.follow(h, dt, still)
  }

  /**
   * Her picture now. `base` is her ordinary frame and comes back as it is where nothing else applies.
   * `exit` is the door she goes through.
   * @param {{ dt: number, time: number, still: boolean, away: boolean, exit?: any }} now
   */
  return (base, g, h, event, now) => {
    const { dt, still, away, exit } = now
    if (exit && g.started) {
      owner = null
      const { pose } = clothed({ pose: doorway(exit) }, h, still)
      shown.set(h, placesOf(pose, null))
      return drawn(pose)
    }
    if (owner !== g || away || !g.started) {
      owner = g
      path.length = 0
      last = plain
      shape = clip = null
      before = { act: h.act, turned: !!h.turned, shake: 0, handled: g.wild?.handled }
      aired = Infinity
      walks.clear(h)
      loose.clear()
      shown.set(h, atRest)
      return base
    }
    clock += dt
    aired = !!h.turned !== before.turned && !h.ride ? 0 : aired + dt
    if (g.wild?.rewinding) {
      const frame = wind(h)
      if (!frame) return base
      shown.set(h, frame.at)
      return frame.image ?? drawn(frame.pose)
    }
    follow(g.wild, h, dt, still)
    const next = after(pass(clothed(choose(g, h, event, still), h, still), dt, still), still)
    shape = next.pose ?? null
    const { pose, image } = trailing(blown(next, h, g.wild, now), h, now)
    const at = next.pose ? placesOf(next.pose, still ? null : loose) : next.at
    const frame = { name: next.name, pose, image: pose ? null : (image ?? base), at }
    record(h, frame)
    shown.set(h, at)
    return portrait(h, frame.image ?? drawn(frame.pose), dt, still)
  }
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
