import { floorAt } from '../../../../trails/atlas.js'
import { size, topOf } from '../../tiles.js'
import { entrust, release } from '../loads/load.js'
import { advance, callOut, clatter, farEnd, loadOf, send, settle, summon, topSpeed } from './motion.js'
import { track, footAt } from './path.js'
import { board } from './trip.js'
import { lined } from './way.js'
import { renamed } from '../../renamed.js'
import { prompts } from '../../../words.js'

export { board, summon }

// A ride is a thing in the world that carries her along a line, through the
// space in between. It always waits where it was left and comes when called.
//
// Every line is written as the places her feet could stand: from the floor at
// one end to the floor at the other. What hangs, floats or flies draws its rope
// above that line by itself.
function endOf(w, { x, y, trail }) {
  x = Math.round(x)
  y = Math.round(trail === undefined ? y : floorAt(x, trail))
  return { x, y: footAt(w, x, y) ?? y }
}

function plan(it, w) {
  const home = { x: it.homeX, y: it.homeY }
  const from = endOf(w, it.from ?? home)
  // Squares are counted from the square the ride was put in, not from its painted floor.
  const base = it.from || it.row === undefined ? from : { x: it.homeX, y: topOf(it.row + 1) }
  const place = (p) =>
    Array.isArray(p)
      ? { x: base.x + p[0] * size, y: base.y + p[1] * size, bend: p[2] && p[2] * size }
      : p.trail !== undefined
        ? { x: p.x, y: floorAt(p.x, p.trail) }
        : p
  const listed = Array.isArray(it.to) && typeof it.to[0] !== 'number' ? it.to : [it.to]
  const points = listed.map(place)
  const to = endOf(w, points.pop())
  return { ends: [from, to], points: [from, ...points, to], place }
}

