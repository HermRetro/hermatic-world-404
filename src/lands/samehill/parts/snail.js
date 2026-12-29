import { clamp } from '@hermretro/hermatic-engine/core/math'
import { hasty } from '../../kit/parts/creatures/being.js'
import { entrust, holderOf, load } from '../../kit/parts/loads/load.js'
import { surface } from '../fog.js'
import { hopAll } from './hop.js'
import { keepNear, lampLit, period } from '../fold.js'
import { touched } from '../puzzles/answer.js'
import { drawSnail } from './snail-art.js'
import { nearestOn, placeOn, roadOf } from './snail-road.js'

// The snail creeps round the ring, always the same way as the hill goes on, and no new hill puts it back. Its
// house is the hill: whatever is done to it is done to the hill as well. The rest of the land reads that from
// `land.state`: `fright` is when it was last frightened, `raised` how high it is held (0 to 1), `company` that
// it has come out to look at her, and `shell` what stands on its house.
const size = 16
const pace = 8
const [tucked, offended] = [1, 3]
const quiet = 3
// Out of her sight for so long, it is back on its road.
const patience = 12
const [besides, above] = [3 * size, 6 * size]

const hillOf = (w) => w.lands.get('samehill')
const onRoad = (it) => holderOf(it)?.name === 'snail-road'
/** Whether it is anywhere at all: in the seventh hill it sits in the cup. */
export const about = (it) => holderOf(it)?.name !== 'in-the-cup'

// ---- what holds it

/** The road itself holds it while it creeps. `turn` is the stretch of the ring it is seen on. */
const road = {
  id: 'snail-road',
  x: 0,
  y: 0,
  kind: {
    always: true,
    seat({ land }, it) {
      const { x, y, nx, ny } = placeOn(roadOf(land), it.s)
      it.facing = [nx, ny]
      const near = land.kept.hill ? it.stretch : 0
      return [land.left + x + near * period * size, land.top + y]
    },
  },
}
const cup = { id: 'in-the-cup', x: 0, y: 0, kind: { fast: true, seat: (it, one) => [one.x, one.y] } }

/** Lays it on its road, where it was last or at `s`. */
export function toRoad(w, it, s = it.s) {
  const land = hillOf(w)
  it.s = s
  it.stretch = 0
  it.unseen = it.calm = 0
  entrust(
    w,
    it,
    land.things.find((one) => one.name === 'snail-road'),
  )
  it.slipX = it.slipY = 0
}

/** Which of the three stretches that look alike it is on for her. */
function stretchOf(land, it, h) {
  const x = land.left + placeOn(roadOf(land), it.s).x
  const goal = clamp(Math.round((h.x - x) / (period * size)), -1, 1)
  const there = (x - land.left) / size + goal * period
  return there >= 80 && there < 200 ? goal : 0
}

// ---- what it does

/** It pulls in, and the hill jumps. */
function fright(it, w, long = tucked) {
  const { state } = hillOf(w)
  it.shut = Math.max(it.shut, long)
  it.wary = it.shut + 2
  it.calm = 0
  state.fright = w.time
  w.call('thud', it.x, it.y - 6, it, 220)
}

const beside = (it, h, reach) => Math.abs(h.x - it.x) < reach && Math.abs(h.y - it.y) < 40

function watch(it, w, dt) {
  const h = w.hero
  it.shut = Math.max(0, it.shut - dt)
  it.wary = Math.max(0, it.wary - dt)
  if (!it.wary && beside(it, h, 2 * size) && ((h.landing > 0.06 && h.impact > 190) || hasty(h)))
    return fright(it, w)
  // Above the fog it sees farther, and is braver.
  const high = it.y < surface
  const kept = h.sit > 0 && beside(it, h, high ? above : besides) && !it.shut
  it.with = kept ? it.with + dt : 0
  if (it.with > 0.4) it.way = h.x < it.x ? 1 : -1
  const warm = !it.shut && w.lit(it.x, it.y - 6, true) > 0.35 && !onRoad(it)
  it.basks = warm ? it.basks + dt : 0
  const goal =
    it.basks > 1 || it.with > (high ? 2 : 1.4) ? 1 : it.listens > w.time && !it.shut ? 0.52 : 0
  it.out += clamp(goal - it.out, -dt * 3, dt * 1.5)
  hillOf(w).state.company = it.with > 2
}

/** A warm evening, for the whole hill and for good. */
function warmth(it, w) {
  const land = hillOf(w)
  if (it.basks < quiet || w.on(land, 'warm')) return
  w.set(land, 'warm', true, true)
  w.call('bell', it.x, it.y - 8, it, 260)
}

