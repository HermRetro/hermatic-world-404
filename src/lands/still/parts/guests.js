import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { looks } from '../../kit/parts/folk/index.js'
import { leftOf, topOf } from '../../kit/tiles.js'
import { beginning, between } from '../tower/times.js'
import { chairs, laid, seats } from '../look/table.js'

// The long table, and those who sat at it with Otis: Mrs D., the two from the bridge, and the clockmaker. They are only
// there before the beginning. At eight before it their glasses are raised and all of them look at the sixth chair; at
// six the spoons tremble; at five they put the glasses down; and from four on they walk out over the footbridge, one
// after the other, without any hurry, which is why nobody was hurt.
const R = Math.round
const people = [
  { look: looks.lady, leaves: -4 },
  { look: looks.gentleman, leaves: -3.55 },
  { look: looks.widow, leaves: -3.25 },
  { look: looks.clockmaker, leaves: -2.6 },
]
const quick = 118
// Across the bridge to the ledge of the Loft, and there down into the way behind the rock. In columns and rows.
const last = 8.5
const turn = [
  [4, 37],
  [8.4, 37],
  [9.6, 35],
  [40, 35],
]

/** Where one of them is at a time, or null once the rock hides him. */
function placeOf(it, n, t) {
  const { left: x0, top: y0 } = it.land
  const { leaves } = people[n]
  const from = it.x + seats[n].u
  if (t < leaves) return { x: from, y: R(it.y), sits: true }
  const x = from - quick * (t - leaves)
  const col = (x - x0) / 16
  return col < 4.6 ? null : { x, y: y0 + 16 * between(turn, col), sits: false }
}

const kind = {
  layer: -2,
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const now = it.land.kept.t
    chairs(b, x, y)
    if (now < last - 6)
      for (const [n, { look }] of people.entries()) {
        const at = placeOf(it, n, now)
        if (!at) continue
        const step = ((Math.floor(now * 7) % 4) + 4) % 4
        const toast = now < -5
        const p = at.sits
          ? { act: toast ? 'work' : 'idle', job: toast ? 'drinks' : undefined, n: 4, gaze: 0, seat: 14 }
          : { act: 'walk', step, n: 0, gaze: 0 }
        look.show(b.ctx, at.x, at.y, p, at.sits ? seats[n].dir : -1)
      }
    laid(b, x, y, now, w.reduced)
    // Before the beginning everything is warmer, and a little of it comes while she waits on the sixth chair.
    const comes = now < 0 ? Math.min(1, 0.4 - now) : (0.4 * (it.land.state.waits ?? 0)) / 3
    if (comes) emit(b.ctx, x, y - 60, 220, warm, 0.7 * comes)
  },
}

/** Belongs to the floor of the supper, in the square of the sixth place. */
export const guests = () => ({ kind, id: 'table', w: 220, h: 60, free: true })

// ---- the one who fetched the wine

// Up from the cellar with two bottles, from board to board as she would do it, and out by the west door. A place with
// a third number is where he comes down after a leap so many pixels high.
const way = [
  [-8, 14.5, 74],
  [-2.6, 20.5, 74],
  [-1.9, 25, 74],
  [-1.65, 27.2, 72, 10],
  [-1.5, 28.6, 72],
  [-1.25, 31, 69, 14],
  [-1.15, 31, 69],
  [-0.9, 28.6, 66, 14],
  [0.7, 16.4, 66],
]
// Out there stands a pier, and he goes round behind it.
const pier = 18
const gone = way.at(-1)[0]
// He has lifted the bar of the west door, and at the beginning it falls shut behind him.
const lifted = -0.9

function westDoor(it, w, t) {
  const door = (it.door ??= it.land.things.find((one) => one.name === 'west-door'))
  if (w.kept(door)) return
  const stands = t > lifted && t < beginning
  if (stands === !door.shut) return
  if (!stands && Math.abs(w.hero.x - door.x) < 26) return
  door.shut = !stands
  door.closing = !stands
  door.fold = -1
}

/** Where he is at a time: column, row, and how far off the floor. */
function stewardAt(t) {
  const n = way.findIndex(([at]) => at > t)
  if (n < 1) return [...way.at(n).slice(1, 3), 0]
  const [[t0, c0, r0], [t1, c1, r1, leap = 0]] = [way[n - 1], way[n]]
  const u = (t - t0) / (t1 - t0)
  return [c0 + (c1 - c0) * u, r0 + (r1 - r0) * u, leap * 4 * u * (1 - u)]
}

const steward = {
  always: true,
  layer: 1,
  step(it, w) {
    const { t } = it.land.kept
    const { land } = it
    const [col, row, off] = stewardAt(t)
    const before = it.x
    ;[it.x, it.y] = [leftOf(land.col0) + 16 * col, topOf(land.row0) + 16 * row - off]
    it.dir = t < -1.15 ? 1 : -1
    westDoor(it, w, t)
    if (t > -2.6 && t < gone && before && Math.floor(it.x / 40) !== Math.floor(before / 40))
      w.noise('glass', it.x, it.y - 20, { quiet: true })
  },
  start: (it) => (it.dir = 1),
  paint(it, b) {
    const { t } = it.land.kept
    if (t >= gone) return
    const goes = t > -2.6
    const p = goes
      ? { act: 'walk', step: ((Math.floor(t * 9) % 4) + 4) % 4, n: 0, gaze: 0 }
      : { act: 'idle', n: 0, gaze: 1 }
    b.ctx.save()
    b.ctx.beginPath()
    if (t > -0.9) b.ctx.rect(leftOf(it.land.col0 + pier), R(it.y) - 60, 400, 70)
    else b.ctx.rect(R(it.x) - 60, R(it.y) - 60, 120, 70)
    b.ctx.clip()
    looks.station.show(b.ctx, it.x, it.y, p, it.dir)
    for (const u of goes ? [-9, 8] : []) {
      const [x, y] = [R(it.x) + u, R(it.y) - 9]
      b.d('#2a2440', x - 3, y - 9, 6, 10)
      b.d('#2a2440', x - 2, y - 13, 4, 4)
      b.d('#8f4d49', x - 2, y - 8, 4, 8)
      b.d('#ffcc87', x - 2, y - 8, 1, 6)
      b.d('#f6e7bd', x - 1, y - 12, 2, 2)
    }
    b.ctx.restore()
  },
}
export const cellarman = () => ({ kind: steward, id: 'steward', x: 0, y: 0, w: 60, h: 60, free: true })
