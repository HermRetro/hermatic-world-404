import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { leftOf, topOf } from '../../kit/tiles.js'

// The house before anybody has knocked. It is all there: a stair of four steps, a floor that heads bump
// against, walls. Only nobody sees it. Afterwards the fog goes up off it like a cloth off a table.
const R = Math.round
const lifts = 2.6
const steps = [
  [88, 27],
  [89, 26],
  [90, 25],
  [91, 24],
]
const body = { from: 92, to: 109, top: 8, floor: 24 }
const answers = 0.95

const X = (it, col) => leftOf(it.land.col0 + col)
const Y = (it, row) => topOf(it.land.row0 + row)
const under = (it) => Y(it, body.floor) + 12

const boxes = (it) => [
  ...steps.map(([col, row]) => ({
    left: X(it, col),
    right: X(it, col + 1),
    top: Y(it, row),
    bottom: Y(it, row) + 7,
    ledge: true,
  })),
  { left: X(it, body.from), right: X(it, body.to + 1), top: Y(it, body.top), bottom: under(it) },
]

const house = {
  always: true,
  layer: -2,
  // Thread snags on the first riser. Water shaken off the boards
  // marks the next three, one after another.
  toolPoint: (it) => ({ x:X(it, 88)+2, y:Y(it,27)-2 }),
  acceptsTool: (it,w) => w.hero.ground !== it && !it.land.kept.house && w.hero.x < X(it,89),
  touchedBy:{bobbin(it,w) {
    it.shaken=w.time
    w.noise('creak',X(it,88),Y(it,27))
    return 'operate'
  }},
  start(it, w) {
    it.x = (X(it, body.from) + X(it, body.to + 1)) / 2
    it.y = Y(it, 28)
    it.felt = null
    it.rose = 0
    it.gone = w.on(it.land, 'house')
    it.solid = it.gone ? null : boxes(it)
  },
  box: (it) => (it.land.kept.house ? null : it.solid),
  step(it, w) {
    if (it.land.kept.house) return
    const h = w.hero
    feels(it, w, h)
    bumps(it, w, h)
    it.rose = h.vy
    drips(it, w)
  },
  paint(it, b, w, t) {
    if (it.land.kept.house) return
    if (it.shaken !== undefined) {
      for (const [i,[col,row]] of steps.entries()) {
        const age=w.time-it.shaken-(w.reduced ? 0 : i*0.16)
        if (age<0 || age>=3.2) continue
        const x=X(it,col)
        const y=Y(it,row)
        b.d(age<1.5?'#a9cfc4':'#5f7a80',x,y,14,1)
        b.d('#5f7a80',x+1,y+1,1,3)
        b.d('#8fc7b4',x+11,y+1,2,2)
      }
    }
    // Under her feet the step shows for a breath, as wet wood does.
    if (it.felt) {
      const { x, y, at } = it.felt
      const left = 0.9 - (w.time - at)
      if (left > 0) {
        b.d(left > 0.4 ? '#c9b48c' : '#6d6262', x, y, 16, 1)
        b.d('#4a4450', x + 2, y + 1, left > 0.4 ? 12 : 6, 1)
      }
    }
    for (const moth of moths(it, w, t)) wings(b, moth, w, t)
  },
}

function feels(it, w, h) {
  const step = h.ground === it && steps.find(([col, row]) => h.x >= X(it, col) - 4 && h.y === Y(it, row))
  if (!step) return void (it.on = null)
  const [x, y] = [X(it, step[0]), Y(it, step[1])]
  if (it.on === x) return void (it.felt.at = Math.max(it.felt.at, w.time - 0.4))
  it.on = x
  it.felt = { x, y, at: w.time }
  w.noise('creak', x + 8, y)
  w.puff({ x: x + 8, y: y + 3, wide: 14, count: 5, vy: 10, spread: 8, gravity: 60, colors: ['#c9b48c'] })
}

// Whoever hops about here bumps her head on nothing at all, and dust comes down from it.
function bumps(it, w, h) {
  const roof = under(it)
  const inside = h.x > X(it, body.from) - 6 && h.x < X(it, body.to + 1) + 6
  if (!inside || it.rose > -70 || h.vy < -20 || h.y < roof || h.y > roof + 56) return
  w.call('thud', h.x, roof, it, 120)
  w.puff({
    x: h.x,
    y: roof + 2,
    wide: 26,
    count: 9,
    vy: 14,
    spread: 26,
    gravity: 90,
    life: 0.9,
    colors: ['#c9b48c', '#9f514b', '#6d6262'],
  })
}

// Rain runs off it, in a line in the middle of the air.
function drips(it, w) {
  const sky = w.weather()
  if ((sky !== 'rain' && sky !== 'storm') || w.ticks % 9) return
  const n = (w.ticks / 9) % 11
  const u = ((n * 7) % 11) * 28 + speck(n, 3, 5) * 6
  w.puff({
    x: X(it, body.from) + u,
    y: under(it) + 1,
    count: 1,
    vy: 20,
    spread: 0,
    gravity: 420,
    life: 0.5,
    size: 2,
    colors: ['#a9cfc4'],
  })
}

