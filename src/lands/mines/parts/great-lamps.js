import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { iron } from '../../kit/parts/rides/art.js'
import { load } from '../../kit/parts/loads/load.js'
import { entrust, holderOf } from '../../kit/parts/loads/holders.js'
import { beetle as shell, lamp, legs, moth, tall, wide } from '../look/great-lamp.js'
import { pushed } from './passing.js'
import { isBell } from './voices.js'

// Ten great lamps on eleven hooks, and one of the ten is a beetle. A high voice makes every flame flare. The
// beetle does not like singing: it shuts its shell and holds its breath for three seconds, and only then lets
// itself be taken. As soon as she is some way off it moves to the free hook.
const R = Math.round
const [apart, over] = [16, 36]
const [flares, breath, shy, idle] = [2, 3, 128, 3]
const [glow, radius] = [0xffcc87, 60]
const wood = { light: '#a5564f', face: '#6d3945', dark: '#472a3c' }

const sings = (call) => call.voice === 'high' || isBell(call)
export const flaring = (it, w) => w.time - it.flared < flares

// The beam. It knows its hooks, and holds the beetle on one of them.
const beam = {
  layer: -4,
  start(it) {
    it.has = null
    it.flared = -99
  },
  // A high voice lights whoever keeps them as well, and a bell makes her count from the beginning.
  hear(it, w, call) {
    const who = it.land.things.find((one) => one.name === it.keeper)
    if (!who || who.away || !sings(call) || w.line?.murmur === false) return
    if (Math.abs(w.hero.x - who.x) > 420 || Math.abs(w.hero.y - who.y) > 200 || who.telling) return
    if (isBell(call)) return void w.say(it.lines.bell, who, { murmur: true })
    if (w.time - it.flared < 20) return
    it.flared = w.time
    const mine = w.found.has('sent:una') ? it.lines.after : it.lines.flare
    w.say(mine, who, { murmur: true })
  },
  seat: (it, one) => {
    const [x, y] = hookAt(it, one.hook)
    if (one.flight >= 1) return [x, y]
    const u = one.flight
    const from = one.from
    return [R(from.x + (x - from.x) * u), R(from.y + (y - from.y) * u - 22 * Math.sin(Math.PI * u))]
  },
  paint(it, b) {
    const [left, top] = [R(it.x - it.w / 2), R(it.y - it.h)]
    b.d(ink, left - 1, top - 1, it.w + 2, 10)
    b.d(wood.dark, left, top, it.w, 8)
    b.d(wood.face, left, top, it.w, 5)
    b.d(wood.light, left, top, it.w, 1)
    for (let n = 0; n < it.hooks; n++) {
      const x = hookAt(it, n)[0]
      b.d(ink, x - 2, top + 7, 5, 5)
      b.d(iron.light, x - 1, top + 8, 1, 3)
      b.d(iron.face, x - 1, top + 10, 3, 1)
    }
  },
}
const hookAt = (it, n) => [it.x + (n - (it.hooks - 1) / 2) * apart, it.y]

// Moths sit on what is really a flame. When it flares they are off and round it, and then they sit again.
function moths(it, b, w) {
  const { many, x, y } = it
  for (let n = 0; n < many; n++) {
    const spot = [x + (n ? 4 : -4), y - (n ? 6 : 10)]
    const past = w.time - it.flared
    const restless = (w.time * 0.23 + it.seed * 0.37 + n * 0.5) % 1 < 0.18
    if (w.reduced || (past > flares + 0.6 && !restless)) {
      moth(b, R(spot[0]), R(spot[1]), 0)
      continue
    }
    const a = w.time * 3 + n * 3 + it.seed
    const far = past < flares ? 13 : 7
    const [u, v] = [x + Math.cos(a) * far, y - 10 + Math.sin(a * 1.4) * far * 0.6]
    moth(b, R(u), R(v), 1 + (Math.floor(w.time * 8 + n) % 2))
  }
}

