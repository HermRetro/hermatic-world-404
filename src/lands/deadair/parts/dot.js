import { emit } from '../../../lighting/lights.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { looks } from '../../kit/parts/folk/index.js'
import { alive } from '../../kit/screen/alive.js'
import { stands } from '../channels.js'
import { calmAt, origin, xOf, yOf } from '../places.js'

// Dot, a very large white dog. He goes where she went, a little behind her, and stops a moment after she does. What
// moves exactly as she moves cannot be seen in the snow, so all anybody ever sees of him are his last two steps.
// He is well brought up: with wet feet he does not come in where it is dry, unless there is a mat.
const R = Math.round
const { dot: body } = looks
const [behind, close, beside] = [48, 27, 25]
const [trot, amble, overtakes] = [240, 26, 440]
/** His last steps end so long after hers. */
const late = 1
const [ahead, straying] = [58, 190]
const wiping = 1.7

const shapes = {}
/** Him as the snow shows him: only a shape, with a grain of its own. */
const shadow = (name, pose) =>
  (shapes[name] ??= alive(92, 56, (b) => body.show(b.ctx, 46, 50 + 6, pose, 1), { seed: 5 }))
const tail = alive(20, 22, ({ d }) => {
  for (let i = 0; i < 12; i++) d('#000', 14 - i, 20 - i, 6, 5)
})

/** The dry places with a floor on which he can come in from the snow: where he comes from, and how far a mat helps. */
const thresholds = [
  { name: 'sol', floor: 16, edge: 136, mat: [136, 147], bed: 149.5, rug: 144.25 },
  { name: 'standby', floor: 96, edge: 119, mat: [118, 128] },
  { name: 'interval', floor: 56, edge: 119, mat: [118, 128] },
]
const colOf = (x) => (x - origin[0]) / 16
const rowOf = (y) => R((y - origin[1]) / 16)
const matOf = (land) => land.things.find((one) => one.what === 'mat')

/** Whether he has been let in once: from then on he lives with Sol. */
export const lives = (land, w) => w.on(land, 'dot')

/** The door through which he could come to her now, or null. */
export function doorTo(land, w) {
  const h = w.hero
  const [col, row] = [colOf(h.x), rowOf(h.y)]
  if (!calmAt(R(h.x), R(h.y) - 12)) return null
  const door = thresholds.find((one) => Math.abs(one.floor - row) < 3 && col > one.edge)
  if (!door) return null
  if (door.name === 'sol' && lives(land, w)) return door
  const mat = matOf(land)
  if (!mat || mat === w.carried || mat.gone || !mat.under || rowOf(mat.y) !== door.floor) return null
  const at = colOf(mat.x)
  return at > door.mat[0] && at < door.mat[1] ? door : null
}

// Half a second after her somebody wipes his feet too, wherever the mat lies.
function wipesFeet(it, w, dt) {
  const mat = matOf(it.land)
  const h = w.hero
  if (!mat?.under || !w.here(mat)) return void (it.wipes = null)
  const upon = h.ground && Math.abs(h.x - mat.x) < 11 && Math.abs(h.y - mat.y) < 6
  if (upon && it.wipes === null) it.wipes = 0
  if (!upon && Math.abs(h.x - mat.x) > 60) it.wipes = null
  if (it.wipes === null || (upon && !it.wipes && !stands(it.land, w))) return
  const before = it.wipes
  it.wipes += dt
  if (before >= 0.5 || it.wipes < 0.5) return
  mat.ruffle = 1.3
  it.wiped(w, it)
}

const ground = (w, x, y, up = 40, far = 90) => surfaceFrom(w, R(x), R(y) - up, far)

function start(it, w) {
  const h = w.hero
  const [x, y] = h ? [h.x, h.y] : [it.homeX, it.homeY]
  Object.assign(it, {
    x,
    y,
    dir: -1,
    mode: 'follows',
    path: [],
    lag: behind,
    halted: -9,
    pace: 0,
    step: 0,
  })
  Object.assign(it, {
    under: null,
    lies: false,
    laid: -9,
    clock: 0,
    at: 0,
    finds: null,
    wipes: null,
    door: null,
  })
}

