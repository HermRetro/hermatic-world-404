import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink } from '../../../art/brush.js'
import { boxFits } from '../../kit/boxes.js'
import { topOf } from '../../kit/tiles.js'
import { loose } from '../../kit/parts/creatures/mouths.js'
import { steady } from '../../kit/parts/loads/holders.js'
import { track, footAt } from '../../kit/parts/rides/path.js'
import { lined } from '../../kit/parts/rides/way.js'
import { bark, buried } from './bark.js'
import { breathOf } from './breath.js'
import { smallLip } from './lips.js'

const R = Math.round
// How far the middle of a small root lies over the line it is laid along.
const middle = 9
const pace = 320
const shortest = 0.8
// So long something may stay in there before it goes back to where it came from.
const patience = 12
// What a grey mouth can still draw in.
const breeze = 0.25
const spit = 150

const facing = (end) => (end.face === 'side' ? [end.out, 0] : end.face === 'roof' ? [0, 1] : [0, 0])

/** Where the two mouths are: `x, y` the foot of each, `u, v` the middle of its opening. */
function mouthsOf(it, w) {
  const base = { x: it.homeX, y: topOf(it.row + 1) }
  const points = it.to.map(([c, r, bend]) => ({
    x: base.x + 16 * c,
    y: base.y + 16 * r,
    bend: bend && bend * 16,
  }))
  const places = [{ x: it.homeX, y: it.homeY }, points.at(-1)]
  const mouths = it.ends.map((end, which) => {
    const { x, y } = places[which]
    const foot = end.face === 'front' ? (footAt(w, x, y) ?? y) : y
    const [a, b] = facing(end)
    return { ...end, which, x, y: foot, u: x + 8 * a, v: b ? foot : foot - middle }
  })
  return { mouths, points: [mouths[0], ...points.slice(0, -1), mouths[1]] }
}

/** No root grows straight: the line sways to and fro, and comes back to its mouths. */
function grown(points) {
  const line = track(points)
  const { length } = line
  const list = []
  for (let s = 0; s < length; s += 12) {
    const { x, y, tx, ty } = line.at(s)
    const free = Math.min(1, s / 60, (length - s) / 60)
    const sway = free * (4 * Math.sin((x + y) * 0.021) + 2.5 * Math.sin((x - y) * 0.053))
    list.push({ x: x - ty * sway, y: y + tx * sway, bend: 0 })
  }
  return track([...list, { ...points.at(-1), bend: 0 }])
}

const fits = (one) => !!one.kind.shapes && one.w <= 16 && one.h <= 16
const other = (it, end) => it.mouths[1 - end.which]

/** Whether this mouth would take something now. Grey ones take only what is light, and only as he breathes in. */
function takes(it, w, one) {
  if (it.inside || it.vine || one.still || !w.meets(it) || !fits(one)) return false
  if (!it.grey) return true
  return one.weight <= breeze && breathOf(w)?.way === 1
}

// What is light lies in the draught of a grey mouth, and is there before the breath is over.
function tug(it, w) {
  for (const one of w.awake) {
    if (one.what === undefined || !loose(w, one) || !takes(it, w, one)) continue
    const end = it.mouths.find(({ u, y }) => Math.abs(one.x - u) < 48 && Math.abs(one.y - y) < 12)
    if (end) one.vx = 60 * Math.sign(end.u - one.x)
  }
}

function before(end, one) {
  const [a, b] = facing(end)
  const [u, v] = [one.x - end.u - 5 * a, one.y - one.h / 2 - end.v - 5 * b]
  return Math.abs(u) <= (a ? 9 : 13) && Math.abs(v) <= 13
}

/** Takes something in at one of its mouths. From there on it is only a bump. */
export function swallow(it, w, one, end) {
  if (w.carried === one) {
    w.carried = null
    w.hero.carry = false
  }
  if (w.hero.ground === one) w.hero.ground = null
  steady(one)
  one.gone = true
  it.inside = { load: one, way: end.which ? -1 : 1, s: end.which ? it.line.length : 0, age: 0 }
  it.last = null
  end.puffed = w.time
  w.noise('pop', end.u, end.v, { range: 260 })
}

/** Lets out what has come to a mouth, sideways, or says that there is no room for it. */
function letOut(it, w, end, force = 1) {
  const { load: one } = it.inside
  const [a, b] = facing(end)
  one.x = R(end.u + a * (one.w / 2 + 1))
  one.y = R(b ? end.v + one.h + 1 : end.face === 'front' ? end.y : end.v + one.h / 2)
  // On rolling ground its corners would be in the earth, so it comes out a little higher.
  const free = (up) => {
    const y = one.y - up
    return boxFits(w, one, one.x - one.w / 2, y - one.h, one.x + one.w / 2, y)
  }
  const up = [0, 2, 4, 6, 8, 10, 12].find(free)
  if (up === undefined) return false
  one.y -= up
  one.gone = false
  one.asleep = 0
  steady(one)
  one.slipX = one.slipY = 0
  one.loose = 1
  one.vx = b ? 0 : end.out * (a ? 110 : spit) * force * (it.grey ? 0.4 : 1)
  one.vy = b ? 60 : -70 * (force - 1)
  it.inside = null
  it.last = { one, end }
  end.puffed = w.time
  w.call('pop', end.u, end.v, end.thing, 200)
  it.gets?.(it, w, one, end)
  return true
}