const real = {
  layer: -2,
  reach: 5,
  touchedBy: { bobbin:(it,w) => real.use(it,w) },
  start(it) {
    it.flared = it.reached = -99
  },
  // A lamp has its own hook. Reaching toward the one beside it should
  // never hide a closed shell.
  prompt: (it,w) => Math.abs(w.hero.x - it.x) <= 8 ? 'Touch' : null,
  wants: () => null,
  use(it, w) {
    it.reached = w.time
    w.noise('chain', it.x, it.y - 12)
    return 'operate'
  },
  hear(it, w, call) {
    if (sings(call)) it.flared = w.time
    else if (w.time - it.reached > 1) it.reached = w.time - 1.2
  },
  light: (it, w) => ({ x: it.x, y: it.y - 9, radius: flaring(it, w) ? 90 : radius }),
  paint(it, b, w) {
    const now = flaring(it, w)
    const x = R(it.x + pushed(it, w, 3))
    lamp(b, x, it.y - tall, now ? 'flare' : 'lit')
    emit(b.ctx, x, it.y - 9, now ? 74 : radius, glow, now ? 0.62 : 0.4)
  },
  over: moths,
}

const hung = (it) => holderOf(it)?.kind === beam
const isDark = (it, w) => w.time < it.dark
const onHook = (it) => hung(it) && it.flight >= 1

function fly(it, w, holder, hook) {
  const from = { x: it.x, y: it.y }
  const old = it.hook
  if (!hung(it)) entrust(w, it, holder)
  Object.assign(it, { from, hook, flight: 0, slipX: 0, slipY: 0, wary: false })
  if (hook !== old) it.free = old
  w.noise('wings', from.x, from.y - 10)
}

function hang(it, w) {
  const holder = it.land.things.find((one) => one.kind === beam)
  Object.assign(it, { hook: it.first, free: it.spare, flight: 1, dark: -9, wary: false, still: 0 })
  entrust(w, it, holder)
  it.slipX = it.slipY = 0
}

// Out of her hands and with its light on again it goes back, if it can see the beam.
function goBack(it, w, dt) {
  const holder = it.land.things.find((one) => one.kind === beam)
  it.still = w.carried === it || isDark(it, w) || it.vx || it.vy ? 0 : it.still + dt
  if (it.still < idle || Math.abs(it.x - holder.x) > 420) return
  if (it.y < holder.y - 120 || it.y > holder.y + 120) return
  it.still = 0
  fly(it, w, holder, it.hook)
}

function make(more) {
  const one = load({
    name: 'lamp-beetle',
    w: wide,
    h: tall,
    weight: 0.7,
    paint: [
      (b, w) => lamp(b, w / 2, 0),
      (b, w) => shell(b, w / 2, 0),
      (b, w) => {
        lamp(b, w / 2, 0)
        legs(b, w / 2, 0, 1)
      },
    ],
    start: hang,
    step(it, w, dt) {
      if (!hung(it)) goBack(it, w, dt)
      else if (it.flight < 1) it.flight = Math.min(1, it.flight + dt / 0.55)
      else if (it.wary && !isDark(it, w) && Math.abs(w.hero.x - it.x) > shy)
        fly(it, w, holderOf(it), it.free)
      it.pose = isDark(it, w) ? 1 : onHook(it) ? 0 : 2
    },
    hear(it, w, call) {
      if (!sings(call)) return
      it.dark = w.time + breath
      it.wary = true
    },
    light: (it, w) => (isDark(it, w) ? null : { x: it.x, y: it.y - 9, radius: 80 }),
    live(it, b, w, t, x, y) {
      if (isDark(it, w)) return
      if (hung(it) && it.flight < 1) {
        // Its lid is a pair of wings.
        const up = w.reduced ? 3 : [6, 3, 0][Math.floor(w.time * 14) % 3]
        for (const side of [-1, 1]) {
          b.d(ink, x + side * 9 - 5, y - 16 - up, 11, 4)
          b.d('#a98f9e', x + side * 9 - 4, y - 15 - up, 9, 2)
        }
      }
      emit(b.ctx, x, y - 9, hung(it) ? radius : 80, glow, hung(it) ? 0.4 : 0.6)
    },
    ...more,
  })
  const { prompt, use, touchedBy, acceptsTool } = one.kind
  Object.assign(one.kind, {
    first: (it, w) => (isDark(it, w) ? 12 : 0),
    // A gust rocks the row. The shell clings to its hook, or hops if awake.
    acceptsTool: (it,w,tool) => hung(it) ? tool === 'umbrella' && onHook(it) && !isDark(it,w) : acceptsTool(it,w),
    touchedBy: { ...touchedBy, umbrella: (it,w,h,tool) =>
      hung(it) ? it.kind.use(it,w,h) : touchedBy.umbrella(it,w,h,tool) },
    prompt(it, w) {
      if (!hung(it)) return prompt(it)
      if (it.flight < 1) return null
      return isDark(it, w) ? 'Catch' : 'Touch'
    },
    use(it, w, h) {
      if (!hung(it) || isDark(it, w)) return use(it, w, h)
      // Lit it only nips, and is on another hook.
      w.noise('snap', it.x, it.y - 10)
      w.puff({ x: it.x, y: it.y - 12, count: 5, spread: 40, vy: -20, colors: ['#ffcc87', '#c57351'] })
      fly(it, w, holderOf(it), it.free)
      return 'operate'
    },
  })
  return one
}