/**
 * Makes a ride out of a drawing and a few habits. Use it for a vehicle of your own:
 *
 *   const sled = ride({ w: 40, h: 20, word: 'Sled', stance: 'sit', paint(it, b, w, t) { ... } })
 *   things: { a: sled({ to: [[12, 4], [30, 9]] }) }
 *
 * The drawing stands with the middle of its foot at `it.x, it.y`. While it runs, `it.v` is its
 * speed, `it.way` 1 or -1, `it.travel` every pixel it has gone, `it.tx, it.ty` the direction of
 * the line, `it.trip` her journey or null, `it.jolt` counts down after a knock.
 *
 * @param {{
 *   w: number, h: number, reach?: number, word?: string | Function, call?: string, stance?: string,
 *   seat?: { x?: number, y: number }, deck?: { half: number, up: number },
 *   brisk?: number, even?: boolean, pull?: number, sag?: number | Function, bore?: { w: number, h: number, x?: number, open?: boolean, look?: any } | null,
 *   oneway?: boolean, lingers?: number, twin?: boolean, bare?: boolean, up?: string, clings?: boolean, rooted?: boolean, hidden?: boolean, atop?: boolean, layer?: number,
 *   calls?: string | { name: string, every?: number, range?: number },
 *   run?: string | Function, stuck?: Function, stride?: number, toot?: string, ring?: string,
 *   start?: Function, step?: Function, aboard?: Function, pace?: Function, depart?: Function,
 *   arrive?: Function, lay?: Function, paint?: Function, near?: Function, light?: Function,
 *   track?: Function, live?: Function, front?: Function, post?: Function, ledge?: Function,
 *   hands?: Function, turns?: Function,
 * }} art
 * - `reach` how far beside it she may stand to get in, 12 if nothing is said
 * - `word` and `call` what the use button says when it is here and when it is away
 * - `seat` where her feet are in it, `stance` how she holds herself
 * - `hands(it, h)` where both her hands are on it as `[x, y]`, the near one first, for the stance 'crank';
 *   without it `turns(it)` how often her oar has gone round
 * - `deck` a floor that crates and others may ride on: half its width, height over the line
 * - `brisk` how fast compared to others, `pull` how much a slope matters
 * - `bore` how wide and high the way is that it cuts through rock; null when it never does;
 *   with `open` there is no trapdoor in the floor above it; `look` is what it is dug through, `materials` and
 *   `back` as in the look of a land; `bare` without timber
 * - `sag` how far the line hangs through in pixels, below 0 it is an arch; may be `(points) => pixels`
 * - `oneway` runs only from the first end to the second, and goes back alone after `lingers` seconds (1.5);
 *   `clings` jumping does not let go
 *   (`up` is the word for climbing it again), `twin` a counterweight runs the other way
 * - `rooted` nothing moves but her, so it is always at both ends (a pole)
 * - `hidden` she cannot be seen while it runs, `atop` it stands before the old doors and arches of the road
 * - `run` a sound made every `stride` pixels (or `(it) => sound`), `toot` what E calls out on the way,
 *   `ring` the call
 * - `calls` what it calls out for creatures, listening things and points to hear, whenever it leaves
 *   and whenever it stops: a name, or `{ name, every, range }` to call every so many pixels as well
 * - `stuck(it, w)` true while it cannot run: a boat without water
 * - `aboard(it, w, h, input, dt)` every step she rides, `pace(it, w, h, input)` a factor on the speed
 * - `lay(it, w, points)` changes the line, `track(b, it, from, to, w)` draws what lies along it once
 * - `live(it, b, w, t)` draws what moves along it, `front(b, it, from, to, w)` what covers the vehicle
 * - `post(b, end, it, w, t)` draws what stands at an end, `ledge(b, halt, it, w, t)` what stands at a halfway
 *   instead of a post with a lamp
 * - whatever `aboard` puts into `it.trip.stopAt`, one of `it.halts`, is where it stops and lets her off
 *
 * Every ride made this way takes these options:
 * - `to` where it goes: `[squares right, squares down]`, or a list of such points (a third number
 *   rounds the corner by so many squares), `{ x, y }` in world pixels or `{ trail, x }` on an old trail
 * - `from` where it starts, when that is not where the thing stands: `{ x, y }` or `{ trail, x }`
 * - `far` true when it waits at the other end at first
 * - `when` signals it waits for; until then it is stuck
 * - `halfway` a ledge on the way, `[squares right, squares down]`: it slows there the first time, a lamp
 *   lights, and a jump carries her over. From there she can call it again. As `{ x, y, when }` it is only
 *   there once its signals are on
 * - `held` a signal: until then it stays at its first end and does not come when called. It is on for good as
 *   soon as she has set out from there
 * - `sets` a signal that stays on once she has ridden from one end to the other
 * - `into` the name of the land its far end lies in, when that is another one: it stops on the way until
 *   that land has arrived, and turns back if it does not come
 * - `bore` false draws no tunnel, `(x, y) => bool` says where there is rock
 * - `concealed` the ways in do not answer until the ride's `when` holds
 * - `brisk` a factor on its speed
 * - `even` it keeps that speed whether she pushes or not; without a key a ride goes at 0.6 of it otherwise
 * - `calls` as above, for this one alone; false keeps it silent
 */
export function ride(art) {
  const paint = art.paint && ((it, b, w, t) => drawn(it, w, () => art.paint(it, b, w, t)))
  const kind = {
    always: true,
    layer: art.layer ?? 0,
    start: (it, w) => start(art, it, w),
    step: (it, w, dt) => step(art, it, w, dt),
    box(it) {
      if (!art.deck || it.shed > 0) return null
      const x = Math.round(it.x)
      const top = Math.round(it.y) - art.deck.up
      return { left: x - art.deck.half, right: x + art.deck.half, top, bottom: top + 4, ledge: true }
    },
    light: art.light,
    [art.atop ? 'atop' : 'paint']: paint,
    shaded: true,
    near: art.near && ((it, b, w, t) => drawn(it, w, () => art.near(it, b, w, t))),
  }
  return (options) => {
    renamed('ride', options, { speed: 'brisk' })
    return { kind, w: art.w, h: art.h, even: art.even, ...options }
  }
}