// Moths sit along its gutter, in a row as straight as a ruler. Now and then one changes its place.
function moths(it, w, t) {
  const y = under(it)
  return [14, 46, 91, 119, 170, 203, 251].map((u, n) => {
    const turn = 7 + n * 1.7
    const at = (t + n * 3.1) % turn
    const flight = w.reduced || at > 1.4 ? 0 : Math.sin((at / 1.4) * Math.PI)
    return { x: X(it, body.from) + u + R(flight * 12), y: y + 2 + R(flight * 9), flies: flight > 0, n }
  })
}
function wings(b, { x, y, flies, n }, w, t) {
  const wide = flies && Math.floor(t * 9 + n) % 2 ? 1 : 3
  b.d('#c9b48c', x - wide, y, 2 * wide + 1, 2)
  b.d('#fff3bb', x, y, 1, 3)
  if (wide > 1) (b.d('#6d6262', x - wide, y + 1), b.d('#6d6262', x + wide, y + 1))
}

/** Its solid parts, set down once for the land. */
export const unseenHouse = {
  id: 'unseen-house',
  kind: house,
  free: true,
  x: 0,
  y: 0,
  w: 300,
  h: 60,
  twin: false,
}

// ---- its door

function knock(it,w) {
  it.knocked=w.time
  it.raps=0
  return 'operate'
}

const door = {
  always: true,
  layer: 5,
  reach: 12,
  toolPoint:it=>({x:it.x-9,y:it.y-20}),
  acceptsTool:(it,w)=>!it.land.kept.house && it.knocked===null && w.hero.ground?.name==='unseen-house',
  touchedBy:{bobbin:knock, key:knock},
  start(it) {
    it.knocked = null
    it.flew = null
  },
  // Nothing to be seen, and nothing to be read before she stands before it.
  prompt: (it, w) => (it.land.kept.house || it.knocked !== null || !before(it, w.hero) ? null : 'Knock'),
  use(it, w, h) {
    if (it.land.kept.house || it.knocked !== null || !before(it, h)) return
    return knock(it,w)
  },
  step(it, w) {
    if (it.knocked === null || it.land.kept.house) return
    const since = w.time - it.knocked
    if (it.raps < 3 && since > it.raps * 0.22) {
      it.raps++
      w.call('knock', it.x + 6, it.y - 24, it, 160)
    }
    if (since < answers + 0.4) return
    it.flew = w.time
    it.land.state.unveiled = w.time
    done(w, it, { sets: 'house' })
    w.glance(it.x + 108, it.y - 100, 2.4)
    w.noise('hush', it.x, it.y - 60)
    w.noise('open', it.x, it.y - 20)
  },
  near(it, b, w) {
    if (it.knocked === null) return
    const since = it.flew === null ? 0 : w.time - it.flew
    if (since > lifts) return
    const closes = it.flew === null ? Math.min(1, Math.max(0, w.time - it.knocked - answers) / 0.4) : 1
    if (closes > 0) cloth(it, b, closes, since / lifts, w.reduced)
    if (it.flew !== null) emit(b.ctx, it.x + 10, it.y - 24, 70 * Math.min(1, since * 2), '#ffcc87', 1)
  },
}
const before = (it, h) => Math.abs(h.y - it.y) < 3 && Math.abs(h.x - it.x) < 26

// The fog that lies over it is one piece, with folds. It is taken by the corner over the door and pulled up.
const strip = 4
const shades = ['#4b5f64', '#566a6d', '#5f7375', '#6b7f7f']
const outline = (u) => {
  // As high as a gable in the middle, and over the eaves at both sides.
  const middle = Math.abs(u - 0.5) * 2
  return 6 + 9.5 * middle ** 1.15
}
function cloth(it, b, seen, u, calm) {
  const [left, right] = [X(it, 90) + 4, X(it, 111)]
  for (let x = left; x < right; x += strip) {
    const at = (x - left) / (right - left)
    const top = Y(it, 0) + outline(at) * 16
    const foot = Y(it, 24) + 8 + R(4 * Math.sin(x / 13))
    // The corner over the door goes first, and the rest comes after it.
    const pulled = calm ? 0 : Math.max(0, Math.min(1, u * 1.75 - at * 0.75))
    const rise = pulled ** 1.7 * 330
    const y0 = top - rise * 0.75
    const y1 = foot - rise * 1.02
    if (y1 <= y0) continue
    // Before it goes it closes in from below, and in the end only threads of it are left.
    const grown = y1 - (y1 - y0) * seen
    const fade = calm ? 1 - u : 1 - pulled ** 4
    if (speck(R(x / strip), 7, 2) > fade * 1.1) continue
    const fold = drift((x + pulled * 90) / 26, 3, 17) + 0.16 * drift(x / 9, 8, 5)
    b.d(shades[Math.max(0, Math.min(3, Math.floor(fold * 5 - 0.6)))], x, grown, strip, y1 - grown)
    b.d('#82948c', x, grown, strip, 2)
    b.d('#82948c', x, y1 - 2, strip, 2)
    // Wisps lie across it, like seams.
    for (let v = Math.ceil(grown / 5) * 5; v < y1 - 6; v += 5)
      if (drift((x + v * 3) / 40, v / 14, 29) > 0.7) b.d('#82948c', x, v, strip, 3)
  }
}

export const unseenDoor = { id: 'house-door', kind: door, free: true, w: 22, h: 44, twin: false }
