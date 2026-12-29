import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { lensRing } from '../../kit/parts/instruments/index.js'
import { rest } from '../../kit/parts/loads/rest.js'
import { holderOf, release } from '../../kit/parts/loads/holders.js'

// The iron arm on the summit. It is a street lamp somebody laid over the chimney: above a brass ring there is
// room for a lantern, and with a crank all of it goes from the lip out over the hole and back.

const R = Math.round
const long = 80
const tall = 144
// Seconds from one side to the other, and how high the ring and the lantern above it hang over the lip.
const turning = 1.9
const ringUp = 40
const seatUp = 60
const iron = { edge: '#11172f', dark: '#343c58', face: '#4f5a72', light: '#8da0c0', shine: '#d6e4ee' }
const brass = ['#9b4c40', '#c9744c', '#ef9954', '#ffcc87']

function turnArm(it, w) {
  it.goal = it.goal ? 0 : 1
  w.call('creak', it.x, it.y - tall, it, 220)
}
const ease = (u) => u * u * (3 - 2 * u)
/** How far beside its post the end of the arm is: right of it over the lip, left of it over the hole. */
const reachOf = (it) => R(Math.cos(Math.PI * ease(it.turn)) * long)

const partOf = (it, name) => it.land.things.find((one) => one.name === name && !one.gone)
const passes = (it) => it.square?.trip && it.square.y - 80 < it.y + 60

function swing(it, w, dt) {
  const before = it.turn
  // The great square wants to get by, and the arm lets it.
  const goal = passes(it) ? 0 : it.done ? 1 : it.goal
  const pace = (dt / turning) * (passes(it) ? 4 : 1)
  it.turn += Math.max(-pace, Math.min(pace, goal - it.turn))
  if (w.reduced && it.turn !== goal) it.turn = goal
  if (Math.floor(before * 9) !== Math.floor(it.turn * 9)) w.noise('ratchet', it.x, it.y - 20)
  if (before !== it.turn && it.turn === goal) w.call('clank', it.x, it.y - tall + 20, it, 200)
}

const kind = {
  always: true,
  layer: -2,
  reach: 10,
  sign: { x: 0, y: -4 },
  start(it, w) {
    it.done = !!w.on(it.land, 'road/home-thumbnail')
    it.goal = it.turn = it.done ? 1 : 0
    it.square = partOf(it, 'big')
    it.cradle = partOf(it, 'cradle')
    it.over = 0
  },
  touchedBy: { bobbin: turnArm, key: turnArm },
  toolPoint: (it) => ({ x: it.x, y: it.y - 19 }),
  acceptsTool: (it) => !it.done && it.turn === it.goal,
  prompt: (it) => (it.done ? null : 'Turn'),
  use(it, w, h) {
    turnArm(it, w)
    h.vx = 0
    h.dir = 1
    let still = false
    // She turns the crank until the arm is there. Whoever walks off lets it run on by itself.
    h.hold = {
      kind: 'arm',
      stance: 'crank',
      turn: 0,
      step(her, input) {
        const way = !!input.left !== !!input.right
        if (!way) still = true
        her.hold.turn = it.turn * 4
        if (it.turn === it.goal || input.jump || input.drop || (way && still) || !w.footing(her))
          her.hold = null
      },
    }
    return 'operate'
  },
  step(it, w, dt) {
    swing(it, w, dt)
    const { cradle } = it
    cradle.x = it.x + reachOf(it)
    if (!w.on(it.land, 'road/home-thumbnail')) return
    // The mill is whole again. From now on the cradle has a lantern of its own, and hers is free.
    it.done = true
    const own = cradle.has
    if (own && release(w, own)) w.begin(own)
    // And a glass of its own, so the chimney is lit for good.
    const ring = partOf(it, 'summit-ring')
    if (ring.glass) return
    ring.glass = true
    w.keep(ring)
  },
  // Down in the hall the lantern up here would be asleep, so the arm shines for it.
  light(it) {
    const one = it.cradle.has
    const radius = it.done ? 60 : one?.lit ? 92 * (1 - (one.cover ?? 0)) : 0
    return radius > 4 ? { x: it.x + reachOf(it), y: it.y - seatUp - 6, radius } : null
  },
  paint(it, b, w) {
    const [x, y, dx] = [R(it.x), R(it.y), reachOf(it)]
    jib(b, x, y - tall + 14, dx)
    post(b, x, y, it.turn)
    ring(b, x + dx, y - ringUp, y - tall + 20, it, w)
  },
}

