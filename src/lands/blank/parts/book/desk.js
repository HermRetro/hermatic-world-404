// The table in the House, with the visitors' book on it. E opens the leaf large before her: the arrows lead
// the pen from square to square, E fills or clears one, E held draws on, Jump closes. A finger or the mouse draws as well. Whatever is on the open
// leaf stands on the sheet in the Picture. Beside the table the floor is worn where a chair once stood; with
// the Chair there she sits down to it.
//
// `land.state.desk` is the table: `open` while she draws, `u` and `v` where the pen is.
import { equipped } from '../../../../game/inventory.js'
import { prompts } from '../../../words.js'
import { boxFits } from '../../../kit/boxes.js'
import { hand, slideOff } from '../../../kit/parts/loads/holders.js'
import { ring } from '../../../kit/ring.js'
import { ink } from '../line/paint.js'
import { size } from '../../../kit/tiles.js'
import { across, down, picture } from '../../look/places.js'
import { touched } from './finger.js'
import { book, leaves, tall, wide } from './leaves.js'

/** The pen goes on by itself when an arrow is held: first after so long, then so often. */
const glides = { after: 0.24, every: 0.055 }
/** Seconds for all new squares to appear on the sheet, one after another, but no more than this for one. */
const laying = { all: 2.6, one: 0.16 }
const chairAt = { from: 6, high: 3 }

const ways = [
  ['left', -1, 0],
  ['right', 1, 0],
  ['up', 0, -1],
  ['down', 0, 1],
]

function movePen(it, w, u, v) {
  // Beyond the last square of the last row lies the turned corner.
  const corner = u === wide && v >= tall - 1
  if (it.u === wide && u < wide) v = Math.min(v, tall - 1)
  const to = corner
    ? [wide, tall - 1]
    : [Math.max(0, Math.min(wide - 1, u)), Math.max(0, Math.min(tall - 1, v))]
  if (to[0] === it.u && to[1] === it.v) return
  ;[it.u, it.v] = to
  w.noise('tick', w.hero.x, w.hero.y - 40, { volume: 0.18, pitch: 1.2 })
}

function draw(it, w, on) {
  const { land } = it
  if (it.u === wide || !land.state.book.set(land.kept.leaf, it.u, it.v, on)) return
  it.changed = true
  w.noise(on ? 'pencil' : 'rustle', w.hero.x, w.hero.y - 40, { volume: 0.35, pitch: 1.3 - it.v * 0.04 })
}

function turn(it, w) {
  it.land.kept.leaf = (it.land.kept.leaf + 1) % leaves
  it.changed = true
  w.noise('paper', w.hero.x, w.hero.y - 40)
}

// What a finger did since the last step. On a narrow screen the leaf keeps still under it, and goes on only when
// it is lifted at a side.
function trace(it, w) {
  for (const { u, v, begins, lifts } of it.touches.splice(0)) {
    if (lifts) {
      const { from, seen } = it.lies
      if (it.u < from + 2 || it.u > from + seen - 3) it.goal = it.u
      it.traces = null
    } else if (begins) {
      movePen(it, w, u, v)
      if (u === wide) turn(it, w)
      else draw(it, w, (it.traces = !it.land.state.book.has(it.land.kept.leaf, u, v)))
    } else if (it.traces !== null && u < wide) {
      // A quick finger leaves no gap.
      const [a, b] = [it.u, it.v]
      const far = Math.max(Math.abs(u - a), Math.abs(v - b))
      for (let n = 1; n <= far; n++) {
        movePen(it, w, Math.round(a + ((u - a) * n) / far), Math.round(b + ((v - b) * n) / far))
        draw(it, w, it.traces)
      }
    }
  }
}

