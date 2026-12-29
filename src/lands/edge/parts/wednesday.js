import { ink } from '../../../art/brush.js'
import { blinks } from '../../kit/parts/creatures/being.js'
import { cast, hull, limb, sided } from '../../kit/parts/creatures/art.js'

// The goat. She stands on the outermost square of whatever she is on and looks out, and no slab leaves from
// here without her: she always takes the end that is farther from the one who steers.
const S = Math.sin
const wool = ['#fff6ea', '#ead9d3', '#cfbcc2', '#a998ab']
const silk = ['#c57351', '#ffcc87']
// How long she thinks it over before she comes along, and how long she looks at a place that is no meadow.
const mind = 0.14
const unsure = 1.6
const trot = 150
const beside = 10
const mouthful = 4.2
// She smells the hay from either end of a slab that has come down on its rock.
const smells = 240

const top = (slab) => slab.y - slab.h
const spot = (it, [col, row, dir]) => [it.land.left + col * 16 + 8, it.land.top + row * 16, dir]
/** She lives on the rock as soon as she has eaten what grew there, unless a bell has asked her over. */
const post = (it, w) => spot(it, w.on(it.land, 'hay') && !it.asked ? it.rock : it.porch)

function leap(it, w, to, then, seconds) {
  const [x, y] = to()
  const far = Math.hypot(x - it.x, y - it.y)
  it.jump = { from: [it.x, it.y], to, then, t: 0, long: seconds ?? Math.min(1.5, 0.34 + far / 620) }
  it.jump.high = Math.min(90, 14 + far * 0.2)
  it.mood = 'leaps'
  it.dir = Math.sign(x - it.x) || it.dir
  it.slab?.riders.delete(it)
}

function goHome(it, w) {
  leap(
    it,
    w,
    () => post(it, w),
    () => {
      it.mood = 'stands'
      it.dir = post(it, w)[2]
    },
  )
}

const moods = {
  stands(it, w, dt) {
    const { slab } = it
    const [x, y, dir] = post(it, w)
    if (Math.abs(it.x - x) > 2 || Math.abs(it.y - y) > 2) return goHome(it, w)
    it.dir = dir
    const h = w.hero
    // From the rock she would have to climb first.
    const hers = w.rests(h.ground, slab) && y < slab.homeY && ['home', 'flies'].includes(slab.mode)
    it.eager = hers ? it.eager + dt : 0
    if (it.eager < mind) return
    it.side = h.x > slab.x ? -1 : 1
    const end = () => [slab.x + it.side * (slab.w / 2 - beside), top(slab)]
    leap(
      it,
      w,
      end,
      () => {
        it.mood = 'rides'
        it.u = it.x - slab.x
        slab.riders.add(it)
        w.noise('goat', it.x, it.y)
      },
      0.45,
    )
  },
  leaps(it, w, dt) {
    const { jump } = it
    const u = Math.min(1, (jump.t += dt) / jump.long)
    const [x, y] = jump.to()
    it.x = jump.from[0] + (x - jump.from[0]) * u
    it.y = jump.from[1] + (y - jump.from[1]) * u - 4 * jump.high * u * (1 - u)
    if (u < 1) return
    it.jump = null
    w.noise('step stone', it.x, it.y, { pitch: 1.15, volume: 0.55 })
    w.puff({ x: it.x, y: it.y, wide: 8, count: 5, spread: 24, colors: wool.slice(0, 3) })
    jump.then()
  },
  rides(it, w, dt) {
    const { slab } = it
    const h = w.hero
    const off = h.x - slab.x
    if (w.rests(h.ground, slab) && off * it.side > 5) it.side = -it.side
    const goal = it.side * (slab.w / 2 - beside)
    const step = Math.sign(goal - it.u) * Math.min(Math.abs(goal - it.u), trot * dt)
    it.u += step
    it.pace = Math.abs(step) > 0 ? trot : 0
    it.dir = Math.sign(step) || it.side
    it.x = slab.x + it.u
    it.y = top(slab)
    it.still = slab.mode === 'lies' ? it.still + dt : 0
    if (slab.mode === 'home') {
      it.asked ||= w.on(it.land, 'hay')
      return goHome(it, w)
    }
    if (slab.y > it.land.bottom - 7 * 16) return goHome(it, w)
    if (it.still > 0.5 && feeds(it, w)) return
    if (it.still > unsure) goHome(it, w)
  },
  eats(it, w, dt) {
    const { rick } = it
    rick.left = Math.max(0, rick.left - dt / mouthful)
    it.dir = 1
    it.x = rick.x - rick.w / 2 + (1 - rick.left) * rick.w * 0.8
    it.pace = 14
    if (Math.floor(it.chewed) !== Math.floor((it.chewed += dt * 2.4))) {
      w.noise('rustle', it.x, it.y)
      w.puff({ x: it.x + 14, y: it.y - 12, count: 3, spread: 26, gravity: 120, colors: straw })
    }
    if (rick.left > 0) return
    rick.kind.eaten(rick, w)
    goHome(it, w)
  },
}
const straw = ['#ffcc87', '#e6b7a4', '#c9a08f']

