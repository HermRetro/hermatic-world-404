import { ink } from '../../../art/brush.js'
import { alive } from '../../kit/screen/alive.js'
import { done } from '../../kit/parts/finds/done.js'
import { hand } from '../../kit/parts/loads/holders.js'
import { stands } from '../channels.js'

// A goose on something warm. When nobody moves she gets up, looks at it, turns once and sits down again. Whoever
// takes a step has seen the last of it for a while. She does not mind hands, only feet.
const R = Math.round
const [waits, up, sits] = [0.9, 2.5, 3.5]
const [deep, high] = [7, 6]
const near = 420

const straw = ['#6e5a4a', '#b58a5c', '#ecc98a']
function nest({ d }, x, y) {
  d(ink, x - 21, y - 9, 42, 10)
  d(straw[0], x - 20, y - 8, 40, 8)
  for (let u = -19; u < 19; u += 4) {
    d(straw[1], x + u, y - 8 + ((u * 7) & 3), 5, 1)
    d(straw[2], x + u + 1, y - 7 + ((u * 5) & 3), 4, 1)
  }
  d(ink, x - 24, y - 11, 6, 6)
  d(ink, x + 18, y - 11, 6, 6)
  d(straw[1], x - 23, y - 10, 5, 4)
  d(straw[1], x + 18, y - 10, 5, 4)
  d(straw[2], x - 24, y - 11, 4, 1)
  d(straw[2], x + 20, y - 11, 4, 1)
}

const white = ['#fbf6e8', '#c9c3da', '#8f86a8']
/** The goose looking right, 0, 0 being the middle of her feet. `neck` 0 is on her back, 1 up, 2 down to the nest. */
function goose({ d, disk, line }, { risen = 0, neck = 0 }) {
  const y = -8 - risen
  if (risen)
    for (const u of [-4, 4]) {
      d(ink, u - 1, y, 4, risen + 8)
      d('#ed965b', u, y, 2, risen + 7)
      d('#ed965b', u, -2, 5, 2)
    }
  disk(ink, -1, y - 5, 16, 9)
  d(ink, -21, y - 12, 10, 6)
  disk(white[1], -1, y - 5, 15, 8)
  disk(white[0], 0, y - 7, 13, 6)
  d(white[1], -20, y - 11, 8, 4)
  d(white[0], -19, y - 11, 7, 2)
  // The wing.
  for (const [u, v, wide] of [
    [-13, 5, 15],
    [-15, 3, 13],
    [-13, 1, 10],
  ])
    d(white[2], u, y - 6 + v, wide, 1)
  const [headX, headY] = [
    [6, y - 17],
    [15, y - 33],
    [21, -9],
  ][neck]
  const from = [10, y - 9]
  const bend = neck === 2 ? [23, y - 14] : [neck ? 15 : 13, y - 16]
  for (const [tone, thick] of [
    [ink, 7],
    [white[0], 5],
  ]) {
    line(tone, ...from, ...bend, thick)
    line(tone, ...bend, headX, headY + 2, thick)
    d(
      tone,
      headX - (tone === ink ? 4 : 3),
      headY - (tone === ink ? 4 : 3),
      tone === ink ? 10 : 8,
      tone === ink ? 8 : 6,
    )
  }
  const beak = neck === 2 ? [headX + 1, headY + 3, 4, 5] : [headX + 5, headY - 1, 6, 4]
  d(ink, beak[0] - 1, beak[1] - 1, beak[2] + 2, beak[3] + 2)
  d('#ed965b', ...beak)
  d(ink, headX + 1, headY - 2, 2, 2)
}
const poses = [
  { neck: 0 },
  { neck: 1 },
  { neck: 1, risen: 8 },
  { neck: 2, risen: 15 },
  { neck: 1, risen: 15 },
]
const [boxWide, boxTall] = [84, 64]
const shape = (tones, pose) =>
  alive(
    boxWide,
    boxTall,
    (b) => {
      b.ctx.translate(boxWide / 2, boxTall)
      goose(b, pose)
      b.ctx.translate(-boxWide / 2, -boxTall)
    },
    tones,
  )
const snowy = poses.map((pose) => shape({ grain: 2 }, pose))

/** What lies in the nest: something round, warm or not. */
const inside = (it, w) =>
  w.awake.find(
    (one) =>
      one.what &&
      one !== w.carried &&
      w.here(one, false) &&
      Math.abs(one.x - it.x) < 10 &&
      Math.abs(one.y - (it.y - deep)) < 9,
  )

const open = (it) => it.pose === 'looks'

