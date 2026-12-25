import { ink, plum, violet, rose, red, peach, cream } from '../../../brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../paint/decor.js'
import { label, ring, rising } from '../paint/oldpage.js'
import { speck } from '../paint/raster.js'
import { callOf, colorOf, lengthOf, tuneOf } from '../tunes.js'

const R = Math.round
const S = Math.sin

// Things that hear a tune and things that make one. They all go by what is
// called out with w.call, so a tune from her console, a gramophone, an echo or
// a clever bird is the same to them.

// ---- what a listener looks like ----------------------------------------------

const petal = ['#2b2550', '#584a86', '#8d78b8']

const stalk = still(24, 40, ({ d, line, disk }) => {
  line('#17332f', 11, 39, 12, 12, 4)
  line('#2f6b57', 12, 39, 13, 12, 2)
  d('#58a27a', 12, 14, 1, 24)
  for (const [x, y, way] of [
    [9, 32, -1],
    [15, 26, 1],
  ])
    for (let i = 0; i < 9; i++) {
      d('#17332f', x + way * i, y - R(i * 0.7) - 1, 2, 5 - R(i / 3))
      d(i < 5 ? '#2f6b57' : '#58a27a', x + way * i, y - R(i * 0.7), 1, 3 - R(i / 4))
    }
  disk('#17332f', 12, 38, 6, 2)
})

// A trumpet on a stalk. Shut it hangs its head, open it is a horn full of light.
function flower(it, b, w, t) {
  const { d, disk } = b
  const color = colorOf(it.call)
  const sway = w.reduced ? 0 : R(S(t * 1.3 + it.x))
  const nod = it.no > 0 ? R(S(it.no * 22) * 2) : 0
  stalk(b.ctx, it.x, it.y)
  const x = R(it.x) + 1 + sway + nod
  const y = R(it.y) - 28
  const tall = 13 + R(4 * it.open)
  for (let v = 0; v < tall; v++) {
    const u = v / tall
    const shut = 4 * S(Math.PI * (0.2 + 0.72 * u))
    const wide = 2 + 11 * u ** 2.2
    const half = R(shut + (wide - shut) * it.open)
    d(ink, x - half - 1, y - v, 2 * half + 3)
    d(petal[0], x - half, y - v, 2 * half + 1)
    d(petal[1], x - half, y - v, half + 1)
    d(petal[2], x - half + 1, y - v, Math.max(1, R(half * 0.5)))
    if (it.open < 1) d(color, x, y - v, 1)
  }
  const top = y - tall
  if (it.open < 0.4) {
    d(ink, x - 1, top - 2, 3, 3)
    d(color, x, top - 1, 1, 2)
    return
  }
  // The rim is an oval one looks into, with five petals that curl over it.
  const half = R(3 + 11 * it.open)
  for (const [n, long] of [
    [-1, 8],
    [1, 8],
    [-0.55, 10],
    [0.55, 10],
    [0, 7],
  ]) {
    const u = x + R(n * half)
    const drop = R(long * it.open)
    d(ink, u - 5, top, 11, drop)
    d(ink, u - 3, top + drop, 7, 1)
    d(n > 0 ? petal[2] : color, u - 4, top, 9, drop - 1)
    d(color, u - 4, top, 7, drop - 3)
    d(petal[1], u - 2, top + drop - 1, 5, 1)
    d(petal[1], u, top + 2, 1, drop - 4)
  }
  disk(ink, x, top - 1, half + 1, 3)
  disk(cream, x, top - 1, half, 2)
  disk(color, x, top, half - 2, 1)
  d(petal[1], x, top - 7, 1, 7)
  d(cream, x - 1, top - 8, 3, 3)
  emit(b.ctx, x, top - 2, 44 * it.open, color, 0.8 * it.open)
}

const boulder = still(48, 52, ({ d, rnd }) => {
  for (let y = 0; y < 50; y++) {
    const u = y / 50
    const half = R(
      22 * Math.min(1, 0.55 + 0.75 * Math.sqrt(u)) - (y < 4 ? (4 - y) * 1.6 : 0) + S(y * 0.4),
    )
    d(ink, 24 - half - 1, y + 1, 2 * half + 2)
    d('#2c2f52', 24 - half, y + 1, 2 * half)
    d(plum, 24 - half, y + 1, R(half * 1.4 + S(y * 0.9) * 2))
    d(violet, 24 - half, y + 1, R(half * (0.7 - 0.35 * u) + S(y * 0.7) * 1.5))
    if (y < 2) d(y ? rose : peach, 24 - half + 1, y + 1, 2 * half - 2)
  }
  // Brow and nose are one piece, the rest is worn.
  d(ink, 9, 17, 12, 3)
  d(ink, 27, 17, 12, 3)
  d('#857d96', 9, 15, 30, 2)
  d('#857d96', 21, 16, 5, 13)
  d(violet, 25, 17, 2, 13)
  d(ink, 20, 29, 8, 2)
  for (let i = 0; i < 9; i++) d('#242644', 6 + R(rnd() * 34), 6 + R(rnd() * 40), 2 + R(rnd() * 4), 1)
  for (let i = 0; i < 5; i++) d('#2f6b57', 6 + i * 3, 4 - R(S(i) * 2), 4, 2)
  d('#58a27a', 9, 2, 6, 1)
})

