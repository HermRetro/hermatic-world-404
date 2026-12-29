import { holderOf } from '../../kit/parts/loads/load.js'
import { beaten, meshed } from '../look/gear.js'
import { drawArrow, drawWheel } from '../look/wheel.js'
import { middleOf, radius } from './cog.js'

// Wheels that drive each other. Neighbours turn opposite ways, and a ring with an odd number of members is stuck.
// A train knows its own wheels, and takes in every loose one that is where a wheel could be: on a pin, on her
// headphones, on whatever holds one up, or afloat.
const R = Math.round
const near = 6
// She stands less exactly than a pin does.
const nearly = 8
const every = 4

/** All wheels of the land that are held up by something, once for each step. */
function loose(it, w) {
  const { state } = it.land
  if (state.cogs?.tick === w.ticks) return state.cogs.list
  const list = []
  for (const one of w.awake) {
    // Whoever has a wheel of another sort says so: soldiers, a wheel on a belt.
    for (const { x, y, r = radius, firm = true } of one.kind.wheels?.(one, w) ?? [])
      list.push({ x, y, r, thing: one, firm })
    if (one.what !== 'cog' || one.gone || one.broken) continue
    const holder = holderOf(one)
    const afloat = !!one.wet && one.kind.floats
    if (!(holder && (holder.kind.axle || one.pin === holder)) && one !== w.carried && !afloat) continue
    list.push({ ...middleOf(one), r: radius, thing: one, firm: !!holder })
  }
  const print = w.gear.tools.pocket.print
  if (print?.stamp?.what === 'ink-cog') {
    const {y, stamp} = print
    const x = print.x + stamp.dx
    const v = y - stamp.up
    stamp.x = x
    stamp.y = v + radius
    if (list.every(one => Math.hypot(one.x-x, one.y-v)>=one.r+radius-nearly))
      list.push({x,y:v,r:radius,thing:stamp,firm:false})
  }
  state.cogs = { tick: w.ticks, list }
  return list
}

const touch = (a, b) => {
  const off = Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r)
  return off <= (a.firm && b.firm ? near : nearly)
}

/** Which way each wheel goes, beginning with the driver: `[nodes that move, whether they are stuck]`. */
export function follow(nodes, way) {
  const driver = nodes[0]
  const ways = new Map([[driver, way]])
  const from = new Map()
  const line = [driver]
  let stuck = false
  for (const one of line)
    for (const other of nodes) {
      if (other === one || !touch(one, other)) continue
      if (!ways.has(other)) {
        ways.set(other, -ways.get(one))
        from.set(other, one)
        line.push(other)
      } else if (ways.get(other) === ways.get(one)) stuck = true
    }
  return { ways, from, line, stuck }
}

function look(it, w) {
  const far = it.span + 40
  const others = loose(it, w).filter(
    (one) => Math.abs(one.x - it.x) < far && Math.abs(one.y - it.y) < far + 60,
  )
  const nodes = [...it.wheels, ...others]
  const running = it.runs ? it.runs(w, it) : 1
  const { ways, from, line, stuck } = follow(nodes, (running || 1) * it.wheels[0].way)
  const held = stuck || !running
  // Two wheels that were strangers put their teeth between each other.
  for (const one of line) {
    const last = from.get(one)
    const own = one.thing ?? one
    if (!last || own.meshes === (last.thing ?? last)) continue
    own.meshes = last.thing ?? last
    own.turnedBy = meshed(
      { teeth: last.r, phase: (last.thing ?? last).turnedBy },
      one.r,
      Math.atan2(one.y - last.y, one.x - last.x),
    )
  }
  for (const one of it.wheels) {
    if (!ways.has(one)) one.meshes = null
    one.now = held ? 0 : (ways.get(one) ?? 0)
  }
  const inIt = new Set()
  for (const one of others) {
    if (!ways.has(one)) {
      if (one.thing.meshes && !one.thing.drive) one.thing.meshes = null
      continue
    }
    inIt.add(one.thing)
    const at = one.firm ? null : gapAt(it, one)
    one.thing.drive = {
      way: held ? 0 : ways.get(one),
      stuck,
      tries: !!running,
      at,
      until: w.ticks + 2 * every,
    }
  }
  for (const one of inIt)
    if (!it.others.has(one)) {
      w.noise('clack', one.x, one.y - 16)
      const spark = { spread: 40, count: 6, life: 0.35, colors: ['#fff3bb', '#ffcc87'] }
      w.puff({ x: one.x, y: one.y - 16, ...spark })
    }
  it.others = inIt
  if (stuck && running && !(it.stuck && it.running)) w.call('creak', it.x, it.y - it.h / 2, it, 160)
  it.stuck = stuck
  it.held = held
  it.running = running
}