// Where she has been, a point for every few pixels, the newest first.
function remember(it, h) {
  const last = it.path[0]
  const far = last ? Math.hypot(h.x - last.x, h.y - last.y) : Infinity
  if (far > 60) {
    it.path = [{ x: h.x, y: h.y }]
    it.lag = 0
    return
  }
  if (far < 4) return
  it.path.unshift({ x: h.x, y: h.y })
  it.lag += far
  if (it.path.length > 40) it.path.pop()
}

function along(path, far) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]]
    const long = Math.hypot(a.x - b.x, a.y - b.y)
    if (far <= long) {
      const u = long ? far / long : 0
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }
    }
    far -= long
  }
  return path.at(-1)
}

function put(it, w, x, y, dt) {
  const moved = Math.abs(x - it.x)
  if (moved > 0.05) {
    it.dir = Math.sign(x - it.x)
    it.step = (it.step + moved / 9) % 4
  }
  it.pace = moved / dt
  it.x = x
  if (y !== null) it.y = y
}

// The side she came from, where there is room for him.
function sideOf(w, h) {
  for (const way of [-h.dir, h.dir]) {
    const y = ground(w, h.x + way * beside, h.y, 20, 40)
    if (y !== null && !w.plane.filled(R(h.x + way * beside), y - 20, y - 2)) return way
  }
  return -h.dir
}

function follows(it, w, dt) {
  const h = w.hero
  const { land } = it
  const moving = !stands(land, w) && w.time - land.state.moved < 0.05
  if (moving) it.halted = w.time
  const since = w.time - it.halted
  if (it.finds) return stays(it, w)
  if (h.sit > 0.5 && h.ground) return liesDown(it, w, dt)
  it.lies = false
  if (lives(land, w)) return leads(it, w, dt, moving ? null : since)
  if (calmAt(R(h.x), R(h.y) - 12) || !it.path.length) return
  if (since > late || (since < 0.3 && !moving)) return void (it.pace = 0)
  const goal = moving ? behind : close
  it.lag = Math.max(goal, it.lag - (moving ? trot : amble) * dt)
  // In the middle of a leap of hers there is nothing under him. He is simply there.
  const spot = along(it.path, it.lag)
  const y = ground(w, spot.x, spot.y)
  if (y !== null || moving) put(it, w, spot.x, y ?? spot.y, dt)
}

// When she sits he comes and lies down on the side she came from.
function liesDown(it, w, dt) {
  const h = w.hero
  if (calmAt(R(h.x), R(h.y) - 12)) return void (it.pace = 0)
  if (!it.lies && !it.way) it.way = sideOf(w, h)
  const x = R(h.x + it.way * beside)
  const y = ground(w, x, h.y, 20, 40)
  if (y === null) return
  if (Math.abs(it.x - x) > 120 || Math.abs(it.y - y) > 40) Object.assign(it, { x: h.x + it.way * 70, y })
  const gap = x - it.x
  put(it, w, it.x + Math.sign(gap) * Math.min(Math.abs(gap), 80 * dt), ground(w, it.x, y, 20, 40), dt)
  if (it.x !== x) return
  it.dir = -it.way
  if (!it.lies) it.laid = w.time
  it.lies = true
}

// Since he has a lamp and a place of his own he goes before her, and sits down where something is hidden.
// When she stops he comes back a step, as if to say something.
function leads(it, w, dt, since) {
  const h = w.hero
  if (since !== null && (since < 0.3 || since > late)) return void (it.pace = 0)
  const goal = h.x + h.dir * (since === null ? ahead : ahead - 16)
  const x = Math.abs(goal - it.x) > straying ? h.x : it.x
  const gap = goal - x
  const to = x + Math.sign(gap) * Math.min(Math.abs(gap), (since === null ? overtakes : amble) * dt)
  const y = ground(w, to, h.y, 60, 130)
  if (y !== null && !w.plane.filled(R(to), y - 14, y - 2) && !calmAt(R(to), y - 12))
    put(it, w, to, y, dt)
  else if (Math.abs(h.x - it.x) > straying) Object.assign(it, { x: h.x, y: h.y })
  it.lag = behind
  it.finds = it.nose.find((one) => {
    const [px, py] = [xOf(one.at[0]) + 8, yOf(one.at[1])]
    return Math.abs(px - it.x) < 14 && Math.abs(py - it.y) < 40 && w.meets(it, one.while)
  })
}

