import { cream, ink } from '../../../art/brush.js'
import { stand, walkTo } from '../../kit/steer.js'
import { drawing } from './drawn.js'

// The first thing she gives ink to. It walks off with the pot on its head, and stays where it is as soon as it is
// nothing but lines again.
const home = [10, 53]
const px = (points) => points.map(([x, y]) => [home[0] + (x + 8) / 16, home[1] + 1 + y / 16])
const foot = (x) =>
  px([
    [x, -5],
    [x + 2, -5],
    [x + 2, -1],
    [x + 6, -1],
    [x + 6, 0],
    [x, 0],
  ])
const orange = '#ed965b'

export const plumage = {
  ring: home,
  parts: [
    { area: foot(-4), tone: orange, rim: null },
    { area: foot(3), tone: orange, rim: null },
    {
      area: px([
        [13, -23],
        [22, -20],
        [20, -17],
        [12, -17],
      ]),
      tone: orange,
      shade: '#c57351',
    },
    {
      area: px([
        [-17, -14],
        [-11, -16],
        [-3, -17],
        [3, -16],
        [5, -19],
        [5, -25],
        [8, -28],
        [13, -28],
        [16, -25],
        [16, -19],
        [13, -16],
        [14, -10],
        [10, -5],
        [-5, -4],
        [-12, -8],
      ]),
      tone: '#e9c48a',
      shade: '#c57351',
      rim: cream,
    },
  ],
  strokes: [
    px([
      [-10, -12],
      [-3, -8],
      [5, -10],
      [4, -13],
    ]),
  ],
}
const lines = drawing({
  ...plumage,
  detail({ d }) {
    d(ink, 11, -24, 2, 3)
    d(cream, 11, -24)
  },
})
/** Where the pot goes, in pixels from its foot. */
export const crown = [10, -29]

const pace = 26
const kind = {
  always: true,
  layer: 1,
  acceptsTool: (it) => it.real,
  touchedBy: {
    flag(it, w, h) {
      it.dir = it.way = Math.sign(h.x - it.x) || -it.dir
      it.wait = 0
      w.noise('duck', it.x, it.y)
    },
  },
  start(it) {
    it.x = it.homeX
    it.y = it.homeY
    it.vx = it.vy = 0
    it.dir = 1
    it.walks = it.wait = 0
    it.real = false
  },
  step(it, w, dt) {
    const real = !!it.land.things.find((one) => one.name === it.lines)?.real
    if (real !== it.real) {
      it.real = real
      it.walks = 0
      // It has a look at whoever that was before it goes anywhere.
      it.wait = 1.4
      it.way = w.hero.x < it.x ? 1 : -1
      it.dir = real ? -it.way : 1
      if (real) w.noise('duck', it.x, it.y)
    }
    if (!stand(w, it, dt) || !real) return
    it.wait -= dt
    if (it.wait > 0) return
    it.walks += dt
    if (!walkTo(w, it, it.homeX + it.way * it.range, pace, dt) && !it.stopped) return
    it.way *= -1
    it.wait = 1.8
    it.walks = 0
    w.call('duck', it.x, it.y - 16, it, 200)
  },
  paint(it, b, w) {
    if (!it.real) return
    const step = it.wait > 0 || w.reduced ? 0 : Math.round(Math.abs(Math.sin(it.walks * 9)) * 2)
    show(b, it.x, it.y - step, it.dir)
  },
}

/** The coloured duck, looking to `dir`. */
export function show({ ctx }, x, y, dir = 1) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  lines.paint(ctx, 0, 0)
  ctx.restore()
}

/** `lines` the outline it comes from, `range` pixels to either side. */
export const duck = (options) => ({ kind, w: 30, h: 28, range: 48, ...options })