/** If they have come down on the rock with the hay, all else can wait. */
function feeds(it, w) {
  const { rick } = it
  if (rick.left <= 0 || Math.abs(it.y - rick.y) > 40 || Math.abs(it.x - rick.x) > smells) return false
  leap(
    it,
    w,
    () => [rick.x - rick.w / 2, rick.y],
    () => (it.mood = 'eats'),
  )
  return true
}

const named = (it, name) => it.land.things.find((one) => one.name === name)

const kind = {
  always: true,
  layer: 3,
  reach: 10,
  start(it, w) {
    Object.assign(it, { mood: 'stands', jump: null, eager: 0, still: 0, chewed: 0, u: 0, side: 1 })
    Object.assign(it, { pace: 0, gait: 0, asked: false, looks: 0 })
    for (const [name, value] of Object.entries({ slab: named(it, 'porch'), rick: named(it, 'rick') }))
      Object.defineProperty(it, name, { value, configurable: true })
    ;[it.x, it.y, it.dir] = post(it, w)
  },
  step(it, w, dt) {
    it.pace = 0
    it.looks = Math.max(0, it.looks - dt)
    // What was asked for once is not asked for for ever.
    if (it.asked && it.mood === 'stands' && Math.abs(w.hero.x - it.x) > 1100) it.asked = false
    moods[it.mood](it, w, dt)
    it.gait += it.pace * dt
  },
  hear(it, w, call) {
    if (!w.on(it.land, 'hay') || it.mood !== 'stands' || it.asked) return
    const whistle = call.name === 'whistle' && Math.hypot(call.x-it.slab.homeX,call.y-it.slab.homeY)<180
    if (!whistle && (call.name !== 'bell' || call.by?.name !== 'porch-bell')) return
    it.asked = true
    w.noise('goat', it.x, it.y)
    goHome(it, w)
  },
  prompt: (it) => (it.mood === 'stands' ? 'Greet' : null),
  // At her, at the drop, at her again. Well?
  use(it, w) {
    it.looks = 2.4
    w.noise('goat', it.x, it.y)
    return 'talk'
  },
  regard: (it) => (it.looks = 1),
  paint: (it, b, w, t) => drawn(it, b, w, t),
}

// ---- how she looks

const trunk = cast(30, 18, 15, (d) => {
  hull(
    d,
    [
      [-11, -11, -5],
      [-7, -14, -2],
      [1, -12, -1],
      [8, -14, -2],
      [11, -12, -6],
    ],
    wool,
  )
  // Long hair that hangs in points under the belly.
  for (let u = -8; u < 9; u += 2) d(wool[u % 4 ? 2 : 3], u, -2, 1, 2 + (u % 3 ? 0 : 1))
})