// A head of stone with its eyes shut.
function face(it, b, w, t) {
  const { d } = b
  const color = colorOf(it.call)
  const x = R(it.x)
  const y = R(it.y) - 52
  boulder(b.ctx, it.x, it.y + 2)
  const wide = R(5 * Math.min(1, it.open * 2))
  const blink = it.open === 1 && !w.reduced && (t + it.x) % 5 < 0.14
  const look = it.look ?? 0
  for (const u of [-9, 9]) {
    d(ink, x + u - 5, y + 23, 10, 4)
    if (!wide || blink) {
      d('#857d96', x + u - 4, y + 26, 8)
      continue
    }
    d(ink, x + u - 5, y + 22, 10, wide + 1)
    d(color, x + u - 4, y + 23, 8, wide - 1)
    d(ink, x + u - 1 + look * 2, y + 23, 3, Math.max(1, wide - 2))
  }
  const mouth = it.no > 0 ? 0 : R(8 * it.open)
  const shift = it.no > 0 ? R(S(it.no * 22) * 2) : 0
  d(ink, x - 8 + shift, y + 37, 16, 2 + mouth)
  if (mouth > 2) {
    d(color, x - 6, y + 39, 12, mouth - 2)
    d(cream, x - 3, y + 39 + (mouth >> 1), 6, 1)
  } else d('#857d96', x - 7 + shift, y + 39, 14)
  if (it.open > 0.2) emit(b.ctx, x, y + 32, 52 * it.open, color, 0.7 * it.open)
}

const chest = still(26, 14, ({ d }) => {
  d(ink, 1, 2, 24, 11)
  d('#6d3945', 2, 3, 22, 9)
  d('#9f514b', 2, 3, 22, 4)
  d(peach, 2, 3, 22, 1)
  for (const x of [5, 12, 19]) d('#efa855', x, 7, 2, 3)
  d(ink, 0, 12, 4, 2)
  d(ink, 22, 12, 4, 2)
})

// A music box. When its tune comes back a dancer stands up in it and turns.
function box(it, b, w, t) {
  const { d } = b
  const x = R(it.x)
  const y = R(it.y)
  const color = colorOf(it.call)
  chest(b.ctx, x, y)
  const jolt = it.no > 0 ? R(Math.abs(S(it.no * 22)) * 2) : 0
  if (it.open < 0.1) {
    d(ink, x - 12, y - 14 - jolt, 24, 4)
    d('#9f514b', x - 11, y - 13 - jolt, 22, 2)
    d(peach, x - 11, y - 13 - jolt, 22, 1)
    d(color, x - 2, y - 11, 4, 2)
    return
  }
  // The lid stands up behind, lined with blue velvet and stars.
  const tall = R(4 + 17 * it.open)
  const top = y - 11 - tall
  d(ink, x - 12, top - 1, 24, tall + 1)
  d('#9f514b', x - 11, top, 22, tall)
  d(peach, x - 11, top, 22, 1)
  d('#241a33', x - 9, top + 2, 18, tall - 2)
  d('#33416f', x - 8, top + 3, 16, Math.max(0, tall - 5))
  if (it.open < 0.6) return
  for (const [u, v] of [
    [-6, 5],
    [5, 4],
    [6, 11],
    [-7, 12],
  ])
    d(cream, x + u, top + v)
  // Her skirt widens and closes as she turns, and one arm goes round.
  const turn = w.reduced ? 1 : Math.floor(t * 3) % 4
  const [skirt, arm] = [
    [4, 3],
    [3, 0],
    [4, -4],
    [2, 0],
  ][turn]
  const foot = y - 11
  d('#c5b6b1', x, foot - 4, 1, 4)
  d(color, x - skirt, foot - 6, 2 * skirt + 1, 2)
  d(color, x - skirt + 1, foot - 7, 2 * skirt - 1)
  d(color, x - 1, foot - 10, 3, 3)
  d(cream, x - 1, foot - 13, 3, 3)
  d(ink, x - 1, foot - 14, 3, 1)
  d(cream, x + arm, foot - 10 - (arm ? 1 : 3), 1, arm ? 1 : 3)
  emit(b.ctx, x, y - 14, 34 * it.open, color, 0.7 * it.open)
}

