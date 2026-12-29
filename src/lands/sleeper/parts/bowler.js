import { cream, ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { holderOf, load } from '../../kit/parts/loads/load.js'
import { around, lineOf } from '../line.js'

// A bowler that travels on a full fare: upside down on the rails, once round with the country. It jumps at the
// joins between two carriages, always a heartbeat too late, because somebody sits in it who is not a hat.
const long = 6400
/** How far behind the first hook it lies on the ring, in pixels. */
const phase = 2280
const late = 0.42
const R = Math.round

const paint = (b, w, h) => {
  const { d, disk } = b
  d(ink, 3, 1, w - 6, h - 4)
  disk(ink, w / 2, 6, w / 2 - 3, 6)
  disk('#3a3a66', w / 2, 6, w / 2 - 4, 5)
  d('#3a3a66', 4, 5, w - 8, h - 9)
  d('#77708c', 5, 3, 3, 4)
  d('#a45658', 4, h - 6, w - 8, 2)
  d(ink, 0, h - 4, w, 4)
  d('#555073', 1, h - 3, w - 2, 2)
}

const hat = load({ name: 'bowler', w: 18, h: 13, weight: 0.4, paint, slides: 'rustle' })
/** @type {any} */
const base = hat.kind

const turned = (n) => ((n % around) + around) % around
/** Where it is on its way round, in world pixels; beyond the tail it is below the train. */
const wayOf = (it) => it.land.left + long - turned(lineOf(it.land).phi - phase)

const free = (it, w) => it.rides && w.carried !== it && !holderOf(it)

const kind = {
  ...base,
  // The brim travels at the speed of the track. A hook can catch it
  // from the gap, but an ordinary shove would be erased by the belt.
  acceptsTool(it,w,tool) {
    return w.meets(it) && !it.away && (free(it,w)
      ? tool==='bobbin' && !w.carried
      : base.acceptsTool(it,w,tool))
  },
  touchedBy: {
    ...base.touchedBy,
    bobbin(it,w,h,tool) {
      return free(it,w) ? w.gear.tools.carry.lift(it) : base.touchedBy.bobbin(it,w,h,tool)
    },
  },
  always: true,
  start(it, w) {
    base.start(it, w)
    it.rides = !it.placed
    it.hop = 9
    it.over = 0
  },
  step(it, w, dt) {
    if (w.carried === it && it.rides) {
      it.rides = false
      if (!w.on(it.land, 'hat-caught')) done(w, it, { sets: 'hat-caught' })
    }
    if (!free(it, w)) return base.step(it, w, dt)
    const x = wayOf(it)
    it.away = x < it.land.left + 6
    it.hop += dt
    // The join itself, and then the jump.
    const join = Math.floor((x - it.land.left) / 640)
    if (join !== it.over && Math.abs(it.x - x) < 40) it.hop = -late
    it.over = join
    const u = Math.max(0, Math.min(1, it.hop / 0.36))
    it.x = R(x)
    it.y = it.land.top + 38 * 16 - (w.reduced ? 0 : R(13 * Math.sin(u * Math.PI)))
    Object.assign(it, { vx: 0, vy: 0, slipX: 0, slipY: 0, under: null, placed: null })
    lead(it, w)
  },
  box: (it, w) => (free(it, w) ? null : base.box(it, w)),
  prompt: (it, w) => (it.away && free(it, w) ? null : base.prompt(it, w)),
  paint(it, b, w, t) {
    if (!free(it, w)) return base.paint(it, b, w, t)
    if (it.away) return
    const [x, y] = [R(it.x), R(it.y)]
    // The brim is up, and out of it looks half a lit window.
    b.d(ink, x - 9, y - 13, 18, 4)
    b.d('#555073', x - 8, y - 12, 16, 2)
    b.disk(ink, x, y - 6, 7, 6)
    b.d(ink, x - 7, y - 10, 14, 5)
    b.disk('#3a3a66', x, y - 6, 6, 5)
    b.d('#a45658', x - 6, y - 9, 12, 2)
    b.d(cream, x - 5, y - 6, 1, 3)
  },
}

/** What sits in it goes where it goes, until she has lifted it. */
function lead(it, w) {
  it.guest ??= it.land.things.find((one) => one.art === 'sleeper-4')
  const { guest } = it
  if (!guest || guest.trusts || guest.mode === 'home' || guest.mode === 'away') return
  ;[guest.x, guest.y] = inBowler(w, it)
}

/** The place of whoever sits in it, for its `place`. */
export const inBowler = (w, it) => {
  const one = it.name === 'bowler' ? it : it.land.things.find((other) => other.name === 'bowler')
  return one.away ? [one.x, it.land.bottom + 3000] : [one.x, one.y - 7]
}

/** Lies on the rails until she takes it; once the cow has it there is none here. */
export const bowler = (more = {}) => ({
  ...hat,
  kind,
  id: 'bowler',
  when: '!cow-hat',
  reach: 26,
  free: true,
  ...more,
})