function post({ d, line }, x, y, turn) {
  d(iron.edge, x - 4, y - tall, 9, tall)
  d(iron.face, x - 3, y - tall + 1, 7, tall - 1)
  d(iron.light, x - 3, y - tall + 1, 2, tall - 1)
  d(iron.dark, x + 2, y - tall + 1, 2, tall - 1)
  for (const v of [30, 74, 118]) {
    d(iron.edge, x - 6, y - v, 13, 6)
    d(iron.light, x - 5, y - v + 1, 11, 1)
    d(iron.dark, x - 5, y - v + 2, 11, 3)
  }
  // Its foot is bolted to the lip.
  d(iron.edge, x - 14, y - 6, 29, 6)
  d(iron.face, x - 13, y - 5, 27, 5)
  d(iron.light, x - 13, y - 5, 27, 1)
  for (const u of [-10, 10]) d(iron.shine, x + u, y - 3, 2, 2)
  // The cap it all turns on.
  d(iron.edge, x - 6, y - tall - 5, 13, 7)
  d(brass[1], x - 5, y - tall - 4, 11, 5)
  d(brass[3], x - 5, y - tall - 4, 11, 1)
  // The crank: a wheel at her height, its handle goes round.
  const a = turn * Math.PI * 8
  d(iron.edge, x - 6, y - 26, 13, 13)
  d(brass[1], x - 5, y - 25, 11, 11)
  d(brass[0], x - 2, y - 22, 5, 5)
  d(brass[3], x - 5, y - 25, 11, 1)
  const [u, v] = [R(Math.cos(a) * 9), R(Math.sin(a) * 9)]
  line(ink, x, y - 20, x + u, y - 20 + v, 3)
  d(ink, x + u - 2, y - 22 + v, 6, 6)
  d(brass[3], x + u - 1, y - 21 + v, 4, 4)
}

// Seen from the side it is long, seen from its end only as thick as it is.
function jib({ d, line }, x, y, dx) {
  const way = Math.sign(dx) || 1
  const reach = Math.max(6, Math.abs(dx) + 5)
  const at = (u, w) => (way > 0 ? x + u : x - u - w)
  d(iron.edge, at(-2, reach + 2), y, reach + 2, 7)
  d(iron.face, at(-1, reach), y + 1, reach, 5)
  d(iron.light, at(-1, reach), y + 1, reach, 1)
  d(iron.dark, at(-1, reach), y + 5, reach, 1)
  line(iron.edge, x, y + 34, x + R(dx * 0.6), y + 6, 4)
  line(iron.face, x + way, y + 34, x + R(dx * 0.6), y + 7, 2)
  // Somebody's flat iron keeps it level.
  const back = Math.max(3, Math.abs(dx) * 0.34)
  d(iron.edge, at(-back - 2, back), y + 1, back, 5)
  d(iron.face, at(-back - 1, back), y + 2, back, 3)
  const u = x - way * R(back) - 9
  d(iron.edge, u + 7, y + 6, 4, 7)
  d(iron.edge, u + 2, y + 12, 14, 3)
  d(brass[2], u + 3, y + 13, 12, 1)
  for (let v = 0; v < 9; v++)
    d(iron.edge, u + 9 - 9 + (v < 2 ? 2 - v : 0), y + 17 + v, 18 - (v < 2 ? 4 : 0))
  d(iron.face, u + 1, y + 19, 16, 6)
  d(iron.light, u + 2, y + 18, 14, 1)
}