// One step of the pen. Everything else rests while she draws.
function write(it, w, input, dt) {
  it.age += dt
  it.rise = w.reduced ? 0 : Math.round(24 * Math.max(0, 1 - it.age / 0.25) ** 2)
  if (input.jump || input.back) return close(it, w)
  if (it.age < 0.2) return
  trace(it, w)
  if (input.tool && equipped(w) === 'lens') {
    it.revealed = !it.revealed
    w.noise('lens-click', it.x, it.y)
  }
  const held = ways.find(([key]) => input[key])
  if (!held) it.key = null
  else if (it.key !== held[0]) Object.assign(it, { key: held[0], wait: glides.after, go: true })
  else {
    it.wait -= dt
    if (it.wait <= 0) Object.assign(it, { wait: it.wait + glides.every, go: true })
  }
  if (input.use) {
    if (it.u === wide) turn(it, w)
    else {
      it.fills = !it.land.state.book.has(it.land.kept.leaf, it.u, it.v)
      draw(it, w, it.fills)
    }
  }
  if (!input.holdUse) it.fills = null
  if (it.go) {
    movePen(it, w, it.u + held[1], it.v + held[2])
    it.goal = it.u
    if (it.fills !== null && it.fills !== undefined) draw(it, w, it.fills)
  }
  it.go = false
  // On a narrow screen the leaf slides along under the pen.
  it.view += (it.goal - it.view) * Math.min(1, dt * 8)
}

function openBook(it, w, h) {
  const seat = it.chair
  const from = h.x
  const to = it.x - 24
  Object.assign(it, {
    open: true,
    revealed: w.time < it.focus,
    age: 0,
    changed: false,
    key: null,
    fills: null,
    view: it.u,
    goal: it.u,
    traces: null,
    go: false,
  })
  it.forget?.()
  it.forget = touched(it)
  w.noise('paper', it.x, it.y - 20)
  h.dir = 1
  h.ride = {
    land: it.land.id,
    stance: seat ? 'sit' : 'stand',
    safe: true,
    prompt: () => (it.u === wide ? 'Turn' : 'Draw'),
    step(_, input, dt) {
      h.vx = h.vy = 0
      const u = w.reduced ? 1 : Math.min(1, (it.age + dt) / 0.3)
      h.x = from + (to - from) * u
      h.y = seat ? it.y - size * u : it.y
      write(it, w, input, dt)
    },
  }
}

function close(it, w) {
  const h = w.hero
  h.ride = null
  h.buffer = 0
  h.lastFloor = h.y
  it.open = false
  it.forget()
  w.noise('shut', it.x, it.y - 20, { volume: 0.4 })
  if (!it.changed) return
  const { state, kept } = it.land
  const goal = state.book.leaf(kept.leaf)
  const list = []
  goal.forEach((on, n) => {
    if (on !== state.shown[n]) list.push(n)
  })
  // As they were drawn: from the right, where the lines arrive, column by column.
  list.sort((a, b) => (b % wide) - (a % wide) || a - b)
  if (!list.length) return
  const each = Math.min(laying.one, laying.all / list.length)
  state.laying = { list, goal, each, at: -0.7, last: -1, wet: 1 }
  const [u, v] = middle(list)
  w.glance(across(picture.left + u), down(picture.top + v), 3 + list.length * each)
  w.save()
}

const middle = (list) => {
  const cols = list.map((n) => n % wide)
  const rows = list.map((n) => Math.floor(n / wide))
  const half = (all) => (Math.min(...all) + Math.max(...all) + 1) / 2
  return [half(cols), half(rows)]
}

// One square after another arrives on the sheet, with the sound of the pen.
function lay(it, w, dt) {
  const { state } = it.land
  const now = state.laying
  if (!now) return
  now.at += dt
  while (now.at >= 0 && now.list.length) {
    const n = now.list.shift()
    state.shown[n] = now.goal[n]
    now.at -= now.each
    now.last = now.goal[n] ? n : -1
    const [x, y] = [across(picture.left + (n % wide)), down(picture.top + Math.floor(n / wide))]
    w.noise(now.goal[n] ? 'pencil' : 'rustle', x, y, {
      volume: 0.5,
      pitch: 1.4 - Math.floor(n / wide) * 0.05,
    })
    if (now.goal[n] && !state.firstDot) state.firstDot = { x: x + 8, y, at: w.time }
  }
  now.wet = w.reduced ? 1 : Math.min(1, now.at / now.each + 1)
  if (!now.list.length && now.at > -now.each / 2) state.laying = null
}

