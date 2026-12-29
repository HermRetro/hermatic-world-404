import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { track } from '../../kit/parts/rides/path.js'
import { entrust } from '../../kit/parts/loads/holders.js'
import { labels, talks } from '../texts.js'
import { card, unfold } from './case.js'

const R = Math.round
const [wide, tall] = [44, 56]
// Only its rim looks out of the slot in the vault, which is so far over the cushion.
const hangs = 42
const vault = 64
const pace = 62

const glass = still(wide + 4, tall + 8, (b, w, h) => {
  // A bell of glass with a knob, and everything that is reflected in it.
  for (let v = 0; v < tall; v++) {
    const half = R((wide / 2) * Math.min(1, Math.sqrt(1 - Math.max(0, 1 - v / 17) ** 2.4)))
    b.d('#a59cb4', w / 2 - half - 1, 6 + v, 1, 1)
    b.d('#605878', w / 2 + half, 6 + v, 1, 1)
    if (v > 8 && v < 40) b.d('#d8f4ff', w / 2 - half + 4, 6 + v, 1, 1)
    if (v > 11 && v < 25) b.d('#d8f4ff', w / 2 - half + 7, 6 + v, 1, 1)
  }
  b.d('#a59cb4', w / 2 - 8, 6, 16, 1)
  b.d(ink, w / 2 - 3, 0, 7, 7)
  b.d('#ffcf6d', w / 2 - 2, 1, 5, 4)
  b.d(ink, 0, h - 3, w, 3)
  b.d('#ffcf6d', 1, h - 3, w - 2, 1)
})

const curtain = still(wide + 10, tall + 6, (b, w, h) => {
  b.d(ink, 0, 0, w, 4)
  b.d('#c57351', 1, 1, w - 2, 2)
  for (let u = 1; u < w - 1; u++) {
    const fold = Math.sin(u * 0.8)
    b.d(fold > 0.4 ? '#a04a68' : fold < -0.5 ? '#512c51' : '#7a3458', u, 4, 1, h - 5 - (u % 4 ? 0 : 1))
  }
  for (let u = 3; u < w; u += 7) b.d('#ffcc87', u, h - 3, 3, 1)
})

/** Draws only what lies in a rectangle. */
function cut(ctx, left, top, w, h, draw) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(left, top, w, h)
  ctx.clip()
  draw()
  ctx.restore()
}

const cart = still(86, 12, (b) => {
  b.d(ink, 0, 0, 86, 6)
  b.d('#9f514b', 1, 1, 84, 3)
  b.d('#c57351', 1, 1, 84, 1)
  for (const u of [14, 72]) {
    b.disk(ink, u, 7, 5, 5)
    b.disk('#8d7b7a', u, 7, 3, 3)
    b.d(ink, u, 7, 1, 1)
  }
})

/** What the handheld lies on: a cushion that is a scale, and has never liked being taken by surprise. */
export const cushion = {
  h: 24,
  up: 13,
  paint(b, x, y, open) {
    const up = R(3 * open)
    b.d(ink, x - 17, y - 5, 34, 5)
    b.d('#d08a5c', x - 16, y - 4, 32, 3)
    b.d(ink, x - 3, y - 9 - up, 7, 5 + up)
    b.d('#ffcf6d', x - 2, y - 8 - up, 5, 3 + up)
    b.d(ink, x - 15, y - 14 - up, 30, 7)
    b.d('#a04a68', x - 14, y - 13 - up, 28, 5)
    b.d('#c9738c', x - 13, y - 13 - up, 22, 1)
    for (const u of [-15, 13]) b.d('#ffcc87', x + u, y - 11 - up, 2, 3)
    // The pointer.
    b.d(ink, x - 1 + R(9 * open), y - 4, 2, 3)
  },
}

const bed = {
  seat: ({ of }) => [of.x, of.y - 14],
}
const find = (it, name) => it.land.things.find((one) => one.name === name)

/** Down over her, round her, and away. Nothing of it can go wrong, and keys make it faster. */
function capture(it, w) {
  const { hero } = w
  w.set(it.land, it.sets, true, true)
  Object.assign(it, { phase: 'fall', clock: 0, s: 0, ajar: 0, veil: 0, said: null })
  Object.assign(hero, { vx: 0, vy: 0, low: false, sit: 0, hold: null, ground: null })
  hero.ride = {
    land: it.land.id,
    stance: 'stand',
    step(h, input, dt) {
      const faster = input.left || input.right || input.held || input.down ? 2.5 : 1
      it.clock += dt * faster
      // Whoever has heard it before need not listen again.
      if (input.jump || input.use) it.clock += 14
      phases[it.phase](it, w, dt * faster)
      const { x, y } = it.line.at(it.s)
      Object.assign(h, { x, y, vx: 0, vy: 0, lastFloor: y })
      if (it.phase === 'idle') return free(it, h)
    },
  }
}

