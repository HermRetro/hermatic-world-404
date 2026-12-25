import { ink, plum, violet, rose, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { still } from '../../paint/decor.js'
import { rising } from '../../paint/oldpage.js'
import { callOf, colorOf, lengthOf, tuneOf } from '../../tunes.js'

const R = Math.round
const S = Math.sin

// Things that hear a tune and things that make one. They all go by what is
// called out with w.call, so a tune from her console, a gramophone, an echo or
// a clever bird is the same to them.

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