const leaf = still(20, 48, ({ d, rnd }) => {
  d(ink, 0, 0, 20, 48)
  d('#463148', 1, 1, 18, 46)
  for (const x of [1, 7, 13]) {
    d('#714052', x, 1, 5, 46)
    d('#ad6059', x, 1, 1, 46)
    d(ink, x + 5, 1, 1, 46)
    for (let i = 0; i < 4; i++)
      d('#463148', x + 1 + R(rnd() * 2), 3 + R(rnd() * 40), 2, 4 + R(rnd() * 5))
  }
  for (const y of [5, 40]) {
    d(ink, 1, y - 1, 18, 5)
    d('#857d96', 1, y, 18, 3)
    d('#c5b6b1', 1, y, 18, 1)
    for (const x of [3, 9, 15]) d(ink, x, y + 1, 1, 1)
  }
})

// A door that somebody gave an ear. It goes up when it has heard enough.
function door(it, b, w) {
  const { d, disk } = b
  const x = R(it.x)
  const y = R(it.y)
  const color = colorOf(it.call)
  const up = R((it.h - 3) * it.open)
  const { ctx } = b
  d('#0d1230', x - 9, y - it.h, 18, it.h)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - 10, y - it.h, 20, it.h)
  ctx.clip()
  leaf(ctx, x, y - up)
  const perk = it.heed > 0 ? 1 : 0
  const shake = it.no > 0 ? R(S(it.no * 22)) : 0
  const v = y - 25 - up - perk
  disk(ink, x + shake, v, 7, 9 + perk)
  disk(rose, x + shake, v, 6, 8 + perk)
  disk('#7c4050', x + 1 + shake, v, 4, 6)
  d(peach, x - 4 + shake, v - 5, 2, 8)
  disk(it.open > 0 || it.heed > 0 ? color : ink, x + 1 + shake, v + 1, 1, 2)
  ctx.restore()
  for (const u of [-13, 9]) {
    d(ink, x + u - 1, y - it.h - 2, 6, it.h + 2)
    d('#555073', x + u, y - it.h - 2, 4, it.h + 2)
    d('#857d96', x + u, y - it.h - 2, 1, it.h + 2)
    for (let j = 10; j < it.h; j += 12) d(ink, x + u, y - j, 4, 1)
  }
  d(ink, x - 16, y - it.h - 9, 32, 9)
  d('#555073', x - 15, y - it.h - 8, 30, 7)
  d('#857d96', x - 15, y - it.h - 8, 30, 2)
  d(peach, x - 15, y - it.h - 8, 30, 1)
  d(ink, x - 4, y - it.h - 6, 8, 4)
  d(color, x - 3, y - it.h - 5, 6, 2)
  if (it.open > 0) emit(ctx, x, y - it.h - 4, 30, color, 0.6)
}

const forms = {
  flower: { w: 22, h: 44, paint: flower, says: 'Touch' },
  face: { w: 44, h: 50, paint: face, says: 'Touch' },
  box: { w: 24, h: 16, paint: box, says: 'Wind' },
  door: { w: 20, h: 48, paint: door, says: 'Knock' },
}

/**
 * Something that opens to a tune: a flower, a stone face, a music box or a door
 * with an ear. Touching it makes it hum the first two notes of what it waits for.
 * After that it leaves E to her console for a few seconds, so she can answer on the spot.
 *
 * listener({ tune: 'tide', sets: 'gate' })
 * listener({ tune: 'bell', form: 'door', keep: false, stay: 6 })
 *
 * - `tune`  the name of a tune, or any other sound that is called out, such as `bell`
 * - `form`  `flower`, `face`, `box` or `door`; only the door is solid
 * - `sets`  the signal that goes on once it is open
 * - `keep`  open for good (needs an `id` in the room); otherwise it shuts after `stay` seconds
 */
export function listener({ tune, sets = null, keep = true, form = 'flower', stay = 8, ...rest }) {
  const { w, h, says } = forms[form]
  return { kind: listening, call: callOf(tune), sets, lasts: keep, form, stay, says, w, h, ...rest }
}

// Whether she or a crate stands where the door comes down.
const blocked = (it, w) => {
  const { hero } = w
  const inside = (o, half) =>
    Math.abs(o.x - it.x) < it.w / 2 + half && o.y > it.y - it.h && o.y - it.h < it.y
  return inside(hero, 9) || w.awake.some((o) => o !== it && o.kind.box && inside(o, o.w / 2))
}

const patience = 5

