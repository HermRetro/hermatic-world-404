import { ink, peach, cream } from '../../../../art/brush.js'
import { still } from '../../paint/decor.js'
import { rising } from '../../paint/oldpage.js'
import { callOf, colorOf, lengthOf, tuneOf } from '../../tunes.js'
import { renamed } from '../../renamed.js'
import { prompts } from '../../../words.js'

const R = Math.round
const S = Math.sin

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
  engine: { w: 34, h: 32, paint: engine, says: prompts.kick },
  hive: { w: 24, h: 34, paint: hive, says: prompts.knock, hang: true },
  gramophone: { w: 30, h: 40, paint: gramophone, says: prompts.crank },
  frog: { w: 22, h: 14, paint: frog, says: prompts.poke },
}

/**
 * Something that makes a sound of its own, which she can record by sitting near it.
 *
 * humming({ sound: 'engine', look: 'engine' })
 * humming({ sound: 'errand', look: 'gramophone', carries: 120 })
 *
 * - `sound`    the name of a tune, or any word a listener may wait for
 * - `look`     `engine`, `hive` (hangs from the roof), `gramophone` or `frog`
 * - `every`    seconds from one sound to the next
 * - `carries`  how far listeners hear it by themselves; 0 is for her alone
 * - `when`     the signal it needs to run
 */
export function humming({ sound, look = 'engine', every = 2.4, carries = 0, ...rest }) {
  const call = callOf(sound)
  renamed('humming', rest, { form: 'look' })
  const { w, h, says, hang = false } = singers[look]
  const pause = tuneOf(call) ? lengthOf(call) + 1.2 : every
  return { kind: singing, sound: call, look, pause, carries, says, w, h, hang, ...rest }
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
  paint: (it, b, w, t) => singers[it.look].paint(it, b, w, t),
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
