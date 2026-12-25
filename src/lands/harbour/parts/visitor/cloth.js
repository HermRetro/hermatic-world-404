import { ink } from '../../../../art/brush.js'
import { toward } from '../../../kit/parts/machinery.js'

// SHE NOT WHERE. Nobody can see her now, and that is a grey cloth with two feet under it. It stays on as long as she
// crawls or sits, and slides off whoever runs or jumps.
const R = Math.round
const [wide, tall] = [13, 25]
const brisk = 100
const again = 1.2

const shroudOf = (land) => land.things.find((it) => it.kind === clothKind)
/** Whether nobody can see her. */
export const hidden = (land) => !!shroudOf(land)?.on

/** The puffins throw it over her, and as long as the sentence flies they do so again whenever she is back with them. */
export function cover(at, w) {
  const it = shroudOf(at.land)
  if (!it) return false
  Object.assign(it, { at, on: true, falls: 0, wait: 0, loose: 0 })
  const { x, y } = w.hero
  Object.assign(it, { x, y })
  w.noise('flap', x, y, { pitch: 1 })
  return true
}

function slip(it, w) {
  it.on = false
  it.falls = 0.0001
  it.way = Math.sign(w.hero.vx) || 1
  it.wait = again
  w.noise('flap', it.x, it.y, { pitch: 3 })
}

const clothKind = {
  always: true,
  layer: 6,
  start: (it) => Object.assign(it, { at: null, on: false, falls: 0, wait: 0, loose: 0, travel: 0 }),
  step(it, w, dt) {
    const h = w.hero
    if (it.falls) {
      it.falls = it.falls > 1.4 ? 0 : it.falls + dt
      if (it.falls < 0.5) it.y = toward(it.y, it.foot, dt * 90)
    }
    if (it.on) {
      it.travel = it.travel + Math.abs(h.x - it.x)
      Object.assign(it, { x: h.x, y: h.y, foot: h.y })
      const rash =
        (!h.ground && Math.abs(h.vy) > 60) || (Math.abs(h.vx) > brisk && !h.low) || h.hold || h.ride
      it.loose = rash ? it.loose + dt : 0
      if (it.loose > 0.12) slip(it, w)
      return
    }
    if (!it.at?.hides) return
    it.wait -= dt
    if (it.wait > 0 || !h.ground || Math.abs(h.vx) > 5) return
    if (Math.abs(h.x - it.at.x) < 90 && Math.abs(h.y - it.at.homeY) < 40) cover(it.at, w)
  },
  near(it, b, w) {
    if (it.on) draped(b, it, w)
    else if (it.falls) heap(b, it)
  },
}

function draped(b, it, w) {
  const h = w.hero
  const [x, foot] = [R(it.x), R(it.y)]
  const low = h.low ? 1 : 0
  const high = R(tall + 12 - 14 * low)
  const half = wide + 5 * low
  const sway = w.reduced ? 0 : Math.sin(it.travel * 0.3) * 1.5
  for (let v = 0; v < high; v++) {
    const part = v / high
    const own = R(half * Math.min(1, 0.4 + part * 1.6) + (v > high - 5 ? 2 : 0))
    const u = x + R(sway * part)
    const y = foot - high - 1 + v
    b.d(ink, u - own - 1, y, 2 * own + 3, 1)
    b.d('#767e9c', u - own, y, 2 * own + 1, 1)
    b.d('#8d93ab', u - own, y, R(own * 1.1), 1)
    b.d('#cfc6b4', u - own, y, 2, 1)
    if (v > 6) for (const k of [-0.4, 0.25, 0.65]) b.d('#5a6284', u + R(own * k), y, 1, 1)
  }
  // Two feet, nothing more.
  const swing = w.reduced ? 0 : R(Math.sin(it.travel * 0.35) * 3)
  for (const s of [-1, 1]) {
    b.d(ink, x + s * 6 + s * swing - 4, foot - 4, 8, 4)
    b.d('#ead9b4', x + s * 6 + s * swing - 3, foot - 3, 6, 1)
  }
}

function heap(b, it) {
  const part = Math.min(1, it.falls / 0.5)
  const x = R(it.x - it.way * 14 * part)
  const foot = R(it.foot)
  const high = R(26 - 19 * part)
  if (it.falls > 1 && Math.floor(it.falls * 20) % 2) return
  for (let v = 0; v < high; v++) {
    const own = R((14 + 6 * part) * Math.sqrt((v + 1) / high))
    b.d(ink, x - own - 1, foot - high + v, 2 * own + 3, 1)
    b.d(
      v < 2 ? '#cfc6b4' : v % 4 === 3 ? '#5a6284' : '#767e9c',
      x - own,
      foot - high + v,
      2 * own + 1,
      1,
    )
  }
}

export const shroud = () => ({ kind: clothKind, id: 'shroud', w: 26, h: 30, free: true })
