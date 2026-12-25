import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { toward } from '../../kit/parts/machinery.js'
import { drawRay, eyeOf, fall } from '../look/ray.js'
import { before, ends } from '../look/swim.js'

// The empty sky under the First Island is somebody. A back sixty squares long, solid from above and as good
// as invisible. It holds the island up, because the island was about to fall and it was passing. Once that is
// not needed any more it goes, and from then on it catches whoever falls.
const R = Math.round
const S = Math.sin
const breath = 9
const over = 480
// The island settles on what holds it now, it waits to be sure, and then it goes.
const [rests, sinks, sure, leaves] = [2, 3.2, 6, 11]
const deep = 8
// What it does when somebody sits down beside its eye: at her, up at the island, at the house, a breath.
const looks = [3, 5.4, 7.6, 10, 12.5]
const carried = 4

// What carries her stays where it is: it holds its breath up there, and only its belly goes up and down.
const breathing = (w) => (w.reduced ? 0 : R(1.5 + 1.5 * S((w.time * 2 * Math.PI) / breath)))
const back = (it, x) => it.y + it.sunk + fall((x - it.x - it.slid) / over)
const smooth = (u) => u * u * (3 - 2 * u)

/** Since when nothing keeps it here, in seconds, or null while the island still needs it. */
function letGo(it, w, dt) {
  const { land } = it
  if (!w.on(land, 'held') || it.away) return
  it.since += dt
  const s = it.since
  it.sunk = s < rests ? 0 : deep * smooth(Math.min(1, (s - rests) / (sinks - rests)))
  if (s > rests && !it.settled) {
    it.settled = true
    w.call('creak', it.x - 200, it.y, it, 900)
    w.shake = 0.25
  }
  if (s < sure) return
  if (!w.on(land, 'free')) {
    w.set(land, 'free', true, true)
    w.noise('whale', it.x, it.y)
    land.state.swim = 0
  }
  const u = Math.min(1, (s - sure) / (leaves - sure))
  it.slid = 620 * u * u
  it.sunk = deep + 420 * u ** 1.7
  if (u === 1) it.away = true
}

/** Its round behind and before the picture goes on by itself, wherever she walks meanwhile. */
function swims(it, w, dt) {
  const { state } = it.land
  if (state.swim === undefined || state.swim > ends) return
  // It passes in front of the picture only where the sky is.
  const waits = state.swim >= before[0] && state.swim < before[0] + 0.1 && !outside(w, w.hero)
  if (!waits) state.swim += dt
}
const outside = (w, h) => !w.sheltered(h.x, h.y - 40)

/** Sits she beside its eye, it looks at her for a long time, and then says what it has to say. */
function regards(it, w, dt) {
  const h = w.hero
  const [ex, ey] = eyeOf(over)
  const near = Math.hypot(h.x - it.x - ex, h.y - it.y - ey) < 120 && h.ground === it
  it.sat = near && h.sit > 0 ? it.sat + dt : 0
  const s = it.sat
  const [first, isle, house, sighs, shuts] = looks
  const awake = s > first && s < shuts
  // It has known for a while that somebody is coming.
  it.open = toward(it.open, awake ? 1 : near ? 0.12 : 0, dt * (awake ? 0.7 : 0.5))
  const at =
    s < isle || !awake
      ? [(h.x - it.x - ex) / 60, -0.9]
      : s < house
        ? [-0.7, -1]
        : s < sighs
          ? [-1, -0.4]
          : [-0.5, -0.7]
  it.look = it.look.map((v, n) => toward(v, Math.max(-1, Math.min(1, at[n])), dt * 1.6))
  if (s < sighs || it.sighed || !awake) {
    if (!near || s === 0) it.sighed = false
    return
  }
  // It breathes out, and what lies on it trembles.
  it.sighed = true
  w.shake = 0.35
  w.noise('whale', it.x + ex, it.y + ey)
  const { left, top } = it.land
  for (let n = 0; n < 7; n++)
    w.puff({
      x: left + (150 + n * 3.4) * 16,
      y: top + 60 * 16,
      vy: 20,
      wide: 14,
      count: 4,
      spread: 12,
      life: 1.4,
      gravity: 60,
      colors: ['#cfbcc2', '#a998ab', '#ead9d3'],
    })
}

