import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { gate } from '../../kit/parts/gates/gate.js'
import { pace, source } from './slowring.js'

// The door of the Stop has no handle and no lock, but a large ear of plaster over it. It hears nothing of what is
// done beside it. Only the ring of the bell, when it has come all this way, opens it, for four seconds of T. From
// inside there is a bolt, and whoever draws it has opened it for good.
const R = Math.round
const lasts = 4
const [ink, dark, mid, plaster, light] = ['#2a2440', '#7e6258', '#c9b698', '#f1e6c8', '#fffbe6']

/** For how much longer it hears the bell, in seconds of T, or 0. */
function ageAt(it) {
  const { t, rung } = it.land.kept
  // The visible wave leaves the valley before the echo dies.
  const far = (t - rung) * pace + 8
  const [x, y] = source(it.land)
  return (far - Math.hypot(it.x - x, it.y - 70 - y)) / pace
}

// The plaster remembers a little longer than the door. The fork can
// draw out the dying sound. It cannot invent a stroke of the bell.
function hears(it) {
  const age = ageAt(it)
  if (age < 0) return 0
  if (age < lasts) return lasts - age
  return it.echo === it.land.kept.rung ? Math.max(0, 2 * lasts - age) : 0
}

function fading(it) {
  const age = ageAt(it)
  return age >= lasts && age < 2 * lasts && !hears(it)
}

const ear = still(38, 50, ({ d, disk }) => {
  // The block it was modelled on.
  d(ink, 0, 0, 38, 50)
  d(dark, 1, 1, 36, 48)
  d('#b8926f', 1, 1, 35, 46)
  d('#ffe3a3', 1, 1, 35, 1)
  disk(ink, 20, 18, 15, 16)
  disk(ink, 17, 34, 9, 12)
  disk(mid, 20, 18, 14, 15)
  disk(mid, 17, 34, 8, 11)
  disk(plaster, 19, 17, 13, 14)
  disk(plaster, 16, 34, 7, 10)
  disk(light, 15, 11, 7, 6)
  // The folds.
  disk(dark, 20, 19, 9, 10)
  disk(mid, 21, 20, 8, 9)
  disk(plaster, 18, 22, 6, 6)
  disk(ink, 21, 24, 4, 5)
  disk(dark, 16, 30, 3, 3)
  d(light, 9, 14, 1, 9)
  d(light, 11, 38, 2, 4)
  // A cobweb in one corner: it is a long time since anybody told it something.
  for (let i = 0; i < 7; i++) {
    d('#fff3bb', 30 + i, 2 + i, 1, 1)
    if (i % 3 === 1) d('#e9c98f', 36 - i, 1 + i, i, 1)
  }
})

const kind = {
  always: true,
  layer: 0,
  reach: 20,
  toolPoint: (it) => ({ x: it.x + 13, y: it.y - 42 }),
  acceptsTool: (it, w) => w.hero.x > it.x && !w.kept(it) && fading(it),
  touchedBy: {
    fork(it, w) {
      it.echo = it.land.kept.rung
      w.noise('glass-chime', it.x, it.y - 70)
    },
  },
  // Beside the ear, whose four marks are to be seen.
  sign: { x: 32 },
  start(it, w) {
    it.echo = null
    it.left = hears(it)
    it.knocked = -9
    if (!w.kept(it)) w.set(it.land, it.sets, it.left > 0)
  },
  step(it, w) {
    const left = hears(it)
    if (it.echo != null && (ageAt(it) < lasts || ageAt(it) >= 2 * lasts)) it.echo = null
    if (!w.kept(it) && left > 0 !== it.left > 0) {
      w.set(it.land, it.sets, left > 0)
      if (left > 0) w.noise('bell', it.x, it.y - 70, { note: 2 })
    }
    it.left = left
  },
  prompt(it, w) {
    if (w.kept(it)) return null
    if (w.hero.x < it.x) return 'Open'
    return it.left > 0 ? null : 'Knock'
  },
  use(it, w) {
    if (w.hero.x < it.x) {
      w.noise('latch', it.x, it.y - 20)
      done(w, it)
      return 'operate'
    }
    it.knocked = w.time
    w.call('knock', it.x + 8, it.y - 22, it, 140)
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const open = w.kept(it)
    // It leans a little towards what it hears.
    const lean = it.left > 0 && !w.reduced ? 1 : 0
    ear(b.ctx, x + lean, y - 50)
    if (it.left > 0 || open) emit(b.ctx, x, y - 74, 54, gold, 0.8)
    // Four marks under it go out one after the other while it still has the sound in it.
    for (let n = 0; n < lasts; n++) {
      const lit = open || it.left > n
      b.d(ink, x - 14 + n * 7, y - 49, 6, 5)
      b.d(lit ? '#fff3bb' : dark, x - 13 + n * 7, y - 48, 4, 3)
    }
    if (!open && fading(it)) {
      for (let n = 0; n < 2 * lasts - ageAt(it); n++) {
        const u = x + 9 + n * 3
        b.d('#8cc6d0', u, y - 78 - n, 1, 5 + n * 2)
      }
    }
    // The bolt on the side of the Stop.
    const u = x - 20 - (open ? 6 : 0)
    b.d(ink, u, y - 27, 14, 6)
    b.d('#c57351', u + 1, y - 26, 12, 4)
    b.d('#ffcc87', u + 1, y - 26, 12, 1)
    b.disk(ink, u + 2, y - 24, 4)
    b.disk('#d99a5f', u + 2, y - 24, 3)
  },
}

const leaf = still(18, 52, ({ d }) => {
  d(ink, 0, 0, 18, 52)
  d('#8f4d49', 1, 0, 16, 51)
  for (const u of [2, 7, 12]) {
    d('#c57351', u, 0, 4, 50)
    d('#d99a5f', u, 0, 1, 50)
  }
  for (const v of [8, 36]) {
    d(ink, 1, v, 16, 5)
    d('#a8664f', 1, v + 1, 16, 3)
    d('#ffcc87', 1, v + 1, 16, 1)
  }
})

/** The door itself: a gate that goes up behind the block with the ear. */
function leafDoor(options) {
  const it = gate({ style: 'stone', tall: 3, ...options })
  const { kind: usual } = it
  it.kind = {
    ...usual,
    paint(own, { ctx }) {
      const [x, foot] = [R(own.homeX), R(own.homeY)]
      const top = foot - 48
      ctx.save()
      ctx.beginPath()
      ctx.rect(x - 9, top, 18, 48)
      ctx.clip()
      leaf(ctx, x, R(own.y) + (own.jolt > 0 ? 1 : 0))
      ctx.restore()
    },
  }
  return it
}

/** The door and its ear, both on the square of the door. */
export const earDoor = ({ sets, dx }) => [
  leafDoor({ id: 'ear-door', when: sets, dx }),
  { kind, id: 'plaster-ear', sets, dx, w: 24, h: 48 },
]
