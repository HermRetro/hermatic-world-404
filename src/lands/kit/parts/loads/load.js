import { clamp } from '@hermretro/hermatic-engine/core/math'
import { cream } from '../../../../art/brush.js'
import { crouch, stature } from '../../body.js'
import { sense } from '../../sense.js'
import { boxFits, footOf } from '../../boxes.js'
import { carries, sunk } from './ground.js'
import { arrive, holderOf, rehome, replant, steady } from './holders.js'
import { lent } from './lent.js'
import { imageOf, shapeOf } from './pictures.js'
import { count, heap, rejoin, restack } from './pile.js'
import { balance, roll } from './roll.js'
import { upended } from '../../paint/upended.js'
import { tumble } from './tumble.js'
import { prompts } from '../../../words.js'

export { entrust, hand, holderOf, lay, release } from './holders.js'

const edge = 4
const over = 10
const R = Math.round

// Thrown up, it comes down on her head again if she is there to take it.
function caught(it, w, from, speed) {
  const h = w.hero
  const s = sense(h)
  if (sense(it) !== s || it.loose < 0.2 || speed * s < 40 || it.kind.lifts === false) return false
  if (w.carried || h.hold || h.ride || h.low || h.swimming || w.gear.tools.stick.lit) return false
  const crown = h.y - s * stature
  return Math.abs(it.x - h.x) < 11 && (from - crown) * s <= 2 && (footOf(it) - crown) * s >= 0
}

// What she takes up, from top to bottom, whichever way round she is.
const span = (h) => {
  const head = h.y - sense(h) * (h.low ? crouch : stature)
  return [Math.min(head, h.y), Math.max(head, h.y)]
}
function touching(it, h, deep = 0) {
  const [top, bottom] = span(h)
  return Math.abs(h.x - it.x) < it.w / 2 + (deep ? 0 : 8) && bottom > it.y - it.h + deep && top < it.y
}

// Its way over the ground is heard: what is round rumbles for as long as it rolls, the rest scrapes.
function rub(it, w, dt) {
  const fast = Math.abs(it.vx)
  if (fast < 12 || !it.under || it.wet) return
  const { id, x, y } = it
  if (it.kind.rolls)
    return w.hold('rolling', { id, x, y, pitch: fast / 60, gain: Math.min(1, fast / 160) })
  it.rubbed = (it.rubbed ?? 0) + fast * dt
  if (it.rubbed < 20) return
  it.rubbed = 0
  w.noise(it.slides ?? 'scrape', x, y, { soft: true })
}
const middle = (it, h) => touching(it, h, Math.max(0.01, sunk(it)))

/** Whether it was put where it is, instead of being left behind: on a thing that stays (no pail of a chain), or afloat. */
function put(it) {
  let on = it.under
  while (carries(on) && on.kind.shapes) on = on.under
  return (carries(on) && !on.kind.passes) || (!!it.wet && it.kind.floats)
}

// It is where it was put, and where that went meanwhile.
function stay(it) {
  const { under, placed } = it
  const moves = carries(under) && !under.kind.floor
  it.x = moves ? R(under.x) + it.seatX : placed.x
  it.y = moves ? R(under.y) + it.seatY : placed.y
}

const inUse = (it, w) => it.land.things.includes(it) && (it === w.carried || !!holderOf(it) || put(it))

function face(it, x, y, ctx) {
  const image = imageOf(it.kind.shapes[it.pose ?? 0])
  const left = x - it.w / 2 - edge
  const top = y - it.kind.tall - over
  if (!it.leanA && !it.leanB) return ctx.drawImage(image, left, top)
  // On a slope every two columns stand on their own piece of ground.
  const s = sense(it)
  for (let u = 0; u < image.width; u += 2) {
    const part = clamp((u - edge) / it.w, 0, 1)
    const drop = R(it.leanA + (it.leanB - it.leanA) * part) * s
    ctx.drawImage(image, u, 0, 2, image.height, left + u, top + drop, 2, image.height)
  }
}

