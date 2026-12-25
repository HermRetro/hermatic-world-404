import { tones } from '../../kit/paint/oldpage.js'
import { size } from '../../kit/tiles.js'
import { crosses } from './stage.js'

const [dark, dim, pale, light] = tones
const R = Math.round
const S = Math.sin

// Who plays the girl: a coat too large for her, and two paper cups on a band.
const turn = 20
// When she is where, in seconds of one round, and what she does until the next.
const way = /** @type {[number, number, string][]} */ ([
  [0, crosses.rests, 'sit'],
  [3.4, crosses.rests, 'walk'],
  [5.2, crosses.leaps, 'leap'],
  [6.4, crosses.leaps, 'walk'],
  [8.8, crosses.looksBack, 'back'],
  [11, crosses.looksBack, 'walk'],
  [12.7, crosses.knocks, 'knock'],
  [14.2, crosses.knocks, 'walk'],
  [16.6, crosses.looksAtUs, 'look'],
  [18.6, crosses.looksAtUs, 'walk'],
  [turn, crosses.rests, 'sit'],
])

/** Where she is at a time, as `{ col, act, dir, k }`; `k` runs from 0 to 1 while she does it. */
export function scene(time) {
  const t = time % turn
  const n = way.filter(([from]) => t >= from).length - 1
  const [from, col, act] = way[n]
  const [to, next] = way[n + 1] ?? [turn, crosses.rests]
  const k = (t - from) / (to - from)
  const goal = act === 'walk' ? next : col
  const dir = act === 'walk' ? Math.sign(goal - col) : act === 'back' || act === 'look' ? -1 : 1
  return { col: act === 'walk' ? col + (next - col) * k : col, act, dir, k }
}

function draw({ d, line, disk }, act, k, t) {
  const sits = act === 'sit'
  const y = sits ? 8 : 0
  const step = act === 'walk' ? R(3 * S(t * 9)) : 0
  if (sits) {
    d(dark, -2, -6, 14, 6)
    d(pale, -1, -5, 11, 3)
    d(dark, 9, -8, 5, 8)
  } else
    for (const side of [-1, 1]) {
      const u = side * 3 + side * step
      d(dark, u - 2, -9, 5, 9)
      d(pale, u - 1, -8, 2, 6)
      d(dark, u - 2, -3, 7, 3)
    }
  // The coat, buttoned one hole aside.
  for (let v = 0; v < 15; v++) {
    const far = 5 + R(v * 0.28)
    d(dark, -far - 1, y - 23 + v, far * 2 + 2)
    d(dim, -far, y - 23 + v, far * 2)
    d(pale, -far, y - 23 + v, 2)
  }
  for (const v of [-20, -16, -12]) d(light, 2, y + v)
  // Head, hair, cups.
  disk(dark, 0, y - 30, 8)
  disk(light, 1, y - 29, 6)
  d(dark, -7, y - 37, 14, 5)
  d(dim, -6, y - 36, 12, 3)
  d(dark, -7, y - 33, 4, 9)
  d(dark, 3, y - 31, 1, 2)
  d(dark, 6, y - 31, 1, 2)
  d(dark, -5, y - 33, 6, 8)
  d(light, -4, y - 32, 4, 6)
  d(pale, -4, y - 27, 4, 1)
  const arm = (a, b, c = 0, e = 0) => {
    line(dark, 1, y - 20, a, b, 4)
    line(pale, 1, y - 20, a, b, 2)
    if (c) line(pale, a, b, c, e, 2)
  }
  if (act === 'knock') arm((k * 6) % 2 > 1 ? 11 : 8, y - 24)
  else if (act === 'look') {
    arm(8, y - 27)
    d(dark, 7, y - 33, 6, 9)
    d(light, 8, y - 32, 3, 4)
    d(pale, 8, y - 27, 4, 2)
  } else if (act === 'leap') {
    arm(9, y - 27)
    line(dark, -3, y - 20, -10, y - 26, 3)
  } else arm(4 + step, y - 12)
}

const kind = {
  layer: 1,
  paint(it, b, w, t) {
    // With the whole house in it she only bows.
    const { col, act, dir, k } = scene(w.reduced ? Math.floor(w.time / 2) * 2 : w.time)
    const x = R(it.land.left + (col + 0.5) * size)
    const up = act === 'leap' ? R(30 * S(Math.min(1, k * 1.15) * Math.PI)) : 0
    b.ctx.save()
    b.ctx.translate(x, R(it.y) - Math.max(0, up))
    b.ctx.scale(dir, 1)
    draw(b, act, k, t)
    b.ctx.restore()
  },
}
export const actress = () => ({ kind, era: 'then', w: 16 * size, h: 60, free: true, always: true })

// ---- the house

const heads = [
  { hat: 0, tall: 0 },
  { hat: 1, tall: 2 },
  { hat: 2, tall: 1 },
  { hat: 3, tall: 3 },
]
// Seen from behind and a little from the side, all looking to the right.
function spectator({ d, disk }, x, y, n, up, claps) {
  const { hat, tall } = heads[n % 4]
  const top = y - 26 - tall - up
  d(dark, x - 7, top + 8, 14, y - top - 8)
  d(n % 3 ? dim : pale, x - 6, top + 9, 12, y - top - 9)
  disk(dark, x, top + 3, 6)
  disk(light, x + 1, top + 3, 5)
  d(dark, x - 5, top - 2, 7, 9)
  d(n % 2 ? pale : dim, x - 4, top - 1, 5, 7)
  if (hat === 1) {
    d(dark, x - 8, top - 4, 16, 3)
    d(dark, x - 5, top - 10, 10, 7)
    d(dim, x - 4, top - 9, 8, 5)
  } else if (hat === 2) {
    disk(dark, x - 3, top - 4, 4)
    disk(pale, x - 3, top - 4, 3)
  }
  if (!up) return
  // On their feet, and clapping.
  const wide = claps ? 2 : 5
  d(dark, x + 6, top + 8 - wide, 4, 5)
  d(light, x + 7, top + 9 - wide, 2, 3)
  d(dark, x + 6 + wide, top + 10, 4, 5)
  d(light, x + 7 + wide, top + 11, 2, 3)
}

const five = [1, 4, 5, 9, 12]
const house = {
  layer: 1,
  paint(it, b, w, t) {
    const all = it.land.things.find((one) => one.sets === 'stage')
    const full = w.on(it.land, 'stage')
    const cheers = full && w.time - all.over < 14
    for (let row = full ? 2 : 1; row > 0; row--)
      for (let n = 0; n < it.seats; n++) {
        if (!full && !five.includes(n)) continue
        const x = R(it.x - it.w / 2 + (n + 0.5) * (it.w / it.seats)) + (row === 2 ? 8 : 0)
        const beat = w.reduced ? n % 2 : (t * 2.6 + n * 0.37) % 1 > 0.5
        spectator(b, x, R(it.y) - (row - 1) * 7, n + row * 3, cheers ? 9 : 0, beat)
      }
  },
}
/** Whoever watches on the old page: five at a rehearsal, and everybody once the comedy has been played. */
export const audience = ({ seats, ...more }) => ({ kind: house, era: 'then', seats, h: 48, free: true, always: true, ...more }) // prettier-ignore