const listening = {
  layer: -1,
  reach: 12,
  start(it, w) {
    const open = it.lasts && w.kept(it)
    it.open = open ? 1 : 0
    it.goal = it.open
    it.no = it.heed = it.left = 0
    it.sung = -9
    if (open && it.sets) w.set(it.land, it.sets, true)
  },
  // Once it has hummed it waits for an answer, so the next E is for the console.
  prompt: (it, w) => (it.goal || w.time - it.sung < patience ? null : it.says),
  use(it, w) {
    it.sung = w.time
    it.heed = 1
    w.noise(it.call, it.x, it.y - it.h, { notes: 2, soft: true })
    return 'operate'
  },
  hear(it, w, { name, x, by }) {
    if (by === it) return
    it.look = Math.sign(x - it.x)
    it.heed = 1.2
    if (name !== it.call) {
      // A wrong tune is still a tune. Other noises it does not even answer.
      if (tuneOf(name) && !it.goal) it.no = 0.6
      return
    }
    it.left = it.stay
    if (it.goal) return
    it.goal = 1
    it.pace = 1 / Math.max(0.6, lengthOf(name))
  },
  step(it, w, dt) {
    it.no = Math.max(0, it.no - dt)
    it.heed = Math.max(0, it.heed - dt)
    if (it.goal > it.open) {
      it.open = Math.min(1, it.open + it.pace * dt)
      if (it.open < 1) return
      if (it.sets) w.set(it.land, it.sets, true)
      if (it.lasts) w.keep(it)
      w.noise('opened', it.x, it.y - it.h / 2)
      const colors = [colorOf(it.call), cream]
      w.puff({ x: it.x, y: it.y - it.h + 6, wide: 9, count: 9, gravity: 14, life: 1.1, colors })
    } else if (it.goal && !it.lasts) {
      it.left -= dt
      if (it.left > 0) return
      it.goal = 0
      if (it.sets) w.set(it.land, it.sets, false)
    } else if (it.open > it.goal && !(it.form === 'door' && blocked(it, w)))
      it.open = Math.max(0, it.open - dt * 1.4)
  },
  box(it) {
    if (it.form !== 'door' || it.open > 0.94) return null
    const bottom = it.y - R((it.h - 3) * it.open)
    return { left: it.x - 10, right: it.x + 10, top: it.y - it.h - 8, bottom }
  },
  light: (it) => (it.open > 0.4 ? { x: it.x, y: it.y - it.h + 6, radius: 44 * it.open } : null),
  paint: (it, b, w, t) => forms[it.form].paint(it, b, w, t),
  near(it, b, w) {
    if (w.time - it.sung < 2) rising(b, it.call, it.x, it.y - it.h, w.time - it.sung, w.reduced, 2)
  },
}

// ---- what repeats ---------------------------------------------------------------

const conch = still(44, 46, ({ d, disk, rock }) => {
  rock(22, 45, 17, 13)
  // The shell winds in on itself, lighter with every turn.
  /** @type {[number, number, number, string][]} */
  const turns = [
    [20, 21, 15, ink],
    [20, 21, 14, '#7a4d5e'],
    [18, 19, 11, '#a96a68'],
    [17, 18, 9, ink],
    [17, 18, 8, '#c98a78'],
    [16, 17, 5, ink],
    [16, 17, 4, '#ffcc87'],
  ]
  for (const [x, y, r, color] of turns) disk(color, x, y, r, R(r * 0.92))
  for (const [x, y] of [
    [8, 9],
    [15, 5],
    [24, 6],
    [5, 18],
  ]) {
    d(ink, x - 1, y - 2, 5, 5)
    d('#e8b08d', x, y - 1, 2, 3)
  }
  disk(ink, 33, 25, 8, 11)
  disk('#e8b08d', 33, 25, 7, 10)
  disk('#5b2f4a', 34, 25, 5, 8)
  disk('#2a1938', 35, 26, 3, 6)
  d(cream, 28, 17, 2, 7)
})

/**
 * A big shell that says again what it heard, `delay` seconds later and `range`
 * pixels far. Shells pass a sound on from one to the next, but never back.
 * Blowing into it brings back the last thing it heard.
 */
export function echo({ delay = 1.4, range = 420, ...rest } = {}) {
  return { kind: echoing, delay, range, w: 34, h: 40, ...rest }
}

const passed = (it, by) => {
  for (let one = by; one; one = one.from) if (one === it) return true
  return false
}