// The ring is as wide as she is tall and held by four claws. Its two chains also carry the place for the lantern.
function ring(b, x, y, top, it, w) {
  const { d, disk } = b
  for (const side of [-1, 1])
    for (let v = top; v < y - 14; v += 4) {
      const u = x + side * R(3 + ((v - top) / (y - 14 - top)) * 13)
      d(iron.edge, u - 1, v, 3, 4)
      d(iron.light, u, v + 1, 1, 2)
    }
  const glass = partGlass(it)
  if (glass) {
    const { shining } = glass
    disk(shining ? '#ffdf85' : '#3d6a86', x, y, 15)
    disk(shining ? cream : '#4c7691', x - 2, y - 2, 11)
    d(shining ? '#ffffff' : '#97f5e7', x - 9, y - 6, 2, 8)
    d(shining ? '#ffffff' : '#97f5e7', x - 7, y - 10, 6, 2)
  }
  for (const [u, v, tone] of rim) d(tone, x + u, y + v)
  for (const [u, v] of claws) {
    d(iron.edge, x + u - 3, y + v - 3, 7, 7)
    d(brass[2], x + u - 2, y + v - 2, 5, 5)
    d(brass[3], x + u - 2, y + v - 2, 5, 1)
  }
  // An arrow on its lower edge.
  for (let n = 0; n < 4; n++) d(peach, x - 3 + n, y + 23 + n, 7 - 2 * n, 1)
  seat(b, x, y - seatUp + ringUp, it, w)
}
const claws = [
  [-14, -14],
  [14, -14],
  [-14, 14],
  [14, 14],
]
const rim = []
for (let v = -20; v <= 20; v++)
  for (let u = -20; u <= 20; u++) {
    const far = Math.hypot(u, v)
    if (far > 20 || far < 14.6) continue
    const edge = far > 18.9 || far < 15.6
    rim.push([u, v, edge ? ink : u + v < -14 ? brass[3] : u + v < 8 ? brass[2] : brass[0]])
  }

// Four bent prongs, and on the plate behind them the shape of a lantern, worn bright.
function seat({ d, ctx }, x, y, it, w) {
  d(iron.edge, x - 11, y - 1, 23, 4)
  d(iron.face, x - 10, y, 21, 2)
  d(iron.light, x - 10, y, 21, 1)
  for (const side of [-1, 1]) {
    d(iron.edge, x + side * 10 - 1, y - 8, 3, 9)
    d(iron.light, x + side * 10, y - 7, 1, 7)
  }
  if (it.done) {
    d(ink, x - 6, y - 13, 12, 13)
    d(brass[1], x - 5, y - 12, 10, 11)
    d('#ffdf85', x - 3, y - 10, 6, 7)
    d(cream, x - 2, y - 9, 3, 5)
    d(brass[3], x - 5, y - 12, 10, 1)
    emit(ctx, x, y - 6, 60, 0xffc07a, w.reduced ? 0.9 : 1)
  } else if (!it.cradle.has) {
    for (const [u, v, a, c] of outline) d(iron.edge, x + u, y + v, a, c)
  }
}
// Dashes round something that is not there.
const outline = [
  [-3, -17, 6, 1],
  [-4, -16, 1, 2],
  [3, -16, 1, 2],
  [-6, -13, 4, 1],
  [2, -13, 4, 1],
  [-6, -11, 1, 3],
  [5, -11, 1, 3],
  [-6, -5, 1, 3],
  [5, -5, 1, 3],
]

const partGlass = (it) => {
  const lens = (it.lens ??= partOf(it, 'summit-ring'))
  return lens.glass ? { shining: lens.shaft?.level > 0.5 } : null
}

/** The post with its crank. Set it down on the lip, `long` pixels right of the middle of the chimney. */
const crane = { id: 'arm', kind, w: 14, h: 30, free: true }

const waitsForGlass = (it, w) => {
  const ring = partOf(it, 'summit-ring')
  return ring.kind.prompt(ring, w) === 'Set lens'
}
const held = rest({ takes: 'lantern', sets: null, keep: true, back: true, look: 'shelf' })
const cradle = {
  ...held,
  id: 'cradle',
  dx: long,
  dy: -seatUp,
  w: 22,
  h: 16,
  reach: 32,
  // Drawn with the arm. Over the hole nobody can reach it, so the crank has to bring it back.
  kind: {
    ...held.kind,
    always: true,
    paint: () => {},
    // With a glass in her pocket she means the ring, and otherwise the lantern above it.
    first: (it, w) => (it.has && !waitsForGlass(it, w) ? 30 : 0),
  },
}

const glass = lensRing({
  id: 'summit-ring',
  look: 'bare',
  aim: 'down',
  wide: 128,
  on: 'arm',
  at: (arm) => [reachOf(arm), -ringUp],
})
const { paint: hoop, ...unpainted } = glass.kind
const ringDown = { ...glass, kind: { ...unpainted, layer: 3 } }

/** Everything that belongs to the arm, for one square on the lip. */
export const arm = [crane, cradle, ringDown]

/** What lies in the cradle, for whoever wants to know. */
export const cradled = (land) => land.things.find((it) => holderOf(it)?.name === 'cradle') ?? null