/** From here on it is under everybody who falls. She lands on something warm and is taken to where she stood. */
function catches(it, w, h) {
  const [x, y] = [h.x, h.y]
  const [goalX, goalY] = it.firm ?? [h.x, it.land.top + 34 * 16]
  const own = { land: it.land.id, safe: true, stance: 'stand', t: 0 }
  own.step = (her, input, dt) => {
    own.t += dt
    const u = own.t / carried
    // It gives a little, as whoever is caught wants it, and then it rises.
    const dip = 46 * S(Math.min(1, u / 0.3) * Math.PI) * (u < 0.3 ? 1 : 0)
    const v = smooth(Math.max(0, Math.min(1, (u - 0.24) / 0.76)))
    her.x = x + (goalX - x) * v
    her.y = y + dip + (goalY - y) * v
    her.vx = her.vy = 0
    own.stance = u > 0.12 && u < 0.7 ? 'sit' : 'stand'
    // It is where she is, or nobody would paint it there.
    Object.assign(it, { carries: Math.min(1, own.t * 2.5), at: [her.x, her.y], x: her.x, y: her.y })
    if (u < 1) return
    ;[her.x, her.y] = [goalX, goalY]
    her.ride = null
    her.lastFloor = goalY
  }
  h.ride = own
  w.call('land', x, y, it, 200)
  w.noise('whale', x, y)
}

const kind = {
  always: true,
  layer: -6,
  floorAt: { kind: 'sand' },
  start(it, w) {
    const away = w.on(it.land, 'held')
    Object.assign(it, { sunk: 0, slid: 0, since: 0, away, settled: false, open: 0, look: [0, -0.8] })
    Object.assign(it, { sat: 0, sighed: false, carries: 0, at: [it.x, it.y], firm: null })
    // Whoever was away while it left finds it gone.
    if (away) w.set(it.land, 'free', true, true)
  },
  floor: (it, x) => (!it.away && it.since < sure && Math.abs(x - it.x) < over ? back(it, x) : null),
  landed(it, w, body, speed) {
    // Pale rings, as on wet sand.
    ring(w, it.land, body.x, body.y, { from: 3, to: 14 + speed / 14, lasts: 1.2, color: '#fff6ea' })
    if (body === w.hero) done(w, it, { x: body.x, y: body.y - 4 })
  },
  step(it, w, dt) {
    const h = w.hero
    letGo(it, w, dt)
    swims(it, w, dt)
    if (!it.away) regards(it, w, dt)
    if (!h.ride) it.carries = Math.max(0, it.carries - dt * 0.7)
    // Where she last stood on ground that stays.
    if (
      h.ground?.kind === 'ground' &&
      h.y < it.land.bottom - 8 * 16 &&
      w.plane.landAt(h.x, h.y - 8) === it.land
    )
      it.firm = [h.x, h.y]
  },
  catches,
  paint(it, b, w, t) {
    const known = w.kept(it)
    if (!it.away)
      drawRay(b, it.x + R(it.slid), R(it.y + it.sunk), over, {
        t,
        known,
        breath: breathing(w),
        beat: it.slid ? 7 : 2,
        open: it.open,
        look: it.look,
      })
    if (!it.carries) return
    // Only as much of it as comes up under her: she sees where the lamps are.
    b.ctx.globalAlpha = it.carries
    drawRay(b, R(it.at[0] - 40), R(it.at[1] + (1 - it.carries) * 50), 300, {
      t,
      known: true,
      body: 0.5,
      beat: 6,
      open: 1,
      look: [-0.6, -0.9],
    })
    b.ctx.globalAlpha = 1
  },
}

/** Its square is the middle of its back, in the row under the open one she stands in. */
export const holder = (options) => ({
  kind,
  id: 'holder',
  free: true,
  era: 'now',
  w: 960,
  h: 16,
  ...options,
})
