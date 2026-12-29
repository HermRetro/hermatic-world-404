import { mousePoses } from '../../kit/parts/creatures/mouse.js'
import { done } from '../../kit/parts/finds/done.js'
import { arrow } from './arrow.js'
import { cabinetOf, giveTo, lay, roll, small, whereIs } from './cabinet.js'

// The mouse in the cabinet. It knows two things, a crumb and its sock, and takes the one to the other. It is
// never in a hurry and never does anything else, and outside a giant does what it does.
const [run, reach, sit, nibble, crouch] = mousePoses
const near = 160
const biting = 0.45
const eating = 1.6
const chewing = 5
const wary = 1.2
const looking = 0.25

const arrowOf = (land) => land.things.find((one) => one.kind === arrow().kind)

// She is too near and on her feet.
function scared(it, w) {
  const h = w.hero
  const cabinet = cabinetOf(it.land)
  const beside = Math.abs(h.x - cabinet.x) - cabinet.w / 2
  return beside < near && Math.abs(h.y - cabinet.y) < 120 && !(h.sit > 0.3)
}

function mood(it, w, name) {
  it.mood = name
  it.since = w.time
}

// Whether there is nothing more to do: the tin has a crumb, and nothing lies where that leads to.
const idle = (it, w, one) =>
  w.on(it.land, 'free') && whereIs(it.land, 'crumb') === 1 && !one.kind.sees(one, w, 1)

const moods = {
  // To the crumb, wherever it lies. With the crumb in her hands it sits and thinks.
  go(it, w, dt, one) {
    const crumb = whereIs(it.land, 'crumb')
    if (!crumb) return void (it.pace = 0)
    if (idle(it, w, one)) return mood(it, w, 'home')
    if (!walk(it, w, dt, one, crumb)) return
    mood(it, w, 'wait')
  },
  wait(it, w, dt, one) {
    const crumb = whereIs(it.land, 'crumb')
    if (one.goal !== String(crumb)) return mood(it, w, 'go')
    if (w.time < it.since + looking) return
    it.since = w.time
    if (idle(it, w, one)) return mood(it, w, 'home')
    if (!one.kind.sees(one, w, crumb)) return
    it.source = crumb
    mood(it, w, 'bite')
  },
  bite(it, w, dt, one) {
    if (w.time < it.since + biting) return
    if (whereIs(it.land, 'crumb') !== it.source || !one.kind.take(one, w, it.source))
      return mood(it, w, 'go')
    giveTo(w, it.land, 'crumb', it)
    mood(it, w, 'bring')
  },
  bring(it, w, dt, one) {
    if (!one.held) return mood(it, w, 'back')
    const sock = whereIs(it.land, 'sock')
    if (!sock) return void (it.pace = 0)
    if (!one.kind.crowded(one, w, sock) && !walk(it, w, dt, one, sock)) return
    if (!one.kind.put(one, w, sock)) return mood(it, w, 'no')
    it.at = sock
    mood(it, w, 'eat')
  },
  // Out of the sock with the hole it is gone before the first bite. Anywhere else there is a shelf under it.
  eat(it, w) {
    if (it.has && it.at === 2 && !w.found.has('sent:arrow')) roll(w, it.land, 2)
    const long = it.has ? chewing : eating
    if (it.has && w.time > it.since + 0.6 && w.time > (it.chews ?? 0)) {
      it.chews = w.time + 0.9
      w.call('nibble', it.x, it.y, it, 110)
    }
    if (w.time < it.since + long) return
    if (it.has) roll(w, it.land, 0)
    mood(it, w, 'go')
    if (w.on(it.land, 'free')) told(it, w)
  },
  // No room for what it brought. Everything back.
  no(it, w, dt, one) {
    if (!one.kind.shakes(one, w)) mood(it, w, 'back')
  },
  back(it, w, dt, one) {
    if (!it.has) return mood(it, w, 'go')
    if (!walk(it, w, dt, one, it.source)) return
    if (one.held) one.kind.put(one, w, it.source)
    lay(w, it.land, 'crumb', it.source)
    mood(it, w, 'pause')
  },
  pause(it, w) {
    if (w.time > it.since + 3) mood(it, w, 'go')
  },
  // Over the bin, where it has let go of so much.
  home(it, w, dt, one) {
    if (!idle(it, w, one)) return mood(it, w, 'go')
    if (!walk(it, w, dt, one, 2)) return
    told(it, w)
    one.kind.settle(one, w)
    mood(it, w, 'sleep')
  },
  sleep(it, w, dt, one) {
    if (w.time < it.since + looking) return
    it.since = w.time
    if (!idle(it, w, one)) mood(it, w, 'go')
  },
}

