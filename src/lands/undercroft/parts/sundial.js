import { cool, gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { bob } from '../../kit/parts/movers/bob.js'
import { toward } from '../../kit/numbers.js'
import { still } from '../../kit/paint/decor.js'
import { brass, ink, iron } from '../furniture/piece.js'

const R = Math.round
const S = Math.sin
const C = Math.cos
const degree = Math.PI / 180

/** How far the bob has to swing for the niches of each height, from the lowest to the highest. */
export const reaches = [32, 42, 48]
const slack = 4
const west = ['west low', 'west middle', 'west top']
const names = [...west, 'east top', 'east middle', 'east low']

const heavy = still(60, 38, (b) => {
  const { d } = b
  // A lens of brass, cut off level on top.
  for (let v = 0; v < 26; v++) {
    const half = R(29 * Math.sqrt(1 - ((v - 6) / 21) ** 2))
    d(ink, 30 - half, 10 + v, 2 * half)
    if (v > 24) continue
    d(brass[v < 9 ? 2 : v < 17 ? 1 : 0], 31 - half, 10 + v, 2 * half - 2)
    d(brass[3], 31 - half, 10 + v, v < 12 ? 5 : 3)
  }
  b.disk(ink, 30, 21, 8)
  b.disk(brass[3], 30, 21, 6)
  b.disk(brass[1], 30, 21, 4)
  d(brass[4], 27, 16, 5)
  // What she stands on, with a knob at each end that stops her foot.
  d(ink, 5, 8, 50, 7)
  d(brass[2], 6, 9, 48, 5)
  d(brass[4], 6, 9, 48)
  for (const x of [5, 48]) {
    d(ink, x, 0, 7, 10)
    d(brass[2], x + 1, 1, 5, 8)
    d(brass[4], x + 1, 1, 5)
    d(brass[3], x + 1, 1, 1, 8)
  }
})

/** The heavy bob: she drives it with left and right, a rail keeps her on it, and Jump takes her off. */
export function heavyBob({ id, ...options }) {
  const [it, ...crew] = bob({ map: '---', bare: true, draw: (one, b) => heavy(b.ctx, one.x, R(one.y) - one.h + 29), ...options }) // prettier-ignore
  const { kind } = it
  const riding = {
    ...kind,
    // A gust buys one push. Blowing against the swing takes it away
    // again. The last crossing still has to be made in silence.
    touchedBy:{ umbrella(one,w,h) {
      one.blow=h.dir
      one.blowUntil=w.time+0.85
      return 'operate'
    }},
    toolPoint:one=>({x:one.x,y:one.y-one.h-4}),
    acceptsTool:(one,w)=>!one.free && !one.braked && w.rests(w.hero.ground,one),
    start(one, w) {
      kind.start(one, w)
      one.leaned = one.blowUntil = 0
      one.free = !!w.on(one.land, 'sundial')
      if (one.free) one.width = one.most * degree
    },
    push(one, w, h, input, dt) {
      kind.push(one, w, h, input, dt)
      if (one.free) one.help = 0
      const on = w.rests(h.ground, one)
      if(on && w.time<one.blowUntil && !one.free) {
        if(!one.width) one.turn=one.blow>0?0:Math.PI
        one.help=one.blow*Math.sign(Math.cos(one.turn))*4
      }
      one.leaned = on ? one.leaned + (one.help ? dt : 0) : 0
      const out = h.x - one.x
      if (on && Math.abs(out) > 14 && out * h.vx > 0) h.vx = 0
    },
    step(one, w, dt) {
      if (one.free || (!one.free && w.on(one.land, 'sundial'))) {
        one.free = true
        one.width = toward(one.width, one.most * degree, dt * 0.12)
      } else if (one.braked) {
        one.width = toward(one.width, 0, dt * 0.5)
        if (!one.width) one.braked = false
      }
      kind.step(one, w, dt)
    },
  }
  return [{ ...it, id, kind: riding }, ...crew]
}

const swung = (bobber) => bobber.width / degree
const find = (it, name) => it.land.things.find((one) => one.name === name)
function hide(it, name, make) {
  if (!it[name]) Object.defineProperty(it, name, { value: make(), configurable: true })
}

// ---- The dial: which niche has the light, and whether the other one may open

const dial = {
  always: true,
  layer: -5,
  start(it) {
    it.free = null
    it.held = false
  },
  step(it, w) {
    hide(it, 'bob', () => find(it, it.swings))
    hide(it, 'niches', () => names.map((_, n) => it.land.things.find((one) => one.kind === niche && one.n === n))) // prettier-ignore
    const { bob: heavyOne, niches } = it
    // What she has won stays as it was until she drives the bob again, also when the hour moves on.
    if (it.free === null) it.lit = Math.floor((w.hour() % 24) / 2 + 3) % 6
    if (w.on(it.land, 'sundial')) return
    const h = w.hero
    const need = reaches[niches[it.lit].high]
    const wide = swung(heavyOne)
    if (it.free === null) {
      if (h.ground && wide >= need && niches[it.lit].kind.inside(niches[it.lit], h)) {
        it.free = 5 - it.lit
        w.noise('glass', niches[it.free].x, niches[it.free].y - 20)
      }
    } else if (heavyOne.leaned > 0.4 || wide < need - slack) {
      w.noise('thud', niches[it.free].x, niches[it.free].y - 20)
      it.free = null
    }
  },
  paint(it, b, w) {
    if (!it.bob) return
    const { line } = b
    const [x, y, r] = [it.x, it.y, it.long]
    const spot = (a, far = r) => [R(x + far * S(a)), R(y + far * C(a))]
    // A rail along the way of the bob, a bead on it at each side, pushed out as far as the bob swings, and
    // one, two and three notches where the niches begin.
    let last = spot(-54 * degree)
    for (let a = -51; a <= 54; a += 3) {
      const next = spot(a * degree)
      line(ink, ...last, ...next, 4)
      line(brass[1], last[0], last[1] + 1, next[0], next[1] + 1, 2)
      last = next
    }
    const wide = swung(it.bob)
    for (const side of [-1, 1]) {
      for (const [n, at] of reaches.entries())
        for (let k = 0; k <= n; k++) {
          const a = side * (at + k * 1.6) * degree
          line(wide >= at ? brass[4] : iron[3], ...spot(a, r + 3), ...spot(a, r + 11), 2)
        }
      const [u, v] = spot(side * Math.max(2.5, wide) * degree)
      b.disk(ink, u + 1, v + 1, 5)
      b.disk(brass[2], u + 1, v + 1, 4)
      b.disk(brass[4], u, v, 1)
    }
    // Daylight stands in the hole of the roof. Once the dial is set, its hour shines.
    const night = w.sky.at(it.x).night > 0.5
    emit(b.ctx, x, y + 8, 70, night ? cool : gold, 0.7)
    if (!w.on(it.land, 'sundial')) return
    const a = ((w.hour() % 12) / 6) * Math.PI
    const [u, v] = [R(x + 105 * S(a)), R(y + 144 - 105 * C(a))]
    b.disk(brass[2], u, v, 7)
    b.disk(brass[4], u, v, 5)
    b.disk('#fff3bb', u - 1, v - 1, 2)
    emit(b.ctx, u, v, 46, gold, 0.9)
    line(brass[4], R(x + 60 * S(a)), R(y + 144 - 60 * C(a)), R(x + 92 * S(a)), R(y + 144 - 92 * C(a)), 2)
  },
}

/** Its place is the pivot of the bob; `long` pixels below it runs the rail. */
export const sundial = (options) => ({ kind: dial, w: 60, h: 60, free: true, ...options })

// ---- The niches

const plate = (it, b, x, y, h) => {
  const { d } = b
  d(ink, x - 8, y, 16, h)
  d(brass[1], x - 7, y, 14, h - 1)
  d(brass[2], x - 7, y, 10, h - 1)
  d(brass[3], x - 7, y, 2, h - 1)
  for (let v = h - 5; v > 0; v -= 14) d(ink, x - 7, y + v, 14)
}

const niche = {
  layer: -1,
  reach: 12,
  inside: (it, h) => Math.abs(h.x - it.x) < 40 && Math.abs(h.y - it.y) < 6 && h.ground && !h.ground.long,
  start(it, w) {
    it.up = w.on(it.land, 'sundial') ? 1 : 0
    it.warm = it.shiver = 0
  },
  box: (it) => {
    const tall = R(it.h * (1 - it.up))
    return tall > 6 ? { left: it.x - 8, top: it.y - it.h, right: it.x + 8, bottom: it.y - it.h + tall } : null // prettier-ignore
  },
  prompt: (it) => (it.up < 0.1 ? 'Touch' : null),
  use(it, w) {
    const { own } = it
    // The warm one answers from the other side of the room.
    const other = own.lit === it.n ? own.niches[5 - it.n] : it
    other.shiver = 0.6
    w.noise('knock', it.x, it.y - 16)
    if (other !== it) w.noise('glass', other.x, other.y - 16)
    return 'operate'
  },
  step(it, w, dt) {
    hide(it, 'own', () => find(it, it.of))
    const { own } = it
    const h = w.hero
    const solved = w.on(it.land, 'sundial')
    const under = Math.abs(h.x - it.x) < 18 || (h.x - it.x) * it.to > 0
    const kept = it.up > 0.5 && under && Math.abs(h.y - it.y) < 40
    const before = it.up
    it.up = toward(it.up, solved || own.free === it.n || kept ? 1 : 0, dt * (w.reduced ? 9 : 1.6))
    if (before === 0 && it.up > 0) w.noise('slab', it.x, it.y - 16)
    if (before > 0 && it.up === 0) w.noise('switch', it.x, it.y - 16)
    it.warm = toward(it.warm, own.lit === it.n ? 1 : 0, dt)
    it.shiver = Math.max(0, it.shiver - dt)
  },
  paint(it, b, w, t) {
    const { x, y, up, warm } = it
    const { d, ctx } = b
    const tall = R(it.h * (1 - up))
    const top = y - it.h
    const shake = it.shiver > 0 && !w.reduced ? R(S(t * 50)) : 0
    d(ink, x - 9, top, 18, 3)
    if (tall > 0) {
      plate(it, b, x + shake, top, tall)
      // As many notches as on the rail of the bob.
      for (let n = 0; n <= it.high; n++) d(ink, x - 5 + n * 4 + shake, top + tall - 11, 2, 7)
    }
    if (!warm) return
    // The coin of light.
    const night = w.sky.at(x).night > 0.5
    const v = y - 15
    ctx.save()
    ctx.globalAlpha = 0.35 * warm
    b.disk(night ? '#a9c6e8' : '#ffcc87', x - it.to * 6, v, 13)
    ctx.globalAlpha = 0.75 * warm
    b.disk(night ? '#dcecff' : '#fff3bb', x - it.to * 6, v, 9)
    ctx.restore()
    emit(ctx, x - it.to * 8, v, 60, night ? cool : gold, 1.1 * warm)
  },
}

/** A lid in a niche: `n` counts them with the light, from the west up and over to the east. */
export const lid = ({ n, tall, to, ...options }) => ({ kind: niche, n, to, w: 16, h: tall * 16, high: n < 3 ? n : 5 - n, free: true, ...options }) // prettier-ignore

/** The brake: it brings the bob to rest for whoever wants to begin again. */
const brake = {
  layer: -1,
  reach: 10,
  start: (it) => (it.down = 0),
  touchedBy:{bobbin:true,key:true},
  prompt: (it, w) => (it.bob && swung(it.bob) > 1 && !w.on(it.land, 'sundial') ? 'Pull' : null),
  use(it, w) {
    it.bob.braked = true
    it.down = 1
    w.noise('ratchet', it.x, it.y - 12)
    return 'operate'
  },
  step(it, w, dt) {
    hide(it, 'bob', () => find(it, it.swings))
    it.down = toward(it.down, it.bob.braked ? 1 : 0, dt * 3)
  },
  paint(it, b) {
    const { x, y } = it
    const a = -0.6 + 1.2 * it.down
    const [u, v] = [x + 17 * S(a), y - 6 - 17 * C(a)]
    b.line(ink, x - 1, y - 7, u - 1, v, 5)
    b.line(iron[3], x, y - 6, u, v, 3)
    b.disk(ink, u + 1, v, 5)
    b.disk(brass[3], u + 1, v, 3)
    b.d(ink, x - 9, y - 7, 18, 7)
    b.d(iron[2], x - 8, y - 6, 16, 6)
    b.d(iron[4], x - 8, y - 6, 16)
  },
}
export const bobBrake = (options) => ({ kind: brake, w: 18, h: 24, ...options })
