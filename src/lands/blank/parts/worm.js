// Something lives in the paper and eats it. Where she keeps still for a while there is a small sound of
// chewing, and then a hole, and a head looks out of it. It is one worm on both sides, and what is a hole here
// is a hole there: through one gnawed in front daylight falls into the dark, and through one gnawed behind one
// sees black. Whoever puts an eye to it looks out on the other side.
import { emit } from '../../../lighting/lights.js'
import {
  across,
  colOfX,
  down,
  fold,
  opposite,
  pane,
  picture,
  sheet,
  stamp,
  windows,
} from '../look/places.js'
import { bench } from './beyond.js'
import { everywhere } from './everywhere.js'

/** So long it waits, in seconds, then gnaws, then looks. */
const [waits, gnaws, looks] = [5, 1.8, 6]
/** The sheet keeps so many holes; then it finds the paper too thin. */
const most = 9
/** The middle of the bench, in columns. */
const seat = colOfX(2 * fold - bench.x)
/** Beside her, at the height of her eyes. */
const [aside, up] = [34, 24]

const idle = (land) => land.state.idle ?? 0
/** Whoever stands behind the paper, or comes along on it, is not disturbed. */
const company = ({ state }) =>
  state.beyond?.light.comes || state.beyond?.shadow.comes || state.little?.visit
const mirror = (x) => 2 * fold - x
const placeOf = (n) => ({ x: fold + (n % 1200), y: down(0) + Math.floor(n / 1200) })
// A hole is known by its name in the save: what the land itself may keep is full of lines and leaves.
const prefix = 'blank/hole-'
const read = (w) =>
  [...w.found].flatMap((name) => (name.startsWith(prefix) ? [+name.slice(prefix.length)] : []))
const signOf = (x, y) => Math.round(y - down(0)) * 1200 + Math.round(x - fold)

// Only bare paper tastes of anything: no window, no print, no solid ground.
function edible(w, x, y) {
  const front = x < fold ? mirror(x) : x
  const col = colOfX(front)
  const row = (y - down(0)) / 16
  if (col < sheet.left + 0.6 || col > sheet.right - 1 || row < 3 || row > 55.6) return false
  const within = (left, top, right, bottom) =>
    col > left - 0.6 && col < right + 0.6 && row > top - 0.6 && row < bottom + 0.6
  if (within(picture.left, picture.top, picture.right, picture.bottom)) return false
  if (within(stamp.left, stamp.top, stamp.right, stamp.bottom)) return false
  // The two who meet at the bench stand there.
  if (within(seat - 4, 33, seat + 4, 37)) return false
  if (Object.values(windows).some(([c, r]) => within(c, r, c + pane.wide, r + pane.tall))) return false
  return !w.plane.filled(x, y - 8, y + 8) && !w.plane.filled(mirror(x), y - 8, y + 8)
}

function begin(it, w, h) {
  const sheeted = h.x > across(opposite(sheet.right - 1)) && h.x < across(sheet.right)
  if (!sheeted) return
  // One that is there already does as well as a new one.
  const old = it.land.state.holes.map(placeOf).find(({ x, y }) => {
    const here = h.x < fold ? mirror(x) : x
    return Math.abs(here - h.x) < 70 && Math.abs(y - h.y + up) < 40
  })
  if (old) return Object.assign(it, { at: old, since: gnaws })
  if (it.land.state.holes.length >= most) return
  for (const way of [h.dir, -h.dir]) {
    const [x, y] = [Math.round(h.x) + way * aside, Math.round(h.y) - up]
    if (edible(w, x, y)) return Object.assign(it, { at: { x: x < fold ? mirror(x) : x, y }, since: 0 })
  }
}

