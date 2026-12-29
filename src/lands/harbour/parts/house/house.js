import { ink } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { washed } from '../../look/built.js'
import { look } from '../../look/index.js'
import { people } from '../../texts.js'
import { done } from '../../../kit/parts/finds/done.js'
import { hatch } from '../../../kit/parts/gates/hatch.js'
import { spring } from '../../../kit/parts/movers/machinery.js'
import { toward } from '../../../kit/numbers.js'
import { machine, body } from '../../../kit/parts/movers/shared.js'
import { size } from '../../../kit/tiles.js'
import { hanger, kettle, parlour, pot, stove, window } from './art.js'
import { height, listen, near, shuttered, votes } from './wishes.js'

// The House Between. Two people both want it, so it hangs in the middle of the sky, and whoever gives a third vote
// may go along. Its ropes run on a cable, and one can let it down as well, as far as Bell Rock.
const R = Math.round
// Its hatches are named one square inside, where nothing of the sky is beside them.
const map = [
  '  @@@@..@@@@  ',
  '@@@@@@h.@@@@@@',
  '=............=',
  '=............=',
  '=............=',
  '=............=',
  '=............=',
  '..............',
  '..k...........',
  '......f.......',
  '%%%%%%..%%%%%%',
]
const [reach, deep] = [18 * size, 13 * size]
const [pace, slow] = [48, 40]
// Built, not grown: none of what the weather does to the rock.
const papered = {
  ...look,
  passes: [],
  back: washed({ tones: ['#4a3d5c', '#5f4a68', '#745a72', '#8a6c78'], gap: '#3d3050' }),
}

const cableAt = (it) => it.land.top + 30 * size + 4
const topOf = (it) => R(it.y) - it.h
const inside = (it, h) =>
  Math.abs(h.x - it.x) < it.w / 2 - 6 && h.y > topOf(it) + 34 && h.y <= it.y - size + 2
/** Down on Bell Rock, where the stud opens both its hatches. */
const landed = (it) => it.sunk >= deep - 2 && Math.abs(it.off) < 4

// It brakes over its last two squares, whatever the way was.
function drive(it, name, goal, fast, dt) {
  const rest = goal - it[name]
  const speed = name + 'Pace'
  const most = Math.min(fast, Math.sqrt(2 * 40 * Math.abs(rest)) + 3)
  it[speed] = toward(it[speed], Math.sign(rest) * most, dt * 90)
  return Math.abs(rest) < 0.4 ? goal : it[name] + it[speed] * dt
}

function depth(it, order) {
  if (order === 'down') return deep
  // While they talk about it, it dips a square, and comes back with the answer.
  const now = it.land.state.talk?.now?.read
  const dips = !order && now?.thing === 'kettle' && now.act === 'up' && now.turned
  return dips ? size : 0
}

const houseKind = machine({
  start(it) {
    it.off = it.sunk = 0
    it.offPace = it.sunkPace = 0
    it.shut = it.lift = it.liftV = it.swing = it.swingV = 0
    it.rode = null
    it.pulls = {}
  },
  step(it, w, dt) {
    listen(it, dt)
    const order = height(it)
    const held = order === 'hold'
    const before = [it.off, it.sunk]
    const goal = votes(it) * reach
    if (held) it.offPace = it.sunkPace = 0
    else {
      it.off = drive(it, 'off', goal, pace, dt)
      it.sunk = drive(it, 'sunk', depth(it, order), slow, dt)
    }
    if (it.off !== before[0] || it.sunk !== before[1]) {
      if (!it.go(...wayOf(it))) {
        // It does not squeeze anybody.
        ;[it.off, it.sunk] = [it.x - it.x0, it.y - it.y0]
        it.offPace = it.sunkPace = 0
      }
      if (R(before[0] / 30) !== R(it.off / 30) || R(before[1] / 30) !== R(it.sunk / 30))
        w.noise('creak', it.x, topOf(it), { soft: true })
    }
    const moves = it.off !== before[0] || it.sunk !== before[1]
    if (it.moves && !moves) w.call('knock', it.x, it.y, it, 320)
    if (moves !== it.moves) it.swingV += moves ? -14 : 14
    it.moves = moves
    spring(it, 'swing', -it.offPace * 0.04, dt, 30, 2)
    it.shut = toward(it.shut, shuttered(it) ? 1 : 0, dt * 2)
    crossing(it, w)
  },
  under(it, b, w, t) {
    const [left, top] = [R(it.x) - it.w / 2, topOf(it)]
    const swing = w.reduced ? 0 : it.swing + Math.sin(t * 1.1) * 0.8
    for (const u of [24, it.w - 24]) hanger(b, left + u, cableAt(it) + sag(it, left + u), top + 6)
    chimney(b, left + 176, top - 14, w.reduced ? 0 : t)
    for (const [n, u] of [24, 72, 152, 200].entries())
      if (n !== 3 || w.kept(it))
        pot(b, left + u, it.y - 2, 14 + (n % 2) * 9, swing * (1 + (n % 3) * 0.3), n === 3)
  },
})

// How far the cable hangs through where a wheel is.
function sag(it, x) {
  const part = (x - (it.x0 - 28 * size)) / (55 * size)
  return 4 * 0.7 * size * part * (1 - part) + 2
}

// Whoever goes in on one side and comes out at the other has seen how it is done.
function crossing(it, w) {
  const h = w.hero
  if (inside(it, h)) {
    if (!it.moves && Math.abs(it.off) > reach - 2) it.rode ??= Math.sign(it.off)
    if (it.rode && it.off * it.rode < -reach + 2) done(w, it, { y: it.y - 60 })
  } else it.rode = null
}