/**
 * All of it, from the column of the first hook on: `beetle` hangs on one hook, and `spare` is free.
 * @param {{ at: Function, col: number, row: number, hooks?: number, beetle: number, spare: number,
 *   keeper: string, lines: any }} plan
 */
export function greatLamps({ at, col, row, hooks = 11, beetle, spare, keeper, lines }) {
  const middle = ((hooks - 1) / 2) * apart
  const lamps = Array.from({ length: hooks }, (_, n) => n)
    .filter((n) => n !== beetle && n !== spare)
    .map((n) =>
      at(col, row, {
        kind: real,
        id: 'great-lamp-' + n,
        w: wide,
        h: tall,
        dx: n * apart - 8,
        dy: -over,
        free: true,
        seed: n,
        many: [1, 2, 0, 1, 1, 2, 1, 0, 2, 1, 1][n],
      }),
    )
  const holds = at(col, row, {
    kind: beam,
    id: 'lamp-beam',
    hooks,
    keeper,
    lines,
    w: hooks * apart + 6,
    h: tall + 9,
    dx: middle - 8,
    dy: -over,
    free: true,
  })
  const one = at(
    col,
    row,
    make({
      id: 'lamp-beetle',
      first: beetle,
      spare,
      dx: beetle * apart - 8,
      dy: -over,
      free: true,
    }),
  )
  return [holds, lamps, one]
}

/** On the desk, with its number, once somebody has it. */
export const numbered = (options) => ({
  kind: {
    layer: 0,
    light: (it, w) => (it.kind.there(it, w) ? { x: it.x, y: it.y - 9, radius: 60 } : null),
    there: (it, w) => w.found.has(it.by + '/has/lamp-beetle'),
    paint(it, b, w) {
      if (!it.kind.there(it, w)) return
      const x = R(it.x)
      const breathes = !w.reduced && w.time % 7 > 6.6 ? 1 : 0
      lamp(b, x, it.y - tall + breathes)
      legs(b, x, it.y - tall + breathes, 0)
      // 41, on a brass tag
      b.d(ink, x - 5, it.y - 9, 11, 8)
      b.d('#ffcc87', x - 4, it.y - 8, 9, 6)
      for (const [u, v, w1, h1] of [
        [-3, -7, 1, 2],
        [-2, -6, 2, 1],
        [-1, -7, 1, 4],
        [2, -7, 1, 4],
      ])
        b.d('#5c344a', x + u, it.y + v, w1, h1)
      emit(b.ctx, x, it.y - 9, 60, glow, 0.45)
    },
  },
  w: wide,
  h: tall,
  free: true,
  ...options,
})