function start(art, it, w) {
  for (const part of it.parts ?? []) w.remove(part)
  untie(it, w)
  const { ends, points, place } = plan(it, w)
  it.art = art
  it.ends = ends
  const way = art.lay?.(it, w, points) ?? points
  it.line = track(way, it.sag ?? (typeof art.sag === 'function' ? art.sag(way) : art.sag))
  const { line } = it
  ends[0].s = 0
  ends[1].s = line.length
  const listed = it.halfway === undefined ? [] : [it.halfway]
  it.halts = listed.map(place).map((p) => {
    const end = endOf(w, p)
    return { ...end, s: line.near(p.x, p.y), id: it.id + ':halfway', when: p.when ?? [] }
  })
  it.fast = topSpeed(line.length) * (art.brisk ?? 1) * (it.brisk ?? 1)
  it.s = it.far ? line.length : 0
  it.way = it.far ? -1 : 1
  it.v = it.travel = it.jolt = it.shed = it.dx = it.dy = it.away = it.beat = 0
  it.called = 0
  it.trip = it.bound = null
  it.read = w.lands.size
  it.within = within(it, w)
  settle(it)
  widen(it.land, line)
  const middle = { x: (line.left + line.right) / 2, y: line.bottom, ride: it, free: true }
  const area = { w: line.right - line.left + 200, h: line.bottom - line.top + 200 }
  const { back, front } = lined(art, it, w)
  it.parts = [w.add(it.land, { kind: back, ...middle, ...area })]
  if (front) it.parts.push(w.add(it.land, { kind: front, ...middle, ...area }))
  for (const [which, end] of [...ends, ...it.halts].entries()) {
    const { x, y, s, when = [] } = end
    it.parts.push(
      w.add(it.land, {
        kind: stop,
        ...{ x, y, s, when, w: Math.max(28, art.w), h: 40, ride: it, which },
        reach: art.reach,
      }),
    )
  }
  art.start?.(it, w)
}

const within = (it, w) => it.ends.map(({ x, y }) => w.plane.landAt(x, y - 8)?.id).join()

// A line may end in a land that arrives after it. Then it is laid again, on the true floor there.
function replan(art, it, w) {
  it.read = w.lands.size
  if (it.within === within(it, w)) return
  const far = farEnd(it)
  start(art, it, w)
  if (!far) return
  it.s = it.line.length
  it.way = -1
  settle(it)
}

// A land wakes for its rides too, however far they reach.
export function widen(land, line) {
  const a = (land.around ??= { left: land.left, top: land.top, right: land.right, bottom: land.bottom })
  a.left = Math.min(a.left, line.left)
  a.right = Math.max(a.right, line.right)
  a.top = Math.min(a.top, line.top)
  a.bottom = Math.max(a.bottom, line.bottom)
}

const waits = (it, s) => it.art.rooted || (!it.trip && it.bound === null && Math.abs(it.s - s) < 1)
const stuck = (it, w) => !w.meets(it) || !!it.art.stuck?.(it, w)
// It stands at its first end and nobody sends it from there.
const withheld = (it, w, which) => !!it.held && which !== 0 && !w.on(it.land, it.held)

function step(art, it, w, dt) {
  it.jolt = Math.max(0, it.jolt - dt)
  it.shed = Math.max(0, it.shed - dt)
  it.away += dt
  // Whatever took her out of it, it rolls on to the nearest end by itself.
  if (it.trip && w.hero.ride !== it.trip) {
    it.trip = null
    summon(it, farEnd(it))
  }
  if (it.bound !== null) {
    if (it.leaving) callOut(it, w)
    it.leaving = false
    it.way = Math.sign(it.bound - it.s) || it.way
    const hurry = it.hurry ? it.fast : Math.max(it.fast, it.line.length / 1.5)
    if (advance(it, dt, hurry, hurry * 3, it.bound)) {
      it.bound = null
      it.hurry = false
      it.v = it.away = 0
      it.jolt = 0.25
      // Ready to go where there is still some way left.
      if (it.s < 1 || it.s > it.line.length - 1) it.way = it.s < 1 ? 1 : -1
      art.arrive?.(it, w, null)
      callOut(it, w)
      w.noise('settle', it.x, it.y)
    }
    clatter(art, it, w)
    // She landed on it again, or stood on it when it left, and it is getting tight.
    const held = w.hero.ground === it
    if (!settle(it, w) && held) board(it, w, w.hero, null)
  } else if (!it.trip) {
    if (it.read !== w.lands.size) replan(art, it, w)
    if (art.oneway && it.s > 0 && it.away > (art.lingers ?? 1.5) && !art.rooted) summon(it, 0)
    else settle(it, w)
  }
  if (art.deck) {
    const moving = it.bound !== null || it.trip?.phase === 'go'
    if (moving && !it.straps) tie(it, w)
    else if (!moving && it.straps) untie(it, w)
  }
  art.step?.(it, w, dt)
}