const head = (shut) =>
  cast(24, 26, 8, (d) => {
    for (const [n, tone] of [ink, '#7c7290', '#cfbcc2'].entries())
      for (const [u, v, w, h] of [
        [
          [-1, -16, 5, 4],
          [-4, -20, 6, 6],
          [-7, -19, 5, 8],
        ],
        [
          [0, -15, 3, 3],
          [-3, -19, 4, 4],
          [-6, -18, 3, 6],
        ],
        [
          [0, -15, 1, 2],
          [-3, -19, 3, 1],
          [-6, -17, 1, 4],
        ],
      ][n])
        d(tone, u, v + 4, w, h)
    hull(
      d,
      [
        [0, -12, -4],
        [4, -12, -3],
        [8, -9, -3],
        [11, -8, -3],
      ],
      wool,
      3,
    )
    // An ear, one eye with a level slit, a nose, a beard.
    d(ink, -4, -11, 5, 4)
    d(wool[2], -3, -10, 4, 2)
    d(ink, 5, shut ? -8 : -9, 3, shut ? 1 : 2)
    if (!shut) d('#ffcc87', 5, -9)
    d('#e6b7a4', 11, -7, 1, 2)
    d(ink, 7, -2, 4, 4)
    d(wool[0], 8, -3, 2, 4)
  })
const heads = [head(false), head(true)]

function drawn(it, b, w, t) {
  const y = Math.round(it.y)
  const { x, dir } = it
  const d = sided(b, x, y, dir)
  const flies = it.mood === 'leaps'
  const walks = it.pace > 0 && !w.reduced
  const bob = walks ? Math.round(Math.abs(S(it.gait * 0.2))) : 0
  const leg = (u, tone, late) => {
    if (flies) return limb(d, tone, u, -8, u + (u < 0 ? -6 : 6), u < 0 ? -2 : -7, 2, 1)
    const a = it.gait * 0.2 + late
    const foot = u + (walks ? Math.round(S(a) * 3) : 0)
    limb(d, tone, u, -8, foot, -2 - (walks ? Math.max(0, Math.round(Math.cos(a) * 2)) : 0), 2, 1)
    d(ink, foot - 1, -1, 4, 1)
  }
  leg(-7, wool[3], 1.8)
  leg(7, wool[3], 4.5)
  const flick = !w.reduced && S(t * 8) * S(t * 0.6 + 2) > 0.6 ? 3 : 0
  limb(d, wool[1], -12, -17 - bob, -14, -19 - bob - flick, 2, 1)
  trunk(b, x, y - 5 - bob, dir)
  leg(-9, wool[1], 0)
  leg(5, wool[1], 2.7)
  // At whoever greets her, at the drop, at her again. Otherwise out, or down where the hay is.
  const eats = it.mood === 'eats'
  const back = it.looks > 1.6 || (it.looks > 0 && it.looks < 0.8)
  const chews = eats && !w.reduced ? Math.round(S(t * 9)) : 0
  const low = eats ? 13 + chews : it.looks >= 0.8 && it.looks <= 1.6 ? 7 : 0
  const side = back ? (w.hero.x < it.x ? -1 : 1) : dir
  const hx = 11 + (eats ? 3 : 0)
  limb(d, wool[1], 6, -16 - bob, hx - 1, -20 + low - bob, 5, 1)
  // The end of a scarf that somebody has shared with her.
  d(ink, 6, -17 - bob + (low >> 2), 7, 5)
  d(silk[0], 7, -16 - bob + (low >> 2), 5, 3)
  d(silk[1], 7, -16 - bob + (low >> 2), 5, 1)
  heads[blinks(it, t) && !eats ? 1 : 0](b, x + dir * hx, y - 14 + low - bob, side)
}

/**
 * - `porch`, `rock` where she stands, `[column, floor, way she looks]`, before the hay is eaten and after
 * - she knows the slab `porch` and the hay `rick`
 */
export const wednesday = (options) => ({
  kind,
  id: 'wednesday',
  era: 'now',
  free: true,
  w: 26,
  h: 30,
  weight: 2,
  // She hears the bell of the Porch from her rock.
  keen: 600,
  ...options,
})
