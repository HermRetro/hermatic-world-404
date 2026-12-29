import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { aloft } from '../../kit/parts/finds/moment.js'
import { drawingOf } from '../../kit/parts/finds/treasures.js'
import { wayOf } from './train.js'

// The drummer in the toy shop, a man of tin as tall as she is. A train under the counter winds the key in his back
// faster than he runs down, so he goes round and round on his plate. When nobody winds him he gets slower, looks
// about him, and sits down.
const R = Math.round
const ink = '#17101c'
const [red, shade, blue, skin, gold, cream] = ['#9f514b', '#6d3945', '#35507c', '#f3d3a8', '#ffcc87', '#fff3bb'] // prettier-ignore

const flip = (paint) => (b, w) => {
  b.ctx.translate(w, 0)
  b.ctx.scale(-1, 1)
  paint(b)
}
const both = (w, h, paint) => [still(w, h, (b) => paint(b)), still(w, h, flip(paint))]

function head({ d, disk }, y, eyes = 0) {
  disk(ink, 16, y + 13, 7, 6)
  disk(skin, 16, y + 13, 6, 5)
  d('#d9a273', 11, y + 15, 4, 3)
  d('#c57351', 18, y + 15, 3, 2)
  if (eyes) d(ink, 18, y + 13, 3, 1)
  else d(ink, 19, y + 11, 1, 3)
  d(ink, 9, y, 14, 9)
  d(blue, 10, y + 1, 12, 7)
  d('#5a78a8', 10, y + 1, 4, 6)
  d(gold, 9, y + 7, 16, 2)
  d(cream, 15, y + 2, 3, 3)
  d(red, 14, y - 4, 4, 4)
}
const trunk = ({ d }, y) => {
  d(ink, 10, y, 13, 14)
  d(red, 11, y + 1, 11, 12)
  d(shade, 11, y + 1, 3, 12)
  for (const v of [2, 5, 8]) d(gold, 18, y + v, 3, 1)
  d(gold, 11, y + 11, 11, 1)
  // A seam, where the two halves of him meet.
  d(shade, 16, y + 1, 1, 12)
}
const drum = ({ d }, x, y) => {
  d(ink, x, y, 13, 11)
  d(gold, x + 1, y + 1, 11, 9)
  d(red, x + 1, y + 3, 11, 5)
  for (let n = 0; n < 4; n++) d(cream, x + 2 + n * 3, y + 3 + (n % 2) * 2, 1, 3)
  d(cream, x + 1, y + 1, 11, 1)
}
const stands = [0, 1, 2].map((leg) =>
  both(40, 48, (b) => {
    const { d, line } = b
    const [p, q] = [
      [0, 0],
      [-3, 3],
      [3, -3],
    ][leg]
    const limb = (x, tone) => {
      d(ink, x - 1, 34, 6, 13)
      d(tone, x, 34, 4, 11)
      d(ink, x - 1, 45, 8, 3)
    }
    limb(12 + p, '#263a5c')
    limb(17 + q, blue)
    trunk(b, 21)
    head(b, 4)
    drum(b, 22, 27)
    // Sleeves, and one stick up while the other is down.
    d(ink, 13, 23, 6, 8)
    d(shade, 14, 24, 4, 6)
    const up = leg === 1 ? 0 : 5
    line(ink, 18, 28, 24, 25 + up - 3, 3)
    line(cream, 21, 26, 30, 18 + up, 1)
    line(cream, 21, 27, 33, 26 - up, 1)
  }),
) // prettier-ignore
const sits = [0, 1].map((eyes) =>
  both(40, 46, (b) => {
    const { d } = b
    trunk(b, 19)
    head(b, 4, eyes)
    d(ink, 14, 31, 16, 6)
    d(blue, 15, 32, 13, 4)
    d(ink, 26, 32, 6, 14)
    d(blue, 27, 33, 4, 10)
    d(ink, 26, 43, 9, 3)
    d(ink, 15, 23, 6, 9)
    d(shade, 16, 24, 4, 7)
  }),
)
const lone = still(20, 14, (b) => {
  drum(b, 3, 3)
  b.d(cream, 1, 2, 16, 1)
  b.d(cream, 4, 0, 13, 1)
})
const plate = still(104, 12, ({ d, disk }) => {
  disk(ink, 52, 6, 51, 6)
  disk('#85494a', 52, 6, 50, 5)
  disk('#d98a52', 52, 5, 50, 4)
  disk('#a8624a', 52, 5, 44, 3)
  // Worn bright where he runs.
  disk('#ffcc87', 52, 5, 38, 2)
  disk('#a8624a', 52, 5, 33, 1)
})