// A tug brings a loose thing nearer. Snapping the umbrella sends it the other way.
// Thread cannot steal from a shelf or tear a stone out of a wall.
function toss(it, w, h, tool) {
  if (it.stuck || it.broken || holderOf(it) || !it.kind.lifts || it === h.ground) return 'locked'
  const pull = tool === 'bobbin'
  const way = Math.sign(it.x - h.x) || h.dir
  const heavy = Math.max(1, it.weight)
  it.vx = (pull ? -105 : 166) * way / heavy
  it.vy = -(pull ? 95 : 145) * sense(it) / heavy
  it.loose = 0
  it.under = it.placed = null
  w.call(pull ? 'creak' : 'rustle', it.x, it.y, it, 100)
  return 'throw'
}

const own = new Set('start step light cold kindle hear near over touch landed bumped'.split(' '))

/**
 * Something she can carry on her head. Keep it within 16 px of width if it should
 * fit wherever she does; an odd width is rounded up.
 *
 * - `name` what places like `rest({ takes: name })` know it by
 * - `weight` 1 is her own; 2 makes her jump lower and sink in water
 * - `paint(b, w, h)` draws it once, (0, 0) being its top left corner. It may reach 4 px past its sides
 *   and 10 px above. A list gives several poses, chosen by `it.pose`
 * - `live(it, b, w, t, x, y)` draws what moves on it every frame, (x, y) being the middle of its foot
 * - `floats` swims half out of the water, otherwise it sinks
 * - `solid` can be stood on (and stands in the way); `seat` only its first so many pixels, from above
 * - `breaks` goes to pieces when it lands hard and spills `holds`, any other thing; `shards` are colours
 * - `rolls` keeps going on slopes and level ground, and starts when she walks into it
 * - `rides` with `rolls` and `solid`: standing on it she stays on top, and it rolls the way she walks, `pace` px/s
 * - `lifts: false` is too large or too heavy for her head
 * - `stacks` so many of a kind may go on top of each other and are one load then, `it.n` of them, each `nest` px
 *   deep in the next. `n` on the thing begins with that many. She sets them down one by one
 * - `returns` goes back to where it belongs when it was left out of sight (true). What stands on a plate or a
 *   lift, floats, hangs on a hook or lies in a niche was put there and stays. In another land only a hook or a
 *   niche keeps it; from everywhere else it goes home once she has left that land
 * - `slides` the voice of its sliding over the ground ('scrape'); what `rolls` rumbles instead
 * - `onLand(it, w, speed)` whenever it comes down, gently or not
 *
 * `start, step, light, cold, kindle, hear, touch, over, near, landed, bumped` are called as for any kind.
 * Everything else, such as `id`, `dx`, `when`, `n`, `slides` or `turned` (it falls upwards), stays with the thing itself.
 */
