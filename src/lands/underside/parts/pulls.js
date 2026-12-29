import { cream, ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { links } from './hoist.js'

// A chain beside the shower with a handle for either floor. Pulled, it holds the water back for a few seconds;
// the handles creep home meanwhile, so one sees how long it will be.
const R = Math.round
const [wood, bright, light] = ['#7a3357', '#e0706a', '#ffb29a']
const stroke = 14
const last = 1.6

const chain = {
  always: true,
  layer: -4,
  start(it) {
    it.left = 0
    it.out = 0
  },
  step(it, w, dt) {
    const goal = it.left > 0 ? 0.25 + 0.75 * (it.left / it.seconds) : 0
    it.out += (goal - it.out) * Math.min(1, dt * 12)
    if (it.left <= 0) return
    const before = it.left
    it.left -= dt
    if (Math.ceil(before * 2) !== Math.ceil(it.left * 2))
      w.noise('tick', it.x, w.hero.y, { volume: 0.5 })
    if (it.left <= 0) {
      w.set(it.land, it.sets, false)
      w.call('splash', it.pours, w.hero.y - 17, it, 200)
    } else if (it.left < last && w.ticks % 10 === 0) announce(it, w)
  },
  paint(it, b) {
    for (const x of it.cols) links(b, x, it.y - it.h, it.y, ['#13303c', '#5c344a', '#a85c50'])
  },
}

// Before it comes back it drips, down on the left and up on the right.
function announce(it, w) {
  const lane = ((w.ticks / 10) * 7) % 20
  for (const s of [-1, 1])
    w.puff({
      x: it.pours + s * (3 + lane),
      y: s < 0 ? it.y - it.h + 24 : it.y - 24,
      vy: -s * 60,
      gravity: -s * 420,
      spread: 0,
      count: 1,
      life: 0.8,
      size: 2,
      colors: ['#ffcc87', cream],
    })
}

const handle = {
  touchedBy: { bobbin: true, key: true },
  layer: 1,
  reach: 16,
  prompt: () => 'Pull',
  use(it, w) {
    const own = it.land.things.find((one) => one.name === it.of)
    if (own.left <= 0) w.call('clank', it.x, it.y, it, 200)
    own.left = own.seconds
    own.out = 1.25
    w.set(it.land, own.sets, true)
    w.noise('ratchet', it.x, it.y)
    return 'operate'
  },
  paint(it, b) {
    const own = it.land.things.find((one) => one.name === it.of)
    const way = it.over ? -1 : 1
    const y = R(it.y - it.h / 2 + way * stroke * (own?.out ?? 0))
    const x = R(it.x)
    links(b, x, way > 0 ? it.y - it.h - 24 : y, way > 0 ? y : it.y + 24, [
      '#171a34',
      '#a85c50',
      '#ffcc87',
    ])
    b.d(ink, x - 7, y - 4, 15, 8)
    b.d(wood, x - 6, y - 3, 13, 6)
    b.d(bright, x - 6, y - 3, 13, 3)
    b.d(light, x - 6, y - 3, 11, 1)
    b.d(ink, x - 1, y - 5, 3, 3)
  },
}

/**
 * `cols` are the columns it hangs in and the first solid row below each, `floor` that row under the water, `face` the last one above; `pours` is the
 * column whose middle the water falls in.
 */
export function pulls({ id, land, cols, floor, face, pours, sets, seconds = 6 }) {
  const middle = (col) => land.at[0] + (col + 0.5) * size
  const at = cols.map(([col]) => col)
  const [top, foot] = [land.at[1] + (face + 1) * size, land.at[1] + floor * size]
  return [
    {
      id,
      kind: chain,
      x: middle(pours),
      y: foot,
      w: 16 * (Math.max(...at) - Math.min(...at) + 1),
      h: foot - top,
      cols: at.map(middle),
      pours: middle(pours),
      sets,
      seconds,
    },
    ...cols.flatMap(([col, own], n) => [
      {
        id: id + '-floor-' + n,
        kind: handle,
        of: id,
        x: middle(col),
        y: foot + (own - floor) * size - 28,
        w: 14,
        h: 12,
      },
      {
        id: id + '-ceiling-' + n,
        kind: handle,
        of: id,
        over: true,
        x: middle(col),
        y: top + 40,
        w: 14,
        h: 12,
      },
    ]),
  ]
}