const kind = {
  always: true,
  reach: 10,
  layer: -1,
  acceptsTool: (it, w) => !w.hero.old && !it.open,
  touchedBy: {
    lens(it, w) {
      it.focus = w.time + 15
      w.noise('lens-click', it.x, it.y - 24)
    },
  },
  start(it) {
    const { state, kept } = it.land
    Object.assign(it, {
      open: false,
      focus: -1,
      u: wide - 1,
      v: 2,
      view: wide,
      rise: 0,
      age: 0,
      chair: null,
    })
    state.desk = it
    state.shown = state.book.leaf(kept.leaf)
    state.laying = null
  },
  prompt: () => 'Draw',
  // Two dents where the chair legs used to be. Appoint that one
  // place, so she needn't release a heavy chair on a precise pixel.
  wants(it, w, one) {
    if (one.land !== it.land || one.name !== 'chair' || !w.hero.ground || Math.abs(w.hero.y - it.y) > 4)
      return null
    return boxFits(w, one, it.x - 32, it.y - one.h, it.x - 16, it.y) ? prompts.place : null
  },
  use(it, w, h) {
    const one = w.carried
    if (one) {
      if (!kind.wants(it, w, one)) return 'locked'
      w.carried = null
      h.carry = false
      hand(w, one, it.x - 24, it.y)
      if (!w.reduced) slideOff(one, -1)
      return 'drop'
    }
    openBook(it, w, h)
    return 'read'
  },
  step(it, w, dt) {
    const h = w.hero
    // Whatever takes her away from here closes the book.
    if (it.open && !(h?.ride && h.ride.stance && h.ride.land === it.land.id)) {
      it.open = false
      it.forget()
    }
    lay(it, w, dt)
    const one = it.land.things.find((other) => other.what === 'chair' || other.name === 'chair')
    const there =
      one &&
      w.carried !== one &&
      Math.abs(one.x - (it.x - 24)) <= chairAt.from &&
      Math.abs(one.y - it.y) < chairAt.high
    it.chair = there ? one : null
    if (there && !w.on(it.land, 'chair')) {
      w.set(it.land, 'chair', true, true)
      ring(w, it.land, one.x, one.y - 14)
      w.noise('done-mend', one.x, one.y - 14)
      w.event ??= 'mend'
    }
  },
  paint(it, b, w) {
    const { x, y } = it
    // Where a chair has stood for a long time: two dents and the floor worn between them.
    b.d('#b9b4b0', x - 32, y, 16, 1)
    b.d('#e9e4d4', x - 30, y + 1, 12, 1)
    for (const u of [-32, -18]) b.d('#8f8c94', x + u, y, 3, 2)
    if (w.carried?.name === 'chair' && Math.abs(w.hero.x - x) < 96 && Math.abs(w.hero.y - y) < 40) {
      for (const u of [-32, -19]) {
        b.d('#ba7653', x + u, y - 4, 3, 5)
        b.d('#ffc888', x + u, y - 1, 3, 1)
      }
    }
    // The table, in ink, with a drawer.
    b.d(ink, x - 15, y - 22, 34, 4)
    b.d('#fffdf2', x - 13, y - 21, 26, 1)
    for (const u of [-13, 14]) b.d(ink, x + u, y - 18, 3, 18)
    b.d(ink, x - 10, y - 18, 24, 7)
    b.d('#fffdf2', x - 9, y - 17, 22, 5)
    b.d(ink, x + 1, y - 15, 2, 2)
    // The book lies open, and the pen in it.
    b.d(ink, x - 11, y - 27, 24, 5)
    b.d('#fffdf2', x - 10, y - 26, 10, 3)
    b.d('#fff3bb', x + 1, y - 26, 11, 3)
    for (const v of [-25, -24]) b.d('#d3cdc2', x - 8, y + v, 6, 1)
    if (it.open) return
    if (w.time < it.focus) {
      b.d('#4888a2', x + 1, y - 26, 11, 3)
      b.d('#b8efdc', x + 5, y - 26, 5, 3)
    }
    // It is not dry.
    b.line(ink, x + 6, y - 27, x + 12, y - 38, 2)
    b.d('#ed965b', x + 12, y - 39, 2, 2)
    b.d(ink, x + 4, y - 25, 2, 1)
    if (!w.reduced && Math.floor(w.time * 0.7) % 4 === 0) b.d('#fffdf2', x + 7, y - 30, 1, 1)
  },
}

export const desk = (more) => ({ kind, w: 34, h: 26, ...more })

/** What the land puts back before anything stands there. */
export const readBook = ({ kept, state }) => {
  state.book = book(kept.leaves)
  kept.leaf = Math.max(0, Math.min(leaves - 1, Math.floor(kept.leaf)))
  state.shown = state.book.leaf(kept.leaf)
  Object.defineProperty(kept, 'leaves', {
    enumerable: true,
    configurable: true,
    get: () => state.book.text(),
  })
}