const slows = 2.6
const plays = 10
const bows = 1.6

function key(b, x, y, turn) {
  const wide = Math.max(1, Math.abs(R(6 * Math.cos(turn))))
  b.d(ink, x - 1, y - 1, 6, 3)
  b.d(gold, x, y, 5, 1)
  b.d(ink, x - 5, y - wide - 1, 5, 2 * wide + 3)
  b.d(gold, x - 4, y - wide, 3, 2 * wide + 1)
  if (wide > 2) b.d(ink, x - 3, y - wide + 1, 1, wide - 1)
  b.d(cream, x - 4, y - wide, 1, wide)
}

const kind = {
  layer: 1,
  reach: 12,
  sign: { x: 0, y: -14 },
  winds: true,
  touchedBy: {key:true},
  acceptsTool: (it,w) => it.sat && w.on(it.land,'item:key'),
  start(it, w) {
    it.sat = w.kept(it) ? 1 : 0
    it.round = 0.6
    it.pace = 1
    it.slow = 0
    it.wound = -99
    it.slipped = -9
    it.taken = null
    it.turn = 0
    place(it)
  },
  step(it, w, dt) {
    it.wheels ??= it.land.things.find((one) => one.name === it.by)
    if (it.sat) {
      it.sat = Math.min(1, it.sat + dt * 2)
      const age = w.time - it.wound
      if (age < plays && w.ticks % 60 === 0) beat(it, w, w.ticks / 60)
      if (age < plays) it.turn -= dt * 5
      if (age >= plays && age - dt < plays) w.noise('settle', it.at.x, it.y)
      return
    }
    const winds = !!wayOf(it.wheels, 'winds')
    // Nobody winds him: he drums slower and slower, and at last he looks about.
    it.slow = winds ? Math.max(0, it.slow - dt * 2) : it.slow + dt
    const goal = winds ? 1 : Math.max(0.45, 1 - it.slow / slows)
    it.pace += Math.max(-dt * 1.2, Math.min(dt * 1.2, goal - it.pace))
    it.turn += dt * 9 * (winds ? 1 : 0)
    // He goes on to the place where he sits, however slowly.
    const spot = Math.PI
    const there =
      it.slow > slows && Math.abs(((it.round - spot + Math.PI) % (2 * Math.PI)) - Math.PI) < 0.06
    if (!there) {
      it.round = (it.round + dt * 1.9 * it.pace) % (2 * Math.PI)
      it.looks = 0
      it.step = (it.step ?? 0) + dt * 4 * it.pace
      if (Math.floor(it.step) !== Math.floor(it.step - dt * 4 * it.pace))
        beat(it, w, Math.floor(it.step))
    } else if ((it.looks = (it.looks ?? 0) + dt) > 1.8) {
      it.sat = 0.01
      w.noise('settle', it.at.x, it.y)
      w.noise('spoon', it.at.x, it.y - 20, { pitch: 0.8 })
      w.set(it.land, 'drummer', true, true)
      done(w, it, { x: it.at.x, y: it.y - 24 })
    }
    place(it)
  },
  prompt(it, w) {
    // While the soldiers march she wants her hands for the tune, and he only has eyes for them.
    if (w.on(it.land, 'watch')) return null
    if (!it.sat) return it.word
    if (!w.on(it.land, 'item:key')) return it.word
    return w.time - it.wound > plays + bows ? 'Wind' : null
  },
  use(it, w) {
    if (!it.sat) {
      // It is out of her fingers before she has it.
      it.slipped = w.time
      w.noise('ratchet', it.at.x, it.y - 28, { pitch: 1.5 })
      w.puff({ x: it.at.x, y: it.y - 28, spread: 40, count: 5, life: 0.3, colors: [cream, gold] })
      return 'locked'
    }
    if (!w.on(it.land, 'item:key')) {
      w.set(it.land, 'item:key', true)
      it.taken = w.time
      w.noise('chain', it.at.x, it.y - 20)
      return 'found'
    }
    it.wound = w.time
    w.noise('key-ratchet', it.at.x, it.y - 20)
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.at.x), R(it.y)]
    plate(b.ctx, it.x, y + 3)
    const has = !w.on(it.land, 'item:key')
    const side = it.at.dir < 0 ? 1 : 0
    const back = x - it.at.dir * 7
    if (it.sat) {
      const age = w.time - it.wound
      lone(b.ctx, it.x + 6, y)
      if (age < plays + bows) {
        const now = w.reduced ? 0 : Math.floor(age * 4) % 2
        const down = age > plays ? R(3 * Math.sin((Math.PI * (age - plays)) / bows)) : 0
        winding(b, back, y - 24, it.turn, it.at.dir)
        stands[age > plays ? 0 : 1 + now][side](b.ctx, x + down * it.at.dir, y - 2 + down)
        return
      }
      if (has)
        winding(b, back + it.at.dir * 2, y - 17, w.reduced ? 0 : 0.4 * Math.sin(w.time), it.at.dir)
      // He nods off now and then.
      sits[w.reduced || w.time % 7 < 5.6 ? 0 : 1][side](b.ctx, x, y + 2)
      return
    }
    const slip = w.time - it.slipped < 0.4 ? -2 : 0
    winding(b, back, y - 24 + slip, it.turn, it.at.dir)
    if (it.looks) return stands[0][Math.floor(it.looks * 2.2) % 2](b.ctx, x, y - 2)
    stands[1 + (Math.floor(it.step ?? 0) % 2)][side](b.ctx, x, y - 2 + R(it.at.deep) + slip)
  },
  near(it, b, w) {
    if (it.taken !== null) aloft(it, b, w, drawingOf('key').draw, drawingOf('key').h)
  },
}