function chimney(b, x, y, t) {
  b.d(ink, x - 9, y - 6, 19, 22)
  b.d('#767e9c', x - 8, y - 4, 17, 20)
  b.d('#8d93ab', x - 8, y - 4, 8, 20)
  for (let v = 1; v < 18; v += 5) b.d('#5d6787', x - 8, y + v, 17, 1)
  b.d(ink, x - 11, y - 8, 23, 5)
  b.d('#ead9b4', x - 10, y - 7, 21, 2)
  // Its smoke leans to the left at any time of the day.
  for (let n = 0; n < 6; n++) {
    const age = (t * 0.28 + n / 6) % 1
    const [u, v] = [x - age * age * 58, y - 10 - age * 34]
    const r = 2 + age * 6
    b.disk(age < 0.5 ? '#767e9c' : '#5a6284', u, v, R(r), R(r * 0.8))
  }
}

function obey(it, w, order) {
  // The votes are counted where the lines are. Here one only hears that they pull.
  if (order.act === 'hold' && order.turned) {
    it.swingV += 60
    w.call('creak', it.x, topOf(it), it, 400)
  } else if (order.act && order.act !== 'where') w.call('ropes', it.x, topOf(it), it, 320)
  const { kettle: says } = people
  const lines = { up: order.turned ? says.down : says.up, hold: order.turned ? says.loose : says.hold }
  const text = order.act === 'where' ? (order.turned ? says.hidden : says.where) : lines[order.act]
  if (text && inside(it, w.hero)) w.say(text, it.boiler ?? it)
  return true
}

const kind = {
  ...houseKind,
  heavy: true,
  obey,
  left: (it, w) => w.begin(it),
  told: (it, order) => (order.act === 'hold' && order.turned ? 'loose' : null),
}

const wayOf = (it) => [it.x0 + (it.off ?? 0), it.y0 + (it.sunk ?? 0)]

// What can be seen through the open wall: the room, and the kettle that is always about to boil.
const roomKind = {
  layer: -3,
  reach: 14,
  start(it) {
    it.lid = it.lidV = 0
    it.said = 0
  },
  prompt: () => 'Listen',
  use(it, w) {
    const { first, again, later } = people.kettle
    w.say([first, again, ...later][Math.min(it.said, 1 + later.length)], it)
    it.said = it.said > later.length ? 1 : it.said + 1
    it.lidV = 60
    w.noise('kettle', it.x, it.y)
    return 'operate'
  },
  step(it, w, dt) {
    it.house ??= it.land.things.find((one) => one.name === 'house')
    if (it.house) it.house.boiler = it
    spring(it, 'lid', 0, dt, 200, 8)
    if (it.lid < 0) it.lid = 0
    // It rattles now and then.
    if (w.ticks % 500 === 0) it.lidV = 30
  },
  paint(it, b, w, t) {
    const { house } = it
    if (!house) return
    const x = R(house.x)
    const foot = R(house.y) - size
    const dark = house.shut > 0.8
    for (const u of [-38, 86]) window(b, x + u, foot - 104, house.shut)
    for (const u of [-112, 107]) post(b, x + u, foot)
    parlour(b.ctx, x, foot)
    stove(b.ctx, x - 64, foot)
    kettle(b, x - 66, foot - 27, R(it.lid))
    for (let n = 0; n < 3 && !w.reduced; n++) {
      const age = (t * 0.7 + n / 3) % 1
      b.d(
        age < 0.5 ? '#cfc6b4' : '#8a86a6',
        x - 55 + age * 6 + Math.sin(t * 3 + n) * 2,
        foot - 40 - age * 14,
        2,
        2,
      )
    }
    // The hand of the dial leans to whoever pulls harder.
    const a = -Math.PI / 2 + votes(house)*1.1
    // The three movable pins belong to Ada, the Lee, and Bram. A
    // reversed order pulls the corresponding pin the other way.
    for (const [n,mast] of ['ada','lee','bram'].entries()) {
      const pull = house.pulls[mast]
      const way = pull?.act === 'come' ? (mast === 'bram' ? 1 : -1) * (pull.turned ? -1 : 1) : 0
      const u = x-12+n*10
      b.d(ink,u-4,foot-71,9,5)
      b.d(way ? '#ffcc87' : '#6b7ba6',u-1+way*3,foot-70,3,3)
    }
    b.line(ink, x - 2, foot - 88, x - 2 + Math.cos(a) * 7, foot - 88 + Math.sin(a) * 7, 2)
    b.d(ink, x + 10, foot - 128, 1, 26)
    b.d(ink, x + 4, foot - 103, 13, 6)
    b.d(dark ? '#6d3945' : '#ffcc87', x + 5, foot - 102, 11, 4)
    if (!dark) emit(b.ctx, x + 10, foot - 96, 96, '#ffcc87', 0.75)
    emit(b.ctx, x - 64, foot - 12, 40, '#f39b57', 0.8)
  },
}
// The two doors are always open. Each has a post, and a lintel in the wall.
function post(b, x, foot) {
  b.d(ink, x - 1, foot - 48, 7, 48)
  b.d('#6d3945', x, foot - 48, 5, 48)
  b.d('#c57351', x, foot - 48, 1, 48)
}

const room = { kind: roomKind, w: 26, h: 40, dx: 6, free: false }

const opens = (w, it) => {
  const house = it.land.things.find((one) => one.name === 'house')
  return w.on(it.land, 'bellrock') && !!house && landed(house)
}

export const house = (more) =>
  body(kind, {
    map,
    look: papered,
    chains: null,
    path: wayOf,
    obeys: 'kettle',
    by: near,
    things: {
      k: room,
      h: hatch({ id: 'house-roof', dy: -size, when: opens, style: 'wood' }),
      f: hatch({ id: 'house-flap', dy: size, when: opens, style: 'wood' }),
    },
    ...more,
  })