function move(it, w, dt) {
  const { inside, line } = it
  const { way, load: one } = inside
  inside.age += dt
  const long = Math.max(shortest, it.takes ?? line.length / pace)
  inside.s = clamp(inside.s + (way * dt * line.length) / long, 0, line.length)
  crumbs(it, w)
  // Somebody who sees it go in sees it come out.
  const end = it.mouths[way > 0 ? 1 : 0]
  const place = line.at(inside.s)
  if (!it.takes && Math.abs(end.x - other(it, end).x) + Math.abs(end.y - other(it, end).y) > 300)
    if (Math.hypot(w.hero.x - other(it, end).x, w.hero.y - other(it, end).y) < 200)
      w.glance(place.x, place.y, 0.7)
  if (inside.s > 0 && inside.s < line.length) return
  if (it.grey && breathOf(w)?.way !== -1) return
  if (letOut(it, w, end) || inside.age < patience) return
  // Nothing will ever come of this. Back to where it went in, and if that is shut as well, home.
  it.twitched = w.time
  if (!inside.back) return void Object.assign(inside, { way: -way, age: 0, back: true })
  one.gone = false
  it.inside = null
  w.begin(one)
}

// Where it runs through a roof, earth trickles out as it passes.
function crumbs(it, w) {
  if (w.reduced || w.ticks % 9) return
  const { x, y } = it.line.at(it.inside.s)
  if (!buried(w, x, y - middle)) return
  for (let v = 0; v < 40; v += 4)
    if (!w.plane.filled(R(x), R(y) + v, R(y) + v + 1))
      return void w.puff({ x, y: y + v + 2, count: 1, spread: 8, gravity: 260, life: 0.6, colors: ['#7a3f49', '#c57351'] }) // prettier-ignore
}

// It takes just as long for an echo to come out as it would for a parcel.
// There is no guessing which of two mouths will deliver the stone.
function knock({root,end},w) {
  root.echo={end, at:w.time}
  end.puffed=w.time
  w.noise('knock',end.u,end.v)
  if (w.hero.ground && !w.hero.vx) {
    const far=other(root,end)
    w.glance(far.u,far.v,1.8)
  }
}

function answer(it,w) {
  const {end,at}=it.echo
  if(w.time-at<(it.takes ?? Math.max(shortest,it.line.length/pace)))return
  const far=other(it,end)
  it.echo=null
  far.puffed=w.time
  w.call('knock',far.u,far.v,far.thing,144)
}

const ear = {
  touchedBy: { bobbin: knock, fork: knock },
  acceptsTool: ({root},w)=>w.meets(root)&&!root.inside&&!root.vine,
  always: true,
  layer: -2,
  reach: 12,
  prompt: () => null,
  wants: ({ root, end }, w, one) => (takes(root, w, one) ? 'Put in' : null),
  use({ root, end }, w) {
    swallow(root, w, w.carried, end)
    return 'drop'
  },
  // What is called into it is called out of it at the other end.
  hear({ root, end }, w, call) {
    if (call.by?.root === root || call.name === 'pop' || w.time - root.said < 0.4) return
    if (Math.hypot(call.x - end.u, call.y - end.v) > 48) return
    root.said = w.time
    const far = other(root, end)
    w.call(call.name, far.u, far.v, far.thing, R(call.range * 0.6), { after: call })
  },
  paint({ root, end }, b, w) {
    const since = w.time - (end.puffed ?? -9)
    const swell = since < 0.25 ? 1 : 0
    const shake = w.time - (root.twitched ?? -9) < 0.4 && !w.reduced ? (w.ticks >> 3) % 2 : 0
    const breath = breathOf(w)
    smallLip(b, end, { swell, shake, felt: root.grey ? (breath?.way ?? 0) : null })
  },
}