function stays(it, w) {
  const h = w.hero
  it.pace = 0
  const [col, row] = it.finds.at
  const y = ground(w, xOf(col) + 8, yOf(row), 20, 40)
  if (y !== null) it.y = y
  if (Math.hypot(h.x - it.x, h.y - it.y) > straying || !w.meets(it, it.finds.while)) it.finds = null
}

// ---- in the dry

function comes(it, w, dt) {
  const { land, door } = it
  const h = w.hero
  const mat = matOf(land)
  const home = door.name === 'sol' && lives(land, w)
  it.clock += dt
  it.y = yOf(door.floor)
  const walk = (x, pace = 74) => {
    const gap = x - it.x
    put(it, w, it.x + Math.sign(gap) * Math.min(Math.abs(gap), pace * dt), null, dt)
    return Math.abs(gap) < 1
  }
  // If the mat was picked up or she left mid-greeting, he backs out.
  if (!home && doorTo(land, w) !== door && it.phase !== 'in') it.phase = 'in'
  if (it.phase === 'claws') {
    if (it.clock > 0.5 * (it.at + 1)) {
      it.at++
      w.call('rustle', xOf(door.edge) + 6, it.y - 8, it, 200)
    }
    if (it.clock > 2.2) it.phase = 'mat'
    return
  }
  if (it.phase === 'mat') {
    if (!home && walk(mat.x)) Object.assign(it, { phase: 'wipes', clock: 0 })
    if (home) it.phase = 'in'
    return
  }
  if (it.phase === 'wipes') {
    mat.ruffle = 0.3
    if (it.clock > wiping) it.phase = 'in'
    return
  }
  // She goes out again: he goes with her, as far as the snow.
  if (doorTo(land, w) !== door || rowOf(h.y) !== door.floor) {
    it.settled = false
    if (walk(xOf(door.edge) - 30, 150))
      Object.assign(it, { mode: 'follows', door: null, path: [], lag: behind })
    return
  }
  // Either side of his bowl. Once he has picked a spot he stays
  // there until she needs it, even if the other spot comes free.
  const bed = door.bed ? xOf(door.bed) : h.x - h.dir * 34
  const room = (x) => Math.abs(h.x - x) >= 40
  const spot = door.rug && !room(bed) ? xOf(door.rug) : bed
  if (it.settled && door.rug && !room(it.x)) it.settled = false
  if (it.settled || walk(spot)) {
    if (!it.settled) it.clock = 0
    it.settled = true
    it.pace = 0
    if (door.name === 'sol' && !home) it.arrives(w, it)
  }
}

