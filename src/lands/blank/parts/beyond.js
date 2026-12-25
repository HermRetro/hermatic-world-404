// The Light Behind the Paper, and Her Shadow. Whoever goes along the sheet the first time sees a light on its
// other side come towards her, and in it somebody in a cloak, as large as she is, who stops when she stops.
// They meet at the bench. Sits she down there, the lantern goes up and the other one turns her head.
//
// Later she walks behind the sheet herself, in the cloak, with the lantern. Then a shadow comes towards her on
// the white side, with headphones. It is the same meeting, and it goes the way it went.
import { done } from '../../kit/parts/finds/done.js'
import { at } from '../../kit/place.js'
import { across, down, fold, stamp } from '../look/places.js'
import { girl, round } from '../look/shade.js'

/** The place of the bench behind; in front it is as far from the fold on the other side. */
export const bench = { x: across(74) + 8, y: down(37) }
const front = 2 * fold - bench.x
const radius = 44
/** She has to sit so long, and so near. */
const [patience, near] = [3, 34]
/** They never stand in one another: where both would be at the bench the other one waits beside it. */
const aside = 28
const quickest = 190

const level = (h) => Math.abs(h.y - bench.y) < 12
const toward = (from, to, most) => from + Math.max(-most, Math.min(most, to - from))

// Whoever comes along on the other side is as far from the bench as she is.
function follow(it, h, middle, w, dt) {
  const away = middle - h.x
  const goal = Math.abs(away) < aside ? middle + aside * it.side : middle + away
  it.x = w.reduced ? middle + aside * it.side : toward(it.x, goal, quickest * dt)
  it.gait =
    Math.abs(goal - it.x) > 1 || (Math.abs(h.vx) > 8 && Math.abs(away) >= aside) ? it.gait + dt : 0
}
const fade = (it, there, dt) => (it.power = toward(it.power, there ? 1 : 0, dt / 0.45))

// ---- in front: a light, and somebody in it

const light = {
  always: true,
  layer: -4,
  start(it, w) {
    Object.assign(it, {
      x: front,
      y: bench.y,
      side: -1,
      power: 0,
      gait: 0,
      lifted: 0,
      comes: false,
      over: false,
    })
    it.met = w.kept(it)
    ;(it.land.state.beyond ??= {}).light = it
  },
  step(it, w, dt) {
    const h = w.hero
    const [from, to] = [across(stamp.left) - 6, across(110)]
    // Every time she comes to this land it tries once more, until they have met.
    const visit = w.visits(it.land.id)
    if (visit !== it.visit) Object.assign(it, { visit, over: false })
    if (!it.comes && !it.over && !it.met && !h.old && level(h) && h.x < from && h.x > front + 24) {
      it.comes = true
      it.x = w.reduced ? front - aside : 2 * front - h.x
      w.noise('light', it.x, it.y - 20, { volume: 0.4 })
    }
    if (!it.comes) return void fade(it, false, dt)
    follow(it, h, front, w, dt)
    const sits = level(h) && Math.abs(h.x - front) < near && h.sit >= patience
    if (sits && !it.met) {
      it.met = true
      w.noise('lantern-far', it.x, it.y - 30, { range: 500 })
      done(w, it, { x: it.x, y: it.y - 34, sets: 'sat' })
    }
    it.lifted = toward(it.lifted, it.met && h.sit ? 1 : 0, w.reduced ? 1 : dt * 2)
    // Past the Stamp it is only a light again, and far off.
    const leaves = !level(h) || h.x < to || h.x > from + 20
    if (leaves) it.over = true
    if (it.over && !it.power) it.comes = false
    fade(it, !it.over, dt)
  },
}

function paintLight(it, b, w) {
  if (!it.power) return
  const size = Math.round(radius * (w.reduced ? 1 : it.power))
  const [x, y] = [Math.round(it.x), it.y]
  const high = y - 18 - Math.round(8 * it.lifted)
  b.disk('#fff3bb', x, high, size)
  b.disk('#ffe6ae', x, high, Math.round(size * 0.7))
  if (it.power < 0.5) return
  const dir = Math.sign(w.hero.x - x) || 1
  const goes = it.gait > 0 && !w.reduced
  const hop = goes && Math.floor(it.gait * 6) % 2
  // Meeting her eyes takes a turn of the head: until then it looks where it goes.
  girl(b, x, y - hop, it.lifted > 0.5 ? 'cloakLift' : 'cloak', it.met ? dir : 1, '#8f8c94')
  const [u, v] = it.lifted > 0.5 ? [x + dir * 5, y - 44] : [x + 12, y - 16]
  b.d('#ffcc87', u - 3, v - 3, 7, 7)
  b.d('#fffdf2', u - 1, v - 1, 3, 3)
}