const kind = {
  always: true,
  layer: -3,
  start(it, w) {
    Object.assign(it, { at: null, since: 0, chews: 0 })
    it.land.state.holes = read(w)
  },
  step(it, w, dt) {
    const h = w.hero
    const long = idle(it.land)
    if (!it.at) {
      if (long > waits && !company(it.land)) begin(it, w, h)
      return
    }
    it.since += dt
    const x = h.x < fold ? mirror(it.at.x) : it.at.x
    if (it.since < gnaws) {
      if (!long) return void (it.at = null)
      it.chews -= dt
      if (it.chews > 0) return
      it.chews = 0.3
      return w.noise('chew', x, it.at.y, { volume: 0.35, pitch: 1.6 })
    }
    const sign = signOf(it.at.x, it.at.y)
    if (!it.land.state.holes.includes(sign)) {
      it.land.state.holes.push(sign)
      w.found.add(prefix + sign)
      w.noise('pop', x, it.at.y, { volume: 0.25, pitch: 1.7 })
    }
    // It has seen enough, or she moved.
    if (!long && it.since < gnaws + looks) it.since = gnaws + looks
    if (it.since > gnaws + looks + 0.6 && !long) it.at = null
  },
  paint(it, b, w, t) {
    for (const sign of it.land.state.holes) {
      const { x, y } = placeOf(sign)
      b.disk('#e9e4d4', x, y, 4)
      b.disk('#05070f', x, y, 3)
      b.d('#d3cdc2', x - 2, y + 4, 5, 1)
      b.disk('#5d5c84', mirror(x), y, 4)
      b.disk('#fffdf2', mirror(x), y, 3)
      emit(b.ctx, mirror(x), y, 26, '#fff3bb', 0.7)
    }
    if (!it.at || it.since < 0.2) return
    for (const x of [it.at.x, mirror(it.at.x)]) head(it, b, w, t, x, it.at.y, x >= fold)
  },
}

// First only its teeth, then its head: a few rings, two eyes, and crumbs of paper round the mouth.
function head(it, b, w, t, x, y, front) {
  const [body, rim] = front ? ['#11172f', '#8f8c94'] : ['#e9e4d4', '#5b5b66']
  if (it.since < gnaws) {
    const wide = Math.ceil((3 * it.since) / gnaws)
    b.disk(front ? '#05070f' : '#fffdf2', x, y, wide)
    return
  }
  const age = it.since - gnaws
  const out = Math.min(1, age / 0.5) * Math.min(1, Math.max(0, (looks + 0.5 - age) / 0.5))
  if (out <= 0) return
  const way = Math.sign(w.hero.x - x) || 1
  const long = Math.round(9 * (w.reduced ? 1 : out))
  const sway = w.reduced ? 0 : Math.round(Math.sin(t * 2.2))
  for (let n = 0; n < long; n++) {
    const v = y + Math.round((n * n) / 22) + (n > 5 ? sway : 0)
    b.d(n % 3 === 2 ? rim : body, x + way * n - 2, v - 2, 4, 5)
  }
  if (long < 7) return
  const [u, v] = [x + way * long, y + Math.round((long * long) / 22) + sway]
  b.disk(body, u, v, 3)
  const shut = t % 3.1 < 0.14 && !w.reduced
  b.d(front ? '#fffdf2' : '#11172f', u + way, v - 1, 1, shut ? 1 : 2)
  b.d(front ? '#fffdf2' : '#11172f', u - way, v - 1, 1, shut ? 1 : 2)
}

/** The worm, and beside it whatever it has left: an eye put to a hole looks out on the other side. */
export const worm = [
  { kind, id: 'worm', ...everywhere },
  {
    kind: {
      always: true,
      reach: 5,
      start: (it) => (it.y = down(-9)),
      // It lies wherever the nearest hole is.
      step(it, w) {
        if (w.ticks % 12) return
        const h = w.hero
        const near = it.land.state.holes
          .map(placeOf)
          .map(({ x, y }) => ({ x: h.x < fold ? mirror(x) : x, y }))
          .find(({ x, y }) => Math.abs(x - h.x) < 24 && Math.abs(y - h.y + up) < 24)
        it.x = near?.x ?? fold
        it.y = near ? near.y + 4 : down(-9)
      },
      prompt: (it, w) => (it.y > down(0) && idle(it.land) > 0.3 && !w.hero.sit ? 'Look' : null),
      use(it, w) {
        w.noise('paper', it.x, it.y, { volume: 0.4 })
        w.glance(mirror(it.x), it.y + 10, 2.6)
        return 'operate'
      },
    },
    id: 'peephole',
    free: true,
    x: fold,
    y: down(3),
    w: 10,
    h: 10,
  },
]