function creep(it, w, dt) {
  const land = hillOf(w)
  const { long } = roadOf(land)
  const { hill } = land.kept
  if (it.with < 0.4) it.way = hill === 5 ? -1 : 1
  if (it.shut || it.out > 0.1 || it.with > 0.4 || it.listens > w.time) return
  const s = it.s + it.way * pace * dt
  // The road is a road again in the end. Where it would come round, it waits until nobody looks.
  const round = s >= long || s < 0
  if (round && !hill && Math.abs(w.hero.x - it.x) < 24 * size) return
  it.s = (s + long) % long
  land.kept.snail = Math.round(it.s)
}

/** Lying somewhere it waits until all is quiet, and creeps on if that is its road. */
function lie(it, w, dt) {
  const land = hillOf(w)
  const h = w.hero
  const seen = Math.abs(h.x - it.x) < 24 * size && Math.abs(h.y - it.y) < 15 * size
  it.unseen = seen ? 0 : it.unseen + dt
  const col = (it.x - land.left) / size
  const inside = it.land === land && col > 80 && col < 200 && it.y < land.top + 30 * size
  if (it.unseen > patience && !inside) return toRoad(w, it)
  keepNear(it, w)
  const still = it.under && !it.shut && !it.vx && it.with === 0 && !it.basks
  it.calm = still ? it.calm + dt : 0
  if (it.calm < quiet || !inside) return
  const at = (x) => nearestOn(roadOf(land), x - land.left, it.y - land.top)
  const s = at(it.x) ?? at(it.x - period * size) ?? at(it.x + period * size)
  if (s !== null) toRoad(w, it, s)
}

const headOf = (it) => {
  if (it.out > 0.66) return 'stretched'
  if (it.out > 0.2) return 'looking'
  return 'creeping'
}

/** The snail. There is one, and the road it needs comes with it. */
export function snail() {
  const own = load({
    name: 'snail',
    w: 14,
    h: 11,
    weight: 0.5,
    returns: false,
    paint: () => {},
    start(it, w) {
      const land = hillOf(w)
      Object.assign(it, { shut: 0, wary: 0, calm: 0, out: 0, with: 0, basks: 0, unseen: 0 })
      Object.assign(it, { way: 1, stretch: 0, facing: [0, -1] })
      toRoad(w, it, land.kept.snail)
    },
    step(it, w, dt) {
      const land = hillOf(w)
      const h = w.hero
      const held = w.carried === it
      const { state, kept } = land
      state.raised = clamp((state.raised ?? 0) + (held ? dt : -dt) * (w.reduced ? 99 : 1), 0, 1)
      if (kept.hill === 7) {
        if (!about(it)) return
        if (held) w.gear.tools.carry.lay(h)
        const inside = land.things.find((one) => one.name === 'in-the-cup')
        return entrust(w, it, inside)
      }
      if (!about(it)) toRoad(w, it)
      if (held) {
        Object.assign(it, { calm: 0, out: 0, with: 0, unseen: 0, facing: [0, -1] })
        return
      }
      it.stretch = stretchOf(land, it, h)
      watch(it, w, dt)
      warmth(it, w)
      if (onRoad(it)) creep(it, w, dt)
      else {
        it.facing = [0, -1]
        lie(it, w, dt)
      }
    },
    onLand(it, w, speed) {
      if (speed < 170) return
      fright(it, w, offended)
      hopAll(w, it)
    },
    live(it, b, w, t, x, y) {
      if (!about(it)) return
      const held = w.carried === it
      const { fright: last = -9 } = hillOf(w).state
      const [nx, ny] = it.facing
      drawSnail(
        b,
        { x, y, nx, ny, way: it.way, lit: w.time - last > 1 && lampLit(w) },
        {
          head: headOf(it),
          frame: w.reduced || !onRoad(it) ? 0 : Math.floor(it.s / 3) % 2,
          tucked: held || it.shut > 0,
        },
      )
    },
  })
  const kind = {
    ...own.kind,
    always: true,
    ringed: true,
    // A small answer to a whistle. It stops just long enough to
    // approach. It still takes company or real warmth to draw it out.
    touchedBy: {
      ...own.kind.touchedBy,
      flag(it, w) {
        it.listens = w.time + 4
        w.call('hum', it.x, it.y - 8, it, 120)
      },
    },
    acceptsTool: (it, w, tool) =>
      tool === 'flag' ? about(it) && !it.shut : own.kind.acceptsTool(it, w),
    // What it wears as a hat.
    seat: ({ x, y, facing: [nx, ny] }) => [Math.round(x + nx * 9), Math.round(y + ny * 9)],
    use(it, w, h) {
      touched(hillOf(w), w, it)
      return own.kind.use(it, w, h)
    },
  }
  return [road, cup, { ...own, id: 'snail', x: 0, y: 0, era: 'now', always: true, kind }]
}