const kind = {
  always: true,
  layer: -3,
  start(it, w) {
    for (const part of it.parts ?? []) w.remove(part)
    const { mouths, points } = mouthsOf(it, w)
    it.mouths = mouths
    it.line = grown(points)
    it.halts = []
    it.inside = it.vine = it.last = it.echo = null
    it.said = it.twitched = -9
    const { left, right, top, bottom } = it.line
    const way = lined({ track: bark({ middle, thick: 6 }) }, it, w).back
    it.parts = [
      w.add(it.land, {
        kind: way,
        x: (left + right) / 2,
        y: bottom,
        w: right - left + 80,
        h: bottom - top + 80,
      }),
    ]
    for (const end of mouths) {
      end.thing = w.add(it.land, { kind: ear, x: end.u, y: end.y, w: 16, h: 18, root: it, end })
      it.parts.push(end.thing)
    }
  },
  step(it, w, dt) {
    if (it.echo) answer(it,w)
    if (it.inside) move(it, w, dt)
    // What somebody gave her lies `still` until she has had it in her hands.
    if (w.carried?.still) w.carried.still = false
    const { last } = it
    if (last && (last.one.gone || !before(last.end, last.one))) it.last = null
    if (it.inside || w.ticks % 3) return
    if (it.grey) tug(it, w)
    for (const one of w.awake)
      if (one.what !== undefined && one !== it.last?.one && loose(w, one) && takes(it, w, one))
        for (const end of it.mouths) if (before(end, one)) return swallow(it, w, one, end)
  },
  paint(it, b, w) {
    if(it.echo&&!it.inside&&!it.vine){
      const {end,at}=it.echo
      const u=Math.min(1,(w.time-at)/(it.takes ?? Math.max(shortest,it.line.length/pace)))
      if(w.reduced)glow(it,b,w,(end.which?1-u:u)*it.line.length)
      else {
        const {x,y}=it.line.at((end.which?1-u:u)*it.line.length)
        if (!buried(w,x,y-middle)) b.disk('#fff3bb',R(x),R(y)-middle,4,2)
      }
    }
    const { s } = it.inside ?? it.vine ?? {}
    if (s === undefined || s < 8 || s > it.line.length - 8) return
    if (w.reduced) return glow(it, b, w, s)
    bump(it, b, w, s)
  },
}

/** Something under the bark, or under the earth where the root runs through it, `s` pixels from the first mouth. */
export function bump(it, b, w, s) {
  const at = it.line.at(s)
  const [x, y] = [R(at.x), R(at.y) - middle]
  if (buried(w, x, y)) {
    // The earth over it heaves and settles again.
    b.disk('#5a2f4c', x, y, 13, 10)
    b.disk('#7a3f49', x, y - 1, 9, 7)
    b.disk('#9f514b', x, y - 3, 5, 3)
    return
  }
  b.disk(ink, x, y, 13, 11)
  b.disk('#7b4442', x, y, 11, 9)
  b.disk('#a65d4a', x - 1, y - 2, 9, 6)
  b.disk('#ffcc87', x - 1, y - 6, 5, 1)
}

/** The same without anything that moves: the stretch of root it is in turns pale, piece by piece. */
function glow(it, b, w, s) {
  const piece = 48
  const from = Math.floor(s / piece) * piece
  for (let n = from; n < from + piece; n += 6) {
    const { x, y } = it.line.at(Math.min(n, it.line.length))
    b.disk('#d08a5c', x, y - middle, 4, 4)
  }
}

/**
 * A small root: whatever is loose at one of its mouths and no larger than a square goes in, runs along it as a
 * bump and comes out at the other. One thing at a time. It is set down in the square of its first mouth.
 *
 * - `to` squares from there, `[[c, r, bend], ...]`, the last one is the square of the other mouth
 * - `ends` how the two mouths sit: `{ face: 'front', out: 1 }` in the wall behind, over a floor, and what comes
 *   out goes to the right; `{ face: 'side', out: -1 }` sticks out of rock to the left; `{ face: 'roof' }` opens
 *   downwards. The square of the last two is one of rock
 * - `takes` seconds from end to end, by itself what the way needs at 320 px/s
 * - `grey` it lies on his breath: in goes only what weighs 0.25 at most, and only while he breathes in; it
 *   comes out while he breathes out
 * - `inner(x, y)` true where it runs inside a larger root
 * - `gets(it, w, load, end)` whenever something has come out
 * @param {{ to: number[][], ends: { face: string, out?: number }[], [more: string]: any }} options
 */
export const root = ({ to, ends, ...more }) => ({
  kind,
  to,
  ends,
  w: 18,
  h: 20,
  free: ends[0].face !== 'front',
  ...more,
})

/** The mouth of a root whose opening is near a place, as `{ root, end }`, or undefined. */
export function mouthNear(land, x, y, reach = 14) {
  for (const it of land.things)
    if (it.kind === kind)
      for (const end of it.mouths)
        if (Math.abs(end.u - x) <= reach && Math.abs(end.v - y) <= reach) return { root: it, end }
}

/** Every root blows at once. What was in one flies out where it was going. */
export function sneezeAll(land, w) {
  for (const it of land.things) {
    if (it.kind !== kind) continue
    if (it.inside && !letOut(it, w, it.mouths[it.inside.way > 0 ? 1 : 0], 2)) it.inside.s = 0
    for (const end of it.mouths) {
      end.puffed = w.time
      if (Math.abs(end.u - w.hero.x) > 700 || Math.abs(end.v - w.hero.y) > 500) continue
      w.puff({ x: end.u, y: end.v, vx: (end.out ?? 0) * 70, spread: 60, count: 10, life: 0.9, colors: ['#d08a5c', '#fff3bb', '#7b4442'] }) // prettier-ignore
    }
  }
}