const kind = {
  always: true,
  layer: 2,
  start,
  step(it, w, dt) {
    const h = w.hero
    const { land } = it
    it.under = null
    const inside = h.x > land.left && h.x < land.right && h.y > land.top - 40 && h.y < land.bottom
    if (!inside || h.old) return
    if (it.mode === 'in') {
      if (Math.abs(h.y - it.y) > 400 || Math.abs(h.x - it.x) > 700) return start(it, w)
      return comes(it, w, dt)
    }
    remember(it, h)
    const door = doorTo(land, w)
    // Once he has a home there he comes along by himself. Before that he waits until she sits.
    if (door && (h.sit > 0.6 || w.time - matOf(land).called < 1 || lives(land, w))) {
      Object.assign(it, {
        mode: 'in',
        door,
        x: xOf(door.edge) - 30,
        y: yOf(door.floor),
        phase: 'claws',
        clock: 0,
        at: 0,
      })
      if (lives(land, w)) it.phase = 'in'
      it.settled = it.lies = false
      return
    }
    if (h.sit <= 0.5) it.way = 0
    follows(it, w, dt)
    wipesFeet(it, w, dt)
    if (it.lies)
      it.under = w.awake.find(
        (one) =>
          one.weight && one.sets && Math.abs(one.x - it.x) < one.w / 2 && Math.abs(one.y - it.y) < 8,
      )
  },
  paint(it, b, w, t) {
    if (it.mode === 'in') return shown(it, b, w, t)
    const { land } = it
    const h = w.hero
    if (h.old) return
    if (lives(land, w)) lantern(it, b)
    if (w.on(land, 'colour')) {
      if (it.path.length || it.lies) {
        const pose =
          it.pace > 4 ? walking(it) : it.lies || it.finds ? resting(it, t, w) : { act: 'idle', n: 0 }
        body.show(b.ctx, it.x, it.y, pose, it.dir)
      }
      return
    }
    // Only while she stands and he does not.
    const still = stands(land, w)
    const n = Math.floor(it.step)
    if (it.finds && still)
      return (shadow('sits', { act: 'lie', n: 0 })(b.ctx, it.x, it.y, it.dir), wag(it, b, w, t, 0))
    if (it.lies) return wag(it, b, w, t, it.laid)
    const seen = w.reduced ? w.time - it.halted < 1.4 : it.pace > 1
    if (still && seen) shadow('walk' + n, { act: 'walk', step: n })(b.ctx, it.x, it.y, it.dir)
  },
}

const walking = (it) => ({ act: 'walk', step: Math.floor(it.step) })
const resting = (it, t, w) => ({ act: 'lie', n: 0, gaze: !w.reduced && t % 9 > 6 ? 1 : 0 })

// The end of his tail, twice, and then again after a while.
function wag(it, b, w, t, since) {
  const u = since ? w.time - since : t
  const n = u % 7
  if (n > 1.6 && !w.reduced) return
  const lift = w.reduced ? 0 : R(3 * Math.sin(n * 7.8))
  tail(b.ctx, it.x - it.dir * 27, it.y - 4 + lift, it.dir)
}

const lampOf = (it) => [R(it.x + it.dir * 11), R(it.y) - (it.lies || it.finds ? 13 : 22)]
function lantern(it, b) {
  const [x, y] = lampOf(it)
  b.d('#11172f', x - 3, y - 3, 7, 8)
  b.d('#c4503c', x - 2, y - 2, 5, 6)
  b.d('#ffcc87', x - 1, y - 1, 2, 3)
  emit(b.ctx, x, y, 40, '#c4503c', 0.7)
}

function shown(it, b, w, t) {
  if (it.phase === 'claws') return
  const { ctx } = b
  ctx.save()
  ctx.beginPath()
  ctx.rect(xOf(it.door.edge) - 6, it.y - 90, 700, 100)
  ctx.clip()
  const pose =
    it.phase === 'wipes'
      ? { act: 'walk', step: w.reduced ? 1 : Math.floor(it.clock * 6) % 4 }
      : it.settled
        ? it.clock > 5
          ? resting(it, t, w)
          : { act: 'work', n: w.reduced ? 0 : Math.floor(t * 5) % 8 }
        : walking(it)
  body.show(ctx, it.x, it.y, pose, it.dir)
  ctx.restore()
  if (lives(it.land, w)) lantern(it, b)
}

/** Where his lamp is there is a small hole in the snow, wherever he goes. */
export const dotLamp = (options) => ({
  kind: {
    always: true,
    step(it, w) {
      const dog = it.land.things.find((one) => one.kind === kind)
      it.clears = lives(it.land, w) && dog.mode !== 'in' ? 11 : 0
      ;[it.x, it.y] = lampOf(dog)
    },
    paint() {},
  },
  w: 0,
  h: 0,
  free: true,
  ...options,
})

/**
 * The dog. `nose` are the places where something is hidden, `{ at: [column, floor], while }`, and `arrives(w, it)` is
 * called when he lies down in Sol's room for the first time, `wiped(w, it)` whenever he has begun to wipe his feet.
 */
export const dot = (options) => ({ kind, w: 30, h: 26, weight: 1, free: true, ...options })
