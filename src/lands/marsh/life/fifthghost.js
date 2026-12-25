import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'

// From the third ride on there is one ghost more in the tunnel than she has counted. This one has no spring. If she
// sits down before it, it is polite enough to take off its sheet.
const R = Math.round
const tall = 38

const sheet = (tones, empty) =>
  still(34, tall + 4, (b, w, h) => {
    const x = w / 2
    for (let v = 0; v < tall; v++) {
      const s = v / tall
      const half = empty
        ? R(15 - 7 * s ** 0.4 + 4 * s)
        : R(9 * Math.sqrt(Math.min(1, (v + 1) / 9)) + 5 * s ** 2)
      const y = h - tall + v
      b.d(ink, x - half - 1, y - 1, 2 * half + 2, 2)
      b.d(tones[1], x - half, y, 2 * half, 1)
      b.d(tones[2], x - half, y, half * 1.1, 1)
      if (v > 12) for (const u of [-6, 1, 7]) b.d(tones[0], x + u + R(Math.sin(v * 0.2 + u)), y)
    }
    // The hem hangs in waves.
    for (let u = -14; u < 14; u++) if (u % 7 === 0) b.d(ink, x + u, h - 3, 2, 3)
    if (empty) return
    for (const u of [-5, 3]) {
      b.d(ink, x + u, h - tall + 10, 4, 6)
      b.d('#41234b', x + u + 1, h - tall + 11, 2, 4)
    }
  })
const white = ['#a99fae', '#d8cfc9', '#fff5d9']
// Under it is another one, a little older and with a mended corner.
const older = ['#978677', '#c9b9a0', '#e8dcbc']
const [outer, inner, held] = [sheet(white), sheet(older), sheet(white, true)]

const times = { waits: 1.2, lifts: 1.3, bows: 1.6, goes: 3 }
const third = (w, it) => (it.land.kept.rides ?? 0) >= 3

const kind = {
  layer: 1,
  start(it, w) {
    Object.assign(it, { gone: w.kept(it), faced: 0, phase: null, at: 0, dir: -1 })
  },
  step(it, w, dt) {
    if (it.gone || !third(w, it)) return
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 74 && Math.abs(h.y - it.y) < 40
    if (near) it.dir = Math.sign(h.x - it.x) || it.dir
    if (it.phase) return onward(it, w)
    it.faced = near && h.sit > 0.5 && !h.ride ? it.faced + dt : 0
    if (it.faced > times.waits) next(it, w, 'lifts', 'cloth')
  },
  paint(it, b, w, t) {
    if (it.gone || !third(w, it)) return
    const u = it.phase ? Math.min(1, (w.time - it.at) / times[it.phase]) : 0
    // The painted ones shake on their springs. This one breathes.
    const x = R(it.x)
    const y = R(it.y) + (w.reduced ? 0 : R(Math.sin(t * 1.3)))
    const { ctx } = b
    if (!it.phase) return outer(ctx, x, y)
    if (it.phase === 'lifts') {
      inner(ctx, x, y)
      return held(ctx, x + it.dir * R(-14 * u), y - R(tall * 1.1 * Math.sin(u * 2.2)))
    }
    if (it.phase === 'bows') {
      const low = R(9 * Math.sin(u * Math.PI))
      ctx.save()
      ctx.beginPath()
      ctx.rect(x - 24, y - tall - 4, 48, tall + 4)
      ctx.clip()
      inner(ctx, x + it.dir * R(low / 2), y + low)
      ctx.restore()
      return
    }
    // Away it goes the way it looks when nobody is there: through the wall, a little paler with every step.
    ctx.globalAlpha = Math.ceil((1 - u) * 6) / 6
    inner(ctx, x - it.dir * R(46 * u), y - R(26 * u))
    ctx.globalAlpha = 1
  },
}
function next(it, w, phase, sound) {
  it.phase = phase
  it.at = w.time
  w.noise(sound, it.x, it.y - 20)
}
function onward(it, w) {
  if (w.time - it.at < times[it.phase]) return
  if (it.phase === 'lifts') return next(it, w, 'bows', 'settle')
  if (it.phase === 'bows') return next(it, w, 'goes', 'hush')
  it.gone = true
  done(w, it)
}

// Counts how often the train has taken her through.
const counting = {
  always: true,
  start: (it) => Object.assign(it, { train: null, aboard: false }),
  step(it, w) {
    it.train ??= it.land.things.find((one) => one.name === 'ghost-train')
    const aboard = !!it.train?.trip && w.hero.ride === it.train.trip
    if (aboard && !it.aboard) it.land.kept.rides = (it.land.kept.rides ?? 0) + 1
    it.aboard = aboard
  },
}

export const fifthGhost = { id: 'fifth-ghost', kind, w: 28, h: tall }
export const rideCount = {
  id: 'ride-count',
  kind: counting,
  square: [132, 27],
  free: true,
  w: 16,
  h: 16,
}