const echoing = {
  layer: -1,
  keen: 60,
  start(it) {
    it.last = null
    it.from = null
    it.due = 0
  },
  prompt: () => 'Blow',
  use(it, w) {
    it.from = null
    w.call(it.last ?? 'whistle', it.x, it.y - 24, it, it.range)
    it.said = w.time
    return 'operate'
  },
  hear(it, w, { name, by }) {
    if (it.due || passed(it, by)) return
    it.last = name
    it.from = by?.kind === echoing ? by : null
    it.due = w.time + it.delay
  },
  step(it, w) {
    if (!it.due || w.time < it.due) return
    it.due = 0
    it.said = w.time
    w.call(it.last, it.x, it.y - 24, it, it.range)
  },
  paint(it, b, w) {
    conch(b.ctx, it.x, it.y + 1)
    const { d } = b
    const x = R(it.x)
    const y = R(it.y)
    if (it.due) {
      // The sound runs round inside, from the mouth to the middle.
      const u = 1 - (it.due - w.time) / it.delay
      for (let i = 0; i < 4; i++) {
        const a = (u * 1.6 - i * 0.05) * 2 * Math.PI
        const r = 12 * (1 - 0.7 * u)
        d(colorOf(it.last), x - 4 + r * Math.cos(a), y - 26 + r * S(a), 2, 2)
      }
      emit(b.ctx, x, y - 24, 26, colorOf(it.last), 0.5)
    }
  },
  near(it, b, w) {
    const age = w.time - (it.said ?? -9)
    if (age > lengthOf(it.last ?? '') + 1) return
    const color = colorOf(it.last ?? '')
    if (w.reduced ? age < 0.8 : age < 0.9)
      ring(b, it.x + 12, it.y - 20, w.reduced ? 40 : it.range * (age / 0.9), color)
    if (it.last) rising(b, it.last, it.x + 14, it.y - 32, age, w.reduced)
  },
}

// ---- what hums --------------------------------------------------------------------

const pump = still(36, 34, ({ d, disk }) => {
  d(ink, 1, 30, 34, 4)
  d('#654257', 2, 31, 32, 2)
  d(ink, 4, 11, 22, 20)
  d('#7c4050', 5, 12, 20, 18)
  d('#b8695c', 5, 12, 13, 18)
  d('#e29a70', 7, 12, 3, 18)
  d(peach, 5, 12, 20, 1)
  for (const y of [16, 26]) {
    d(ink, 4, y, 22, 2)
    for (const x of [6, 12, 18, 23]) d('#efa855', x, y, 1, 1)
  }
  disk(ink, 15, 21, 4)
  disk(cream, 15, 21, 3)
  d(ink, 8, 5, 5, 7)
  d('#857d96', 9, 5, 3, 7)
  d(ink, 7, 3, 7, 3)
  d('#c5b6b1', 8, 4, 5, 1)
})

function engine(it, b, w, t) {
  const { d, disk, line } = b
  const x = R(it.x)
  const y = R(it.y)
  const turn = it.runs && !w.reduced ? t * 7 : 0.6
  const jump = it.runs && !w.reduced && t % 0.5 < 0.1 ? 1 : 0
  pump(b.ctx, x, y - jump)
  disk(ink, x + 11, y - 13, 8)
  disk('#a45658', x + 11, y - 13, 7)
  disk('#241a33', x + 11, y - 13, 5)
  for (let i = 0; i < 3; i++) {
    const a = turn + (i * Math.PI) / 3
    const [u, v] = [5 * Math.cos(a), 5 * S(a)]
    line('#e29a70', x + 11 - u, y - 13 - v, x + 11 + u, y - 13 + v)
  }
  d(peach, x + 10, y - 14, 3, 3)
  line(ink, x - 3, y - 13, x - 3 + R(2 * S(turn)), y - 15)
}

const basket = still(26, 34, ({ d, disk }) => {
  d(ink, 11, 0, 4, 7)
  d('#d48a59', 12, 0, 1, 6)
  for (const [y, r] of [
    [9, 6],
    [14, 9],
    [19, 11],
    [24, 10],
    [28, 7],
  ]) {
    disk(ink, 13, y, r + 1, 4)
    disk('#a4693f', 13, y, r, 3)
    disk('#d99a4e', 11, y - 1, r - 3, 2)
    d('#ffcc87', 13 - R(r * 0.7), y - 3, R(r * 0.9), 1)
  }
  disk(ink, 13, 24, 3, 3)
})

// Hangs from whatever is above it.
function hive(it, b, w, t) {
  basket(b.ctx, it.x, it.y)
  for (let i = 0; i < 5; i++) {
    const a = w.reduced ? i * 1.3 : t * (1.7 + i * 0.3) * (it.runs ? 1 : 2.4) + i * 1.9
    const far = 13 + 4 * i
    const x = it.x + far * S(a)
    const y = it.y - 16 + 9 * Math.cos(a * 1.4 + i)
    b.d(ink, x - 1, y, 4, 2)
    b.d('#ffcb79', x, y, 2, 1)
    if (Math.floor(t * 9 + i) % 2) b.d('#c5b6b1', x, y - 1, 1, 1)
  }
}