/** The empty place a loose wheel fills, to draw it there. */
const gapAt = (it, { x, y }) => it.gaps.find((one) => Math.hypot(one.x - x, one.y - y) < 13) ?? null

/** Which way the wheel of this name goes now: 1 right, -1 left, 0 still. */
export const wayOf = (it, name) => it.wheels.find((one) => one.name === name)?.now ?? 0

const kind = {
  layer: -2,
  start(it, w) {
    const own = it.plan.map(([dx, up, r, more], n) => ({
      ...more,
      x: it.x + dx,
      y: it.y - up,
      r,
      firm: true,
      way: n ? 0 : (more?.way ?? 1),
      now: 0,
      turnedBy: 0,
      meshes: null,
    }))
    it.wheels = own
    it.gaps = (it.open ?? []).map(([dx, up]) => ({ x: it.x + dx, y: it.y - up }))
    it.others = new Set()
    it.stuck = it.held = false
    it.span = Math.max(...it.plan.map(([dx]) => Math.abs(dx)))
    it.beaten = beaten(w)
    it.second = Math.floor(w.time)
    it.begun?.(it, w)
  },
  step(it, w, dt) {
    if (w.ticks % every === 0) look(it, w)
    const now = beaten(w)
    // Somebody who drives it may be faster than the beat.
    const gone = it.speed ? it.speed(w, it) * dt : now - it.beaten
    for (const one of it.wheels) one.turnedBy += one.now * gone
    if (it.speed) for (const one of it.others) if (one.drive) one.drive.gone = gone
    it.beaten = now
    const second = Math.floor(w.time)
    const last = it.ends ? wayOf(it, it.ends) : 0
    if (second !== it.second) {
      it.second = second
      const [x, y] = [it.x, it.y - it.h / 2]
      if (it.stuck && it.running) w.noise('creak', x, y, { volume: 0.35, pitch: 1.6, range: 260 })
      else if (it.others.size && !it.held)
        w.noise(second % 2 ? 'tick' : 'tock', x, y, { volume: 0.7, range: 320 })
      it.beats?.(it, w, last)
    }
    it.works?.(it, w, last, dt)
  },
  paint(it, b, w) {
    for (const [c0, u0, c1, u1] of it.bars ?? []) {
      const [x0, y0, x1, y1] = [it.x + c0, it.y - u0, it.x + c1, it.y - u1].map(R)
      b.line('#17101c', x0, y0, x1, y1, 7)
      b.line('#4a2836', x0, y0, x1, y1, 5)
      b.line('#85494a', x0, y0 - 1, x1, y1 - 1, 1)
    }
    const shiver = it.stuck && it.running && !w.reduced && w.time % 1 < 0.12 ? 1 : 0
    for (const one of it.wheels)
      if (!one.hidden)
        drawWheel(b, one.x + shiver, one.y, {
          r: one.r,
          tone: one.tone ?? 'dark',
          turned: R(one.turnedBy),
          lean: one.now,
        })
    if (it.stuck && it.running) {
      // An odd loop punches the two faces against one another. Show the
      // two opposed teeth on the *actual* locked wheel even at rest.
      for(const one of it.others) if (one.ribbon) {
        const x=R(one.x)
        const y=R(one.y)-16
        for(const side of [-1,1]) {
          b.line('#17101c',x+side*21,y-5,x+side*15,y,4)
          b.line('#ffbb74',x+side*21,y-5,x+side*15,y,2)
          b.line('#ffbb74',x+side*21,y+5,x+side*15,y,2)
        }
      }
    }
    if (it.plate) drawArrow(b, it.x + it.plate[0], it.y - it.plate[1], lastLean(it), it.plate[2])
    it.adorn?.(it, b, w)
  },
}
const lastLean = (it) => wayOf(it, it.ends)

/**
 * A train. It stands on a floor, and all its places are `[pixels right, pixels above that floor]`.
 *
 * - `plan` its fixed wheels as `[dx, up, radius, { name, tone, way, hidden }]`; the first drives, `way` 1 is right,
 *   `hidden` one that something else draws
 * - `open` places where a loose wheel belongs, only to draw one there that is nearly right
 * - `ends` the name of the wheel that does the work, `plate` `[dx, up, upright]` where its arrow hangs
 * - `works(it, w, way, dt)` every step, `beats(it, w, way)` once a second: `way` is that of the last wheel
 * - `runs(w, it)` 0 while the driver stands, -1 if it goes the other way
 * - `speed(w, it)` quarter teeth a second, for one that does not go by the beat
 * - `bars` `[dx, up, dx, up]` iron on the wall that carries the wheels
 * - `begun(it, w)` when it is set out, `adorn(it, b, w)` draws what else belongs to it
 *
 * `wayOf(train, name)` says which way one of its wheels goes, `it.stuck` whether it is.
 * @param {any} options
 */
export const train = (options) => ({ kind, w: 200, h: 80, free: true, ...options })