function told(it, w) {
  const one = arrowOf(it.land)
  done(w, it, { x: one.x + 30, y: one.y + 50 })
}

function walk(it, w, dt, one, n) {
  const { x, y } = one
  const there = one.kind.travel(one, w, dt, n)
  const [dx, dy] = [one.x - x, one.y - y]
  it.pace = Math.hypot(dx, dy) / dt / 8
  if (dx) it.dir = Math.sign(dx)
  it.climbs = dy ? Math.sign(dy) : 0
  return there
}

// Whoever has read the letter moves house by itself, as soon as nobody looks.
function moves(it, w) {
  const { land } = it
  if (!w.found.has('sent:arrow') || w.on(land, 'free') || land.kept.sock === 3 || !whereIs(land, 'sock'))
    return
  if (whereIs(land, 'crumb') === 3) lay(w, land, 'crumb', 1)
  lay(w, land, 'sock', 3)
}

const kind = {
  always: true,
  layer: 3,
  fast: true,
  start(it) {
    Object.assign(it, { has: null, dir: 1, pace: 0, climbs: 0, clock: 0, calm: -9, since: -9 })
    it.mood = 'go'
    it.called = -1
  },
  touchedBy: {
    // Call from the other side of the drawers. For a little while she
    // can watch the parcel move without needing to sit, or run ahead.
    flag(it, w) {
      it.calm = w.time
      it.called = w.time + 6
      w.noise('nibble', it.x, it.y)
      return 'operate'
    },
  },
  hear(it, w, { name }) {
    const one = arrowOf(it.land)
    if (one) one.kind.listens(one, w, name)
  },
  seat: (it) => [it.x + it.dir * 7, it.y - (it.pace ? 1 : 2)],
  step(it, w, dt) {
    const one = arrowOf(it.land)
    if (one) {
      it.clock += dt
      it.pace = 0
      if (scared(it, w) && w.time > it.called) it.calm = w.time + wary
      else moves(it, w)
      it.ducks = w.time < it.calm
      const still = it.mood === 'sleep' || (it.mood === 'wait' && w.time > it.since + looking / 2)
      it.dozes = one.kind.dozes(one, w, dt, still)
      if (it.dozes) it.since += dt
      else if (!it.ducks) moods[it.mood](it, w, dt, one)
      else if (it.mood !== 'sleep') it.since += dt
      ;[it.x, it.y] = small(cabinetOf(it.land), one)
    }
  },
  paint(it, b, w, t) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const step = w.reduced ? 0 : Math.floor(it.clock * 12) % 2
    const { ctx } = b
    if (it.dozes) return asleep(b, x, y, it, w, t)
    if (it.pace && it.climbs) {
      // Up and down the pegs it goes along the wall.
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate((it.climbs * Math.PI) / 2)
      ;[run, reach][step](b, 0, 4, 1)
      ctx.restore()
      return
    }
    tail(b, x, y, it, w, t)
    if (it.pace) return [run, reach][step](b, x, y, it.dir)
    if (it.ducks) return crouch(b, x, y, it.dir)
    if (it.mood === 'sleep') return asleep(b, x, y, it, w, t)
    const chews = it.mood === 'eat' && it.has && !w.reduced && Math.floor(t * 6) % 2
    ;(chews ? nibble : sit)(b, x, y, it.dir)
  },
}

function tail(b, x, y, it, w, t) {
  for (let i = 0; i < 9; i++) {
    const v = it.ducks || w.reduced ? 0 : Math.sin(i * 0.6 - t * (it.pace ? 12 : 2)) * i * 0.2
    b.d('#e08a80', x - it.dir * (5 + i), y - 2 + v)
  }
}
// Rolled up like a bun, and one breath every three seconds.
function asleep(b, x, y, it, w, t) {
  crouch(b, x, y + (w.reduced ? 0 : Math.round(0.5 + 0.5 * Math.sin(t * 2))), it.dir)
}

/** The mouse, and with it everything the Arrow does. Keeps `sets` of the land when it has eaten at last. */
export const mouse = (more = {}) => ({ kind, id: 'mouse', w: 14, h: 10, free: true, ...more })