const horned = still(36, 44, ({ d, disk }) => {
  d(ink, 3, 30, 26, 13)
  d('#6d3945', 4, 31, 24, 11)
  d('#9f514b', 4, 31, 24, 5)
  d(peach, 4, 31, 24, 1)
  d('#efa855', 6, 38, 3, 2)
  d('#efa855', 22, 38, 3, 2)
  d(ink, 7, 26, 18, 4)
  d('#403c58', 8, 27, 16, 2)
  // The horn grows out of the arm and opens to the right.
  for (let i = 0; i < 22; i++) {
    const half = 1.5 + (i / 22) ** 2 * 11
    const x = 9 + i
    const y = 24 - i * 0.55 - 3 * S((i / 22) * 3)
    d(ink, x, y - half - 1, 2, 2 * half + 3)
    d('#8a5a3c', x, y - half, 1, 2 * half + 1)
    d('#e0a24f', x, y - half, 1, half)
    d(cream, x, y - half + 1, 1, 1)
  }
  disk(ink, 31, 9, 4, 14)
  disk('#5b2f4a', 31, 9, 3, 12)
  disk('#2a1938', 32, 10, 1, 8)
})

function gramophone(it, b, w, t) {
  const x = R(it.x)
  const y = R(it.y)
  horned(b.ctx, x, y)
  b.d(colorOf(it.sound), x - 5, y - 17, 7, 1)
  const a = it.runs && !w.reduced ? Math.floor(t * 6) % 4 : 0
  b.d(cream, x - 7 + a * 3, y - 16, 2, 1)
  // The crank at its side.
  b.d(ink, x - 17, y - 9, 4, 3)
  b.d('#c5b6b1', x - 17, y - 9 + [0, 1, 0, -1][a], 2, 4)
}

const toad = still(26, 16, ({ d, disk }) => {
  disk(ink, 12, 11, 11, 5)
  disk('#2f6b57', 12, 10, 10, 5)
  disk('#4a9373', 11, 8, 8, 4)
  d('#99e3ca', 6, 5, 8, 1)
  for (const [x, y] of [
    [6, 9],
    [11, 7],
    [9, 11],
  ])
    d('#17332f', x, y, 2, 1)
  disk(ink, 18, 5, 4, 4)
  disk('#4a9373', 18, 5, 3, 3)
  d(cream, 18, 3, 3, 3)
  d(ink, 19, 3, 2, 2)
  d(ink, 2, 14, 8, 2)
  d('#2f6b57', 3, 14, 6, 1)
  d(ink, 15, 14, 8, 2)
  d('#4a9373', 16, 14, 6, 1)
  d(ink, 14, 9, 9, 1)
})

function frog(it, b, w) {
  toad(b.ctx, it.x, it.y)
  // Its throat fills just before it is heard.
  const full = it.runs ? Math.max(0, 1 - Math.abs(it.wait - 0.15) / 0.4) : 0
  const r = R(6 * full)
  if (r < 2) return
  b.disk(ink, it.x + 8, it.y - 4, r + 1, r)
  b.disk('#ffcc87', it.x + 8, it.y - 4, r, r - 1)
  b.d(cream, it.x + 6, it.y - 4 - (r >> 1), 2, 1)
}

const singers = {
  engine: { w: 34, h: 32, paint: engine, says: 'Kick' },
  hive: { w: 24, h: 34, paint: hive, says: 'Knock', hang: true },
  gramophone: { w: 30, h: 40, paint: gramophone, says: 'Crank' },
  frog: { w: 22, h: 14, paint: frog, says: 'Poke' },
}

/**
 * Something that makes a sound of its own, which she can record by sitting near it.
 *
 * humming({ sound: 'engine', form: 'engine' })
 * humming({ sound: 'errand', form: 'gramophone', carries: 120 })
 *
 * - `sound`    the name of a tune, or any word a listener may wait for
 * - `form`     `engine`, `hive` (hangs from the roof), `gramophone` or `frog`
 * - `every`    seconds from one sound to the next
 * - `carries`  how far listeners hear it by themselves; 0 is for her alone
 * - `when`     the signal it needs to run
 */
export function humming({ sound, form = 'engine', every = 2.4, carries = 0, ...rest }) {
  const call = callOf(sound)
  const { w, h, says, hang = false } = singers[form]
  const pause = tuneOf(call) ? lengthOf(call) + 1.2 : every
  return { kind: singing, sound: call, form, pause, carries, says, w, h, hang, ...rest }
}