export function load({
  name,
  w,
  h,
  weight = 1,
  paint,
  live = null,
  floats = false,
  solid = false,
  seat = 0,
  breaks = false,
  shards = ['#a5d8d8', '#65818b', cream],
  rolls = false,
  rides = false,
  pace = 90,
  lifts = true,
  stacks = 1,
  nest = 0,
  returns = true,
  onLand = null,
  ...rest
}) {
  const more = Object.fromEntries(Object.entries(rest).filter(([key]) => own.has(key)))
  const options = Object.fromEntries(Object.entries(rest).filter(([key]) => !own.has(key)))
  w += w % 2
  const list = [paint].flat()
  const kind = {
    ...more,
    touchedBy: lifts ? { bobbin: toss, umbrella: toss } : null,
    acceptsTool: (it,w) => !it.stuck && !it.broken && !holderOf(it) && it !== w.hero.ground,
    returns,
    floats,
    breaks,
    shards,
    rolls,
    pace,
    lifts,
    stacks,
    nest,
    tall: h,
    weight,
    onLand,
    shapes: list.map((one, n) => shapeOf(name + (n || ''), w, h, one)),
    reach: 12,
    layer: 2,
    // Clear of her face while she stands before it.
    sign: { x: 0, y: Math.min(0, h - 38) },
    start(it, world) {
      if (holderOf(it)) return
      if (it.placed?.state === it.land.state) return stay(it)
      // What came out of it is still in use somewhere, so there is no other one yet.
      const { spilled } = it
      if (spilled && !spilled.gone && inUse(spilled, world)) return
      goHome(it, world)
      // Put away for good somewhere else, it is not here, but as it should be when it is brought there.
      it.gone = lent(world, it)
      if (!it.gone && stacks > 1 && !rejoin(world, it)) restack(world, it)
      more.start?.(it, world)
    },
    step(it, world, dt) {
      arrive(it, dt)
      it.loose += dt
      if (it.stuck) {
        // Something stands where it belongs. It waits until there is room again.
        if (world.ticks % 12) return
        it.stuck = !boxFits(world, it, it.x - it.w / 2, it.y - it.h, it.x + it.w / 2, it.y)
        return
      }
      const { vy: speed } = it
      const from = footOf(it)
      const holder = holderOf(it)
      if (holder) [it.x, it.y] = holder.kind.seat(holder, it)
      else if (world.carried !== it && !it.broken) {
        if (rolls) roll(it, world, dt)
        tumble(it, world, dt)
        rub(it, world, dt)
        it.placed = put(it) ? { state: it.land.state, x: it.x, y: it.y } : null
      }
      if (!it.broken && !holder && caught(it, world, from, speed)) world.gear.tools.carry.lift(it)
      if (!it.broken) more.step?.(it, world, dt)
    },
    buried(it, world) {
      it.placed = null
      goHome(it, world)
      if (stacks > 1) restack(world, it)
      it.stuck = true
    },
    box(it, world) {
      const hero = world.hero
      // Fallen onto her or set down at her feet, it lets her out first.
      if (!hero || !touching(it, hero)) it.inside = false
      else if (middle(it, hero)) it.inside = true
      // A seat is a ledge: it holds only what comes down on it and never shuts her in.
      if (!(seat || (solid && !it.inside)) || it.broken || it.stuck || holderOf(it)) return null
      const [left, right] = [it.x - it.w / 2, it.x + it.w / 2]
      if (it.turned) return seat ? null : { left, right, top: it.y - it.h, bottom: it.y + sunk(it) }
      const top = it.y - (seat || it.h) + sunk(it)
      return { left, right, top, bottom: it.y, ledge: !!seat }
    },
    prompt: (it) => (lifts && !it.broken && !it.stuck && !holderOf(it)?.kind.fast ? prompts.lift : null),
    use(it, world, hero) {
      const { carried } = world
      if (!carried) return world.gear.tools.carry.lift(it)
      if (count(carried) + count(it) > stacks || !heap(world, hero, it)) return 'locked'
      return 'lift'
    },
    push: rides ? balance : undefined,
    // One more of its kind goes on top of what she carries.
    wants(it, world, one) {
      if (one === it || one.what !== name) return null
      if (stacks < 2 || it.broken || it.stuck || holderOf(it)) return null
      // Behind her or with Down held she wants to set one down beside it.
      const { hero } = world
      if (hero.low || (it.x - hero.x) * hero.dir < 0) return null
      return count(one) + count(it) > stacks ? prompts.full : prompts.stack
    },
    light: more.light && ((it, world) => (it.broken || it.stuck ? null : more.light(it, world))),
    paint(it, b, world, t) {
      if (it.broken || it.stuck) return
      if (it.turned) upended(it, b, () => show(it, b, world, t))
      else show(it, b, world, t)
    },
  }
  function show(it, b, world, t) {
    const s = sense(it)
    const x = R(it.x + it.slipX)
    const foot = R(it.y + it.slipY * s)
    for (const [n, one] of [it, ...(it.others ?? [])].entries()) {
      const y = foot - n * (h - nest)
      face(n ? { ...one, leanA: it.leanA, leanB: it.leanB } : it, x, y, b.ctx)
      live?.(one, b, world, t, x, y + sunk(it) * s)
    }
  }
  return { ...options, kind, what: name, w, h, weight }
}

// Puts it where it belongs, as if nobody had ever touched it.
function goHome(it, w) {
  rehome(it, it.native)
  replant(it)
  if (it.spilled) w.remove(it.spilled)
  it.upwards ??= !!it.turned
  it.turned = it.upwards
  it.x = R(it.homeX)
  // Hung on a roof, what has been turned over stands on it.
  it.y = R(it.homeY) + (it.turned && it.hang ? it.h : 0)
  steady(it)
  it.slipX = it.slipY = it.speed = 0
  it.spilled = it.placed = null
  it.broken = it.inside = it.stuck = false
  it.loose = 1
  // Whatever it falls to its place when the land is set out, nobody hears.
  it.gently = true
}