// The way goes through rock, where a load would be pushed out of its seat.
// So everything on the floor is tied down for as long as the ride moves.
const strap = { seat: ({ ride, dx, dy }) => [Math.round(ride.x) + dx, Math.round(ride.y) + dy] }

function tie(it, w) {
  it.straps = w.awake
    .filter((one) => one.weight !== undefined && one !== it && w.rests(one, it))
    .map((one) => {
      const dx = one.x - Math.round(it.x)
      const dy = one.y - Math.round(it.y)
      const holder = { kind: strap, land: it.land, ride: it, dx, dy, has: null }
      entrust(w, one, holder)
      return holder
    })
}

function untie(it, w) {
  for (const holder of it.straps ?? []) {
    const one = holder.has
    if (!one) continue
    ;[one.x, one.y] = strap.seat(holder)
    release(w, one)
  }
  it.straps = null
}

// While she is wound back, her ride is wound back with her.
function drawn(it, w, paint) {
  if (!w.rewinding || !it.trip) return paint()
  const { x, y, tx, ty } = it
  const at = it.line.at(it.line.near(w.hero.x, w.hero.y))
  Object.assign(it, at)
  paint()
  Object.assign(it, { x, y, tx, ty })
}

// Some of those that only run down can be climbed again: always, or once a signal is on.
const climbable = (it, w) => it.back === true || (it.back !== undefined && w.meets(it, it.back))

// Up held at a mouth of the old road means the ride on every step. Only what comes after a pause is a press.
function pressed(end, w) {
  const fresh = w.time - (end.used ?? -9) > 1
  end.used = w.time
  return fresh
}

// Both ends and every halfway answer: the ride itself when it is there, or the call for it.
const stop = {
  layer: -1,
  reach: 12,
  prompt(end, w) {
    const { ride: it, which, s, when } = end
    const { art } = it
    if (!w.meets(it, when)) return null
    // The obstruction itself is the invitation at this end. Once it is
    // gone the same space can be used for travel.
    if (it.concealed && !w.meets(it)) return null
    if (art.oneway && which === 1) return climbable(it, w) ? art.up : null
    if (stuck(it, w)) return prompts.stuck
    if (waits(it, s))
      return typeof art.word === 'function' ? art.word(it, which) : (art.word ?? prompts.ride)
    return it.trip || it.bound === s ? null : (art.call ?? prompts.call)
  },
  // What she has just put in rides with her. What came along is there to be taken out.
  first(end, w) {
    const { ride: it, s } = end
    const load = waits(it, s) && loadOf(it, w)
    if (!load) return 0
    return load === it.brought ? -20 : 40
  },
  // With something on her head she gets in all the same.
  wants: (end, w) => stop.prompt(end, w),
  use(end, w, h) {
    const { ride: it, which, s } = end
    if (!stuck(it, w) && waits(it, s)) return board(it, w, h, which)
    if (!pressed(end, w)) return null
    if (stuck(it, w)) {
      it.jolt = 0.3
      w.noise('knock', end.x, end.y)
      return 'locked'
    }
    end.rung = w.time
    w.call(it.art.ring ?? 'bell', end.x, end.y - 30, end, 200)
    if (!withheld(it, w, which)) send(it, s)
    return 'operate'
  },
  // Anybody's whistle fetches it as well.
  hear(end, w, { name }) {
    const { ride: it, which, s } = end
    if (withheld(it, w, which)) return
    if (name === 'whistle' && !stuck(it, w) && !waits(it, s) && it.bound === null) send(it, s)
  },
  paint(end, b, w, t) {
    const { art } = end.ride
    if (end.which < 2) art.post?.(b, end, end.ride, w, t)
    else if (w.meets(end.ride, end.when)) art.ledge?.(b, end, end.ride, w, t)
  },
}