/** She stands there, and they go up again with an empty cart and shut the floor behind them. */
function free(it, h) {
  h.ride = null
  h.trail = []
  turn(it, 'away')
}

const turn = (it, phase) => Object.assign(it, { phase, clock: 0 })
const speak = (it, w, lines) => {
  w.say(
    lines.map(([who, text]) => ({ text, it: find(it, who) ?? it })),
    it,
  )
  it.said = w.line
}

function wheels(it, w) {
  const { x, y } = it.line.at(it.s)
  w.noise('wheels', x, y, { soft: true })
}

const phases = {
  fall(it, w) {
    const s = Math.min(1, it.clock / 0.9)
    it.high = hangs * (1 - s * s)
    if (s < 1) return
    it.high = 0
    w.noise('glass', it.x, it.y, { size: 2.5 })
    w.puff({ x: it.x, y: it.y, wide: 24, count: 10, vy: -16, colors: ['#d6b28c', '#c9b3a8'] })
    w.noise('steps', it.x + 130, it.y, { volume: 0.45 })
    turn(it, 'come')
  },
  // Three pairs of small feet, and a pencil.
  come(it, w) {
    if (it.clock > 2.2 && !it.said) {
      w.noise('pencil', it.x + 62, it.y, { volume: 0.35, pitch: 0.52 })
      speak(it, w, talks.glass)
    }
    if (it.clock < 2.6 || !it.said || (!it.said.over && it.clock < 14)) return
    it.said = null
    w.noise('wheels', it.x, it.y)
    turn(it, 'roll')
  },
  roll(it, w, dt) {
    if (it.clock > 0.5 && !it.said) {
      w.noise('cloth', it.x, it.y - 30)
      speak(it, w, talks.curtain)
    }
    it.veil = Math.min(1, it.clock / 0.7)
    // Whatever they still have to say is said up here, where all three of them stand.
    if (it.clock < 1.2 || (!it.said?.over && it.clock < 14)) return
    it.ajar = Math.min(1, it.ajar + dt)
    if (it.ajar < 1) return
    const before = Math.floor(it.s / 26)
    it.s = Math.min(it.line.length, it.s + pace * dt)
    if (Math.floor(it.s / 26) !== before) wheels(it, w)
    if (it.s < it.line.length) return
    const { x, y } = it.line.at(it.s)
    w.noise('settle', x, y)
    turn(it, 'open')
  },
  open(it) {
    it.veil = Math.max(0, 1 - it.clock / 0.6)
    it.high = Math.max(0, it.clock - 0.6) * 70
    if (it.clock > 1.7) it.phase = 'idle'
  },
}

function leave(it, w, dt) {
  it.clock += dt
  if (it.clock < 0.5) return
  const before = Math.floor(it.s / 26)
  it.s = Math.max(0, it.s - 1.5 * pace * dt)
  if (Math.floor(it.s / 26) !== before) wheels(it, w)
  if (it.s) return
  it.ajar -= dt
  if (it.ajar <= 0) Object.assign(it, { phase: null, high: hangs, ajar: 0 })
}

/** Where the three of them are while they have something to do with her. */
function gather(it, w) {
  const come = Math.min(1, it.phase === 'come' ? it.clock / 2.2 : it.phase === 'fall' ? 0 : 1)
  const { x, y } = it.line.at(it.s)
  const far = 150 * (1 - come)
  const places = [
    ['porter', x + 34 + far, y, -1],
    ['otherPorter', it.phase === 'come' ? x - 34 + far * 1.5 : x - 34, y, 1],
    ['curator', it.x + 62 + far, it.y + 16, -1],
  ]
  for (const [name, u, v, dir] of places) {
    const who = find(it, name)
    if (!who) continue
    Object.assign(who, { x: u, y: v, dir, walking: come < 1 && it.phase === 'come', sleeping: false })
  }
}