const kind = {
  layer: 3,
  reach: 16,
  sign: { x: 0, y: -14 },
  start(it) {
    it.pose = 'sits'
    it.t = it.calm = it.cross = it.rise = it.shine = 0
    it.dir = -1
  },
  touchedBy: {
    // The reflection looks just like another egg. As long as the light
    // lasts, she keeps the nest open. A sudden noise still scares her.
    lens(it, w) {
      it.shine = 8
      w.noise('lens-click', it.x, it.y - 24)
    },
  },
  step(it, w, dt) {
    const h = w.hero
    it.shine = Math.max(0, it.shine - dt)
    const watched = Math.abs(h.x - it.x) < near && Math.abs(h.y - it.y) < 260
    const calm =
      (it.shine || stands(it.land, w)) &&
      !w.rings.some((ring) => w.time - ring.at < 0.2 && ring.by !== it)
    it.cross = Math.max(0, it.cross - dt)
    it.calm = calm && watched ? it.calm + dt : 0
    if (!calm && open(it)) down(it, w)
    if (it.pose === 'sits' && it.calm > waits && !it.cross) {
      it.t += dt
      // She has to have sat for a while before she wonders again.
      if (it.shine || it.t > it.pause) {
        it.pose = 'looks'
        it.t = 0
      }
    } else if (open(it) && !it.shine && (it.t += dt) > up) down(it, w, false)
    it.rise = Math.max(0, Math.min(1, it.rise + (open(it) ? dt * 5 : -dt * 7)))
    if (!open(it) && Math.abs(h.x - it.x) > 14 && it.pose === 'sits') it.dir = h.x > it.x ? 1 : -1
    const has = inside(it, w)
    it.has = has ?? null
    // Something round that rises every morning. She takes her time over it, see animals.js.
    const { kept } = it.land
    if (has?.what === 'sun' && !kept.brood) {
      kept.brood = w.visits(it.land.id) || 1
      w.save()
    }
    // The nest is warm by what lies in it, and lets a little of it out at the seams.
    it.clears = has ? (open(it) ? 46 : 27) : w.kept(it) ? 0 : 27
    if (!has && !w.kept(it) && w.carried?.name === it.holds) done(w, it)
  },
  hear(it, w, { name, by }) {
    if (by !== it && ['thud', 'crack', 'pop', 'bell'].includes(name)) {
      if (open(it)) down(it, w)
      it.cross = 2
    }
  },
  prompt: (it) => (it.has ? 'Take' : null),
  wants: (it, w, load) => (it.has || !round.has(load.what) ? null : open(it) ? 'Place' : null),
  use(it, w, h) {
    if (!open(it)) {
      // One look is enough to know that this is not for her.
      it.cross = 1.6
      it.t = 0
      w.call('honk', it.x, it.y - 20, it, 200, { sound: 'goose' })
      return 'locked'
    }
    if (!w.carried) return w.gear.tools.carry.lift(it.has)
    const one = w.carried
    w.carried = null
    h.carry = false
    hand(w, one, it.x, it.y - deep)
    return 'drop'
  },
  paint(it, b, w) {
    if (it.shine) {
      const x = R(it.x) + it.dir * 20
      b.disk('#8fd8f0', x, it.y - 14, 5)
      b.disk('#fff8e0', x - 1, it.y - 15, 3)
    }
    const [x, y] = [R(it.x), R(it.y)]
    nest(b, x, y)
  },
  over(it, b, w) {
    const [x, y] = [R(it.x), R(it.y) - high]
    const honks = it.cross > 1.1
    // Up, a look down, once round, a look down, and back.
    const n =
      it.rise < 0.5
        ? it.rise > 0.1 || honks || !it.has
          ? 1
          : 0
        : it.t < 0.5
          ? 2
          : it.t < 1.2 || it.t > 1.7
            ? 3
            : 4
    const dir = open(it) && it.t > 1.45 ? -it.dir : it.dir
    if (it.clears) coloured(b, x, y, dir, n)
    else snowy[n](b.ctx, x, y, dir)
    if (!it.has || it.rise > 0.4) return
    for (const u of [-13, -4, 8]) b.d('#ffcc87', x + u, y + 2, 4, 1)
  },
}
function down(it, w, startled = true) {
  it.pose = 'sits'
  it.t = 0
  it.pause = startled ? 1.2 : sits - waits
  if (startled) w.noise('goose', it.x, it.y, { soft: true })
}

function coloured(b, x, y, dir, n) {
  b.ctx.save()
  b.ctx.translate(x, y)
  b.ctx.scale(dir, 1)
  goose(b, poses[n])
  b.ctx.restore()
}
/** What a goose takes for an egg. */
const round = new Set(['valve', 'sun', 'ball', 'tin'])

/** A nest with a goose on it. `holds` is the name of the load that lies in it from the beginning. */
export const nestling = (options) => ({
  kind,
  w: 44,
  h: 20,
  pause: 0.2,
  clears: 27,
  has: null,
  ...options,
})
/** Whether a load is still under her and cannot simply be lifted. */
export const brooded = (it, w) =>
  w.carried !== it &&
  it.land.things.some(
    (one) => one.kind === kind && Math.abs(one.x - it.x) < 10 && Math.abs(one.y - deep - it.y) < 9,
  )