const winding = (b, x, y, turn, dir) => {
  b.ctx.save()
  b.ctx.translate(x, y)
  if (dir < 0) b.ctx.scale(-1, 1)
  key(b, -4, 0, turn)
  b.ctx.restore()
}

function beat(it, w, n) {
  w.noise(n % 4 ? 'tap' : 'knock', it.at.x, it.y - 18, {
    volume: n % 4 ? 0.35 : 0.5,
    pitch: 1.2,
    range: 260,
  })
}

/** Where he is on his round, seen a little from above. */
function place(it) {
  const { round } = it
  it.at = {
    x: it.x + 38 * Math.cos(round),
    deep: 2 * Math.sin(round),
    dir: it.sat || round === Math.PI ? -1 : Math.sin(round) > 0 ? -1 : 1,
  }
  if (it.sat) it.at.x = it.x - 38
}

/** `by` is the train with the wheel `winds`, `word` what E says beside him. */
export const drummer = (more) => ({ kind, w: 88, h: 46, ...more })

const face = still(128, 52, ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d('#5c344a', 2, 6, w - 4, h - 6)
  d('#a8624a', 1, 1, w - 2, 5)
  d(gold, 1, 1, w - 2, 1)
  // Glass all along, and the works behind it.
  d(ink, 8, 9, w - 16, h - 14)
  d('#1f3b45', 9, 10, w - 18, h - 16)
  for (const [x, y, long] of [[14, 14, 18], [18, 18, 9], [84, 13, 22], [90, 17, 11]])
    for (let n = 0; n < long; n++) d('#2f6d63', x + n, y + n * 0.8, 2, 1)
  d('#85494a', 2, h - 5, w - 4, 4)
  for (const x of [3, w - 7]) {
    d('#a8624a', x, 7, 4, h - 13)
    d('#d98a52', x, 7, 1, h - 13)
  }
}) // prettier-ignore
/** The counter whose works wind him. */
export const counter = (more) => ({
  kind: { layer: -3, paint: (it, b) => face(b.ctx, it.x, it.y) },
  w: 128,
  h: 52,
  ...more,
})