const kind = {
  always: true,
  layer: 0,
  reach: 14,
  start(it, w) {
    it.phase = it.said = null
    it.open = it.veil = it.s = it.clock = it.ajar = 0
    it.high = hangs
    it.had = w.gear.has('handheld')
    it.bed = { kind: bed, land: it.land, of: it, has: null }
    const to = it.to.map(([c, r]) => ({ x: it.x + 16 * c, y: it.y + 16 * r, bend: 8 }))
    it.line = track([{ x: it.x, y: it.y }, ...to])
  },
  prompt: () => null,
  wants: (it, w) => (!w.gear.has('handheld') ? 'Swap' : null),
  // Something on her head, and the cushion never notices.
  use(it, w, h) {
    const { carried } = w
    w.carried = null
    h.carry = false
    entrust(w, carried, it.bed)
    it.land.kept.swap = carried.what
    it.had = true
    w.noise('plate', it.x, it.y)
    const gift = find(it, it.shows)
    return gift.kind.use(gift, w, h)
  },
  step(it, w, dt) {
    const has = w.gear.has('handheld')
    // She holds it up first, and is allowed to be glad about it.
    if (has && !it.had && !w.hero.ride) {
      it.had = true
      // Wet ink leaves exactly the weight of a visitor. Leave it on
      // the dais before taking the gift and the porter sees a new exhibit.
      const mark=w.gear.tools.pocket.print
      if(mark && Math.abs(mark.x-it.x)<16 && Math.abs(mark.y-it.y)<5){
        it.land.kept.swap='ink'
        w.noise('plate',it.x,it.y)
        w.save()
      } else if (Math.abs(w.hero.x - it.x) < 60 && Math.abs(w.hero.y - it.y) < 30) capture(it, w)
    }
    if (it.phase) {
      if (it.phase === 'away') leave(it, w, dt)
      else if (w.hero.ride?.land !== it.land.id)
        return void Object.assign(it, { phase: null, high: hangs, s: 0, ajar: 0, veil: 0 })
      return gather(it, w)
    }
    unfold(it, w, dt, 18)
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    if (it.ajar > 0) hatch(it, b)
    const { x: u, y: v } = it.line.at(it.s)
    if (['roll', 'open', 'away'].includes(it.phase)) cart(b.ctx, u, v + 9)
    // A slot with a brass edge, for something round and rather large.
    b.d(ink, x - 27, y - vault - 3, 54, 5)
    b.d('#d08a5c', x - 26, y - vault - 2, 52, 2)
    b.d('#ffcf6d', x - 26, y - vault - 2, 52, 1)
  },
  near(it, b) {
    const { x, y } = it.line.at(it.s)
    if (it.phase !== 'away') {
      if (it.s) glass(b.ctx, x, y + 2 - R(it.high))
      else cut(b.ctx, R(x) - 30, R(y) - vault, 60, vault + 4, () => glass(b.ctx, x, y + 2 - R(it.high)))
      if (it.veil > 0) {
        // Drawn from both sides towards the middle.
        const { ctx } = b
        const half = R(((wide + 10) / 2) * it.veil)
        const edge = R(x) - (wide + 10) / 2
        for (const left of [edge, edge + wide + 10 - half])
          cut(ctx, left, R(y) - 70, half, 80, () => curtain(ctx, x, y + 1))
      }
    }
    if (it.phase) return
    const { swap } = it.land.kept
    if(swap==='ink') {
      for(const u of [-5,5]){
        b.d(ink,it.x+u-3,it.y-20,6,9)
        b.d('#5589db',it.x+u-2,it.y-19,4,7)
        b.d('#dfeee0',it.x+u-1,it.y-18,2,2)
      }
    }
    const lines = !it.had ? labels.handheld : swap ? labels.swap : labels.girl
    card(b, lines, it.x, it.y - 60, it.open)
  },
}

// The way down is open for as long as they need it, and then nobody could say where it was.
function hatch(it, b) {
  const end = it.line.at(it.line.length)
  const top = R(it.y) + 4
  const half = R(46 * it.ajar)
  if (half < 2) return
  const [x, tallness] = [R(end.x), R(end.y) - 78 - top]
  b.d(ink, x - half - 3, top, 2 * half + 6, tallness)
  b.d('#1d1330', x - half, top, 2 * half, tallness)
  for (let v = 14; v < tallness; v += 22) b.d('#35203a', x - half, top + v, 2 * half, 3)
  for (const u of [-half - 3, half]) b.d('#7b4442', x + u, top, 3, tallness)
}

/**
 * The bell of glass over the best piece of the museum. Whoever takes it (the gift with the id `shows`) without
 * giving anything for it is taken for the piece itself, and goes the way of `to`, squares from here. `sets` is
 * on for good from then on.
 * @param {{ shows: string, sets: string, to: number[][], [more: string]: any }} options
 */
export const bell = ({ shows, sets, to, ...more }) => ({ kind, shows, sets, to, w: 44, h: 60, ...more })

const clean = still(34, 66, (b) => {
  // Four bricks that nobody has laid badly.
  for (let n = 0; n < 4; n++) {
    b.d(ink, 0, 16 * n, 34, 17)
    b.d('#9f514b', 1, 16 * n + 1, 32, 15)
    b.d('#c57351', 1, 16 * n + 1, 32, 1)
    b.d('#7b4442', 1, 16 * n + 14, 32, 2)
  }
})
export const tidyWall = (more = {}) => ({
  kind: { layer: -1, paint: (it, b) => clean(b.ctx, it.x, it.y) },
  w: 34,
  h: 66,
  free: true,
  ...more,
})