const singing = {
  layer: -1,
  start(it) {
    // Things that hang are set down by their top.
    it.top ??= it.hang ? it.h : 0
    it.y += it.top
    it.hush = 0
    it.sang = -9
    it.wait = 0.4 + (Math.abs(it.homeX) % 13) / 13
    it.runs = false
  },
  // Whoever sits down beside it with the console wants to listen, not to kick.
  prompt: (it, w) => (it.hush || (w.hero?.sit && w.gear.has('handheld')) ? null : it.says),
  use(it, w) {
    it.hush = 3
    w.noise('hiccup', it.x, it.y - it.h / 2)
    const x = it.x
    w.puff({ x, y: it.y - it.h + 4, count: 7, vy: -34, colors: ['#857d96', '#c5b6b1'] })
    return 'operate'
  },
  hum: (it) => (it.runs ? it.sound : null),
  step(it, w, dt) {
    it.hush = Math.max(0, it.hush - dt)
    it.runs = !it.hush && w.meets(it)
    if (!it.runs) return
    it.wait -= dt
    if (it.wait > 0) return
    it.wait += it.pause
    it.sang = w.time
    if (it.carries) w.call(it.sound, it.x, it.y - it.h / 2, it, it.carries)
    else w.noise(it.sound, it.x, it.y - it.h / 2, { soft: true })
  },
  paint: (it, b, w, t) => singers[it.form].paint(it, b, w, t),
  near(it, b, w) {
    const age = w.time - it.sang
    if (it.hush || age > it.pause) return
    if (tuneOf(it.sound)) return rising(b, it.sound, it.x + 4, it.y - it.h, age, w.reduced)
    // Two short bows on either side, for a sound without a tune.
    if (age > 0.7) return
    const far = it.w / 2 + 3 + (w.reduced ? 3 : R(age * 12))
    for (const side of [-1, 1])
      for (const [u, v] of [
        [0, -3],
        [1, -2],
        [1, -1],
        [1, 0],
        [1, 1],
        [0, 2],
      ])
        b.d(cream, it.x + side * (far + u), it.y - it.h / 2 + v)
  },
}

// ---- what can be found ---------------------------------------------------------------

/**
 * A loose cartridge with a tune on it, leaning in the grass. She takes it by
 * walking into it and keeps it for good.
 */
export function tape({ tune, ...rest }) {
  return { kind: loose, id: 'tape-' + tune, tune, call: callOf(tune), w: 12, h: 14, ...rest }
}

const loose = {
  layer: 1,
  start(it, w) {
    it.taken = w.found.has('tape:' + it.tune) ? -9 : null
  },
  touch(it, w) {
    if (it.taken !== null) return
    it.taken = w.time
    w.found.add('tape:' + it.tune)
    w.event = 'found'
    const colors = [colorOf(it.call), cream]
    w.puff({ x: it.x, y: it.y - 8, count: 10, vy: -30, gravity: 40, colors })
  },
  paint(it, b, w, t) {
    if (it.taken !== null) return
    const x = R(it.x)
    const y = R(it.y)
    label(b, it.call, x, y + 1)
    for (const [u, n] of [
      [-7, 5],
      [-4, 3],
      [5, 4],
      [7, 6],
    ]) {
      b.d(red, x + u, y - n, 1, n)
      b.d(peach, x + u, y - n)
    }
    const glint = w.reduced ? 1 : (t + speck(x, y)) % 3
    if (glint < 0.25) b.d(cream, x - 3 + R(glint * 24), y - 10, 1, 3)
    emit(b.ctx, x, y - 6, 20, colorOf(it.call), 0.45)
  },
  near(it, b, w) {
    const age = w.time - (it.taken ?? -9)
    if (age < 1.2) label(b, it.call, R(w.hero.x), R(w.hero.y) - 40 - R(Math.min(1, age * 4) * 6))
  },
}

// ---- who was here then ------------------------------------------------------------------

// Coat, its lit side, hat and hair of somebody from the old page.
const wardrobe = [
  ['#5a3348', '#a45658', '#241a33'],
  ['#2f4a5e', '#5f8f9c', '#8a5a3c'],
  ['#4b3a62', '#857d96', '#5a3348'],
  ['#6b4a35', '#c98a5b', '#22243f'],
]

/**
 * Somebody who lived here, for the window only. They walk up and down `walk`
 * pixels, stop at both ends and go about their day; nothing she does matters.
 *
 * - `does`     `stroll`, `sweep` or `carry`
 * - `coat`     0 to 3
 * - `notices`  one in a great many: if she stands still beside them for a while, they stop,
 *              and turn, and look at her. And when she looks again they have come closer
 */
export function bygone({ walk = 60, does = 'stroll', coat = 0, notices = false, ...rest } = {}) {
  return { kind: resident, era: 'then', walk, does, coat, notices, w: 16, h: 38, ...rest }
}

// A little along the ground as it lay then. False where it ends.
function stroll(it, w, far) {
  const x = it.x + it.way * far
  let y = R(it.y)
  const solid = (v) => w.plane.filled(R(x), v, v + 1, true) || w.plane.boards(R(x), v, true)
  while (solid(y - 1) && it.y - y < 4) y--
  while (!solid(y) && y - it.y < 4) y++
  if (solid(y - 1) || !solid(y)) return false
  it.x = x
  it.y = y
  it.steps += far
  return true
}

