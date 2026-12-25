import { cream, ink } from '../../../art/brush.js'
import { cat as tom } from '../../kit/parts/creatures/index.js'
import { write } from '../../kit/text/write.js'
import { labels } from '../texts.js'
import { between } from '../tower/times.js'
import { cols, rows } from '../tower/way.js'
import { wayAt } from './way.js'

// The black cat with the white bib lives backwards. While she winds the tower up, the cat goes about her evening: from
// the fire of the Porch into the belfry, up with it, over the gap to the Loft, and to the wall she has business with.
// When the tower falls she does all of it again, tail first.
const R = Math.round
// In the belfry, in its own columns; its floor is row 11 of its map.
const floor = 11
const aboard = [
  [9.45, 0.6],
  // Below the ringers' beam, where nothing else asks for a hand.
  [9.8, 7.3],
  [32.6, 7.3],
  [32.75, 8.2],
  [33.1, 14.2],
  [34.9, 22.6],
]
const ground = [
  [5, 6.5, 24],
  [8.7, 16, 24],
  [9.45, 26.6, 24, 26],
]
// Once she knows of the cup, and the Watch Room is no secret any more, there is something better than a wall.
const drinking = [
  [6.4, 34.1, 35],
  [7.6, 43.6, 35],
  [8.1, 43.6, 32, 12],
  [8.6, 43.6, 29, 12],
  [9.1, 43.6, 24, 14],
  [10.15, 40.4, 24],
]
const porch = [
  [34.9, 116.6, 64],
  [35.4, 119.4, 66, 9],
  [35.9, 123.7, 66],
]

/** Where she is: `{ col, row, up, goes }`, in the land. */
export function catAt(t, thirsty) {
  const first = thirsty ? drinking : ground
  if (t <= first.at(-1)[0]) return wayAt(first, t)
  if (t >= aboard.at(-1)[0]) return wayAt(porch, t)
  const col = between(aboard, t)
  const next = aboard.findIndex(([at]) => at > t)
  const [[t0, c0], [t1, c1]] = [aboard[next - 1], aboard[next]]
  // Over the hole in the floor.
  const up = next === 4 ? 60 * ((t - t0) / (t1 - t0)) * (1 - (t - t0) / (t1 - t0)) : 0
  return { col: between(cols, t) + col, row: between(rows, t) + floor, up, goes: Math.sign(c1 - c0) }
}

const painter = tom().kind
// What the kit's cat has to know of itself to be painted.
const looks = { away: false, collar: '#c57351', gap: 0, clock: 0, homeX: 0, moodAt: 0 }

const kind = {
  always: true,
  layer: 2,
  reach: 14,
  hum: () => 'cat',
  start(it, w) {
    it.pose = Object.assign(Object.create(it), looks)
    it.real = -9
    it.dir = 1
    it.thirsty = drinks(it, w)
    settle(it)
  },
  step(it, w) {
    // She takes the other way from her next round on.
    if (it.land.kept.t > 12) it.thirsty = drinks(it, w)
    settle(it)
  },
  prompt: () => 'Stroke',
  use(it, w) {
    it.real = w.time
    w.noise('cat', it.x, it.y)
    return 'operate'
  },
  paint(it, b, w, t) {
    const { pose } = it
    const { goes } = it.land.state
    const walks = it.goes && it.up < 1
    Object.assign(pose, { x: R(it.x), y: R(it.y), dir: it.dir })
    const stroked = w.time - it.real < 3.5
    pose.mood = it.lies ? 'doze' : stroked ? 'lap' : 'sit'
    pose.pace = it.goes ? 80 : 0
    // Her feet go by T, so they stand in the middle of a step while it does.
    pose.clock = walks ? it.land.kept.t * 1.4 + 40 : 0
    painter.paint(pose, b, w, goes || it.lies ? t : it.goes ? it.land.kept.t : t)
    if (stroked) tag(b, R(it.x), R(it.y))
  },
}

// What is on her collar, for whoever has a hand there.
function tag({ d, ...b }, x, y) {
  d(ink, x + 13, y - 13, 14, 11)
  d('#ffcc87', x + 14, y - 12, 12, 9)
  d(cream, x + 14, y - 12, 12, 1)
  write({ d, ...b }, labels.catTag, x + 20, y - 10, { font: 'small', align: 'center', color: ink })
}

const drinks = (it, w) => w.on(it.land, 'cup') && w.found.has('page:still-cushion')

function settle(it) {
  const { t } = it.land.kept
  const { col, row, up, goes } = catAt(t, it.thirsty)
  it.x = it.land.left + 16 * col
  it.y = it.land.top + 16 * row - up
  it.up = up
  it.goes = goes
  it.lies = t > porch.at(-1)[0] + 1
  // As T goes back she looks where she goes. Before the wall she looks at the wall, and beside the cup at the cup.
  it.dir = goes ? -goes : it.lies ? -1 : t < 8 ? -1 : 1
}

export const cat = () => ({ kind, id: 'cat', x: 0, y: 0, free: true, w: 20, h: 18 })