// ---- behind: her own shadow

const shadow = {
  always: true,
  layer: -4,
  start(it) {
    Object.assign(it, {
      x: bench.x,
      y: bench.y,
      side: -1,
      power: 0,
      gait: 0,
      up: 0,
      comes: false,
      over: false,
    })
    ;(it.land.state.beyond ??= {}).shadow = it
  },
  step(it, w, dt) {
    const h = w.hero
    const { cloak } = it.land.state
    const wears = !!cloak?.on
    // She has to come from the hooks; whoever goes back there may meet it again.
    if (h.x > across(90) || !wears) it.over = false
    if (wears && !it.comes && !it.over && level(h) && h.x < across(90) && h.x > bench.x + 40) {
      it.comes = true
      it.x = 2 * bench.x - h.x
    }
    if (!it.comes) return void fade(it, false, dt)
    const sits = w.on(it.land, 'sat')
    const met = Math.abs(h.x - bench.x) < 90
    it.seated = sits && met && Math.abs(it.x - bench.x) < aside + 4
    // On the far half of the bench: there is room for two.
    if (it.seated) it.x = toward(it.x, bench.x - 16, 60 * dt)
    else follow(it, h, bench.x, w, dt)
    it.up = toward(it.up, cloak?.held > 0.3 && met ? 1 : 0, dt * 4)
    if (!wears || !level(h) || h.x < across(62) || h.x > across(91)) it.over = true
    if (it.over && !it.power) it.comes = false
    fade(it, !it.over, dt)
  },
}

function paintShadow(it, b, w) {
  if (!it.power) return
  const [x, y] = [Math.round(it.x), it.y]
  round(b, x, y - 18, Math.round(34 * (w.reduced ? 1 : it.power)))
  if (it.power < 0.4) return
  const dir = Math.sign(w.hero.x - x) || 1
  const runs = it.gait > 0 && !w.reduced
  const pose = it.seated
    ? it.up > 0.5
      ? 'sitsUp'
      : 'sits'
    : runs
      ? 'run' + (Math.floor(it.gait * 12) % 8)
      : it.up > 0.5
        ? 'up'
        : 'stand'
  // Who has never sat there goes by, and only turns her head.
  girl(b, x, y, pose, it.seated || it.gait === 0 ? dir : 1)
}

/** Both of them are behind the paper, so what is drawn on it is painted after them. */
export function paintBeyond(b, { w, land }) {
  const { light: one, shadow: other } = land.state.beyond ?? {}
  if (one) paintLight(one, b, w)
  if (other) paintShadow(other, b, w)
}

// ---- the bench: a few lines, printed long ago, and pressed through to the other side

const seat = {
  layer: -4,
  paint(it, b) {
    const [line, shade] = it.x > fold ? ['#11172f', '#b9b4b0'] : ['#e9e4d4', '#5b5b66']
    const { x, y } = it
    b.d(line, x - 23, y - 12, 46, 2)
    b.d(shade, x - 21, y - 10, 42, 1)
    b.d(line, x - 23, y - 26, 46, 2)
    b.d(line, x - 23, y - 20, 46, 1)
    for (const u of [-19, 17]) {
      b.d(line, x + u, y - 26, 2, 26)
      b.d(line, x + u - 2, y, 6, 1)
    }
    b.d(shade, x - 30, y + 1, 60, 1)
  },
}

export const beyond = [
  at(125, 36, { kind: seat, id: 'bench', free: true, w: 48, h: 26 }),
  at(74, 36, { kind: seat, id: 'bench-behind', free: true, w: 48, h: 26 }),
  at(125, 36, { kind: light, id: 'light-behind', free: true, w: 88, h: 88 }),
  at(74, 36, { kind: shadow, id: 'her-shadow', free: true, w: 68, h: 68 }),
]