// The one who can tell that somebody is standing there.
function watch(it, w, dt) {
  const h = w.hero
  const level = Math.abs(h.y - it.y) < 30
  if (h.old) {
    const still = level && Math.abs(h.x - it.x) < 60 && Math.abs(h.vx) < 4
    it.near = still ? it.near + dt : Math.max(0, it.near - dt * 2)
    if (it.near < 2.2 && !it.stare) return
    if (it.near > 2.2) {
      if (!it.stare) w.noise('noticed', it.x, it.y - 30)
      it.stare = 1.5
      it.knows = true
    }
  } else {
    // Nobody sees them now, and they have not forgotten her.
    if (!it.knows || !level || Math.abs(h.x - it.homeX) > 240) return
    it.stare = 1.5
    it.near = 0
  }
  const far = h.x - it.x
  it.way = Math.sign(far) || 1
  if (!h.old && Math.abs(far) > 26) stroll(it, w, 70 * dt)
}

const resident = {
  layer: 2,
  start(it) {
    it.way = it.homeX % 2 ? 1 : -1
    it.pause = 1
    it.stare = 0
    it.steps = 0
    it.near = 0
    it.knows = false
  },
  step(it, w, dt) {
    if (it.notices) watch(it, w, dt)
    it.stare = Math.max(0, it.stare - dt)
    if (it.stare) return
    it.pause = Math.max(0, it.pause - dt)
    if (it.pause) return
    const goal = it.homeX + (it.way * it.walk) / 2
    if (stroll(it, w, 24 * dt) && (goal - it.x) * it.way > 0) return
    it.way = -it.way
    it.pause = 1.6 + 2 * speck(R(it.steps), R(it.homeX), 5)
  },
  paint(it, b, w, t) {
    const { d, disk } = b
    const [dark, lit, hat] = wardrobe[it.coat % wardrobe.length]
    const x = R(it.x)
    const walks = !it.pause && !it.stare
    const stride = walks ? [0, 1, 2, 1][Math.floor(it.steps / 5) % 4] : 0
    const y = R(it.y)
    const f = it.way
    const lift = stride === 1 ? 1 : 0
    // A shape in the local handwriting: ink around, light on the side that is turned to it.
    const part = (color, u, v, p, q = 1) => d(color, f > 0 ? x + u : x - u - p, y - v - lift, p, q)
    part(ink, -5 - stride, 8, 5, 8 + lift)
    part(ink, 1 + stride, 8, 6, 8 + lift)
    part('#857d96', -4 - stride, 7, 2, 5)
    part('#857d96', 2 + stride, 7, 2, 5)
    for (let j = 0; j < 18; j++) {
      const half = 5 + (j > 12 ? 2 : j > 5 ? 1 : 0)
      part(ink, -half - 1, 26 - j, 2 * half + 2)
      part(dark, -half, 26 - j, 2 * half)
      part(lit, 1, 26 - j, half - 1)
    }
    part(ink, 0, 24, 1, 12)
    const nod = it.does === 'sweep' && walks ? 1 : 0
    disk(ink, x + f * nod, y - 31 - lift, 6, 6)
    disk('#ffcc87', x + f * nod, y - 31 - lift, 5, 5)
    // Hair behind, a hat on top. Somebody who has seen her turns the whole face.
    part(hat, -5 + nod, 35, 4, 8)
    part(ink, -7 + nod, 35, 14, 2)
    part(hat, -5 + nod, 39, 10, 4)
    part(ink, -5 + nod, 40, 10, 1)
    part(ink, -6 + nod, 39, 1, 4)
    part(ink, 5 + nod, 39, 1, 4)
    if (it.stare) {
      part(ink, -2, 32, 2, 3)
      part(ink, 2, 32, 2, 3)
    } else part(ink, 3 + nod, 32, 1, 2)
    if (it.does === 'sweep') {
      const swing = walks || it.pause ? R(3 * S(t * 4 + it.homeX)) : 0
      b.line(ink, x + f * 5, y - 21, x + f * (13 + swing), y - 3, 2)
      b.line('#d48a59', x + f * 5, y - 21, x + f * (13 + swing), y - 3)
      part(ink, 9 + swing, 5, 9, 5)
      part('#efa855', 10 + swing, 4, 7, 3)
      part('#ffcc87', 2, 21, 5, 3)
    } else if (it.does === 'carry') {
      part(ink, 4, 22, 13, 11)
      part('#9f514b', 5, 21, 11, 9)
      part(peach, 5, 21, 11)
      part('#6d3945', 5, 17, 11)
      part('#ffcc87', 3, 15, 5, 3)
    } else {
      part(ink, it.stare ? 6 : 4, 23, 4, 11)
      part(lit, it.stare ? 7 : 5, 22, 2, 8)
      part('#ffcc87', it.stare ? 7 : 5, 14, 2, 2)
    }
  },
}
