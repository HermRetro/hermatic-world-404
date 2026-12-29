import { ink } from '../../../art/brush.js'
import { eighth, tunes } from '../../kit/tunes.js'
import { size } from '../../kit/tiles.js'
import { circle } from '../../kit/ring.js'
import { done } from '../../kit/parts/finds/done.js'
import { pots, ring, sill, placeOf } from './pot.js'

const R = Math.round
const { notes } = tunes.evergreen
/** When in a round each of the five falls, in eighths, and what it should sound like. */
export const beats = Object.keys(notes).map(Number)
const wanted = Object.values(notes)
// A round and the rest after it. Later, when the table is laid for good, they take their time.
const round = 15
const seldom = 34
const gravity = 700
const roof = 70

/** What stands under a drip of the sill and is not on its way anywhere. */
const under = (it, w, n) =>
  it.land.things.find(
    (one) =>
      one.what === 'pot' &&
      one !== w.carried &&
      Math.abs(one.x - it.spots[n]) <= one.w / 2 + 1 &&
      Math.abs(one.y - it.homeY) < 6,
  )

/** A pot set down nearly under a drip slides the last bit by itself, or on to the next one that is free. */
function settle(it, w, dt) {
  const { pots: kept } = it.land.kept
  const far = (one, n) => Math.abs(one.x - it.spots[n])
  const pairs = it.land.things
    .filter(
      (one) =>
        one.what === 'pot' && one !== w.carried && one.loose > 0.2 && Math.abs(one.y - it.homeY) < 2,
    )
    .flatMap((one) => it.spots.map((_, n) => ({ one, n })))
    .filter(({ one, n }) => far(one, n) <= 1.5 * size)
    .sort((a, b) => far(a.one, a.n) - far(b.one, b.n))
  const names = ['', '', '', '', '']
  for (const { one, n } of pairs) {
    if (names[n] || names.includes(one.id)) continue
    names[n] = one.id
    const gap = it.spots[n] - one.x
    one.x += Math.sign(gap) * Math.min(40 * dt, Math.abs(gap))
  }
  for (const [n, name] of names.entries()) if (kept[n] !== name) kept[n] = name
}

function fall(it, w, n) {
  const x = it.spots[n]
  const h = w.hero
  const pot = under(it, w, n)
  const wet = Math.abs(h.x - x) < 9 && h.y > it.homeY - 60 && h.y <= it.homeY + 2
  const y = wet ? h.y - 32 : pot ? pot.y - pot.h : it.homeY
  w.puff({ x, y: y - 1, vy: -34, spread: 22, count: 4, life: 0.35, gravity: 260, colors: ['#7fb6bd', '#dfeee0'] }) // prettier-ignore
  if (wet || !pot) {
    // On stone, or on somebody's hair, it is only wet.
    it.right[n] = 0
    w.noise(wet ? 'plip' : 'drip', x, y, { range: 200, soft: true })
    return
  }
  ring(w, pot)
  const right = pots[pot.sort][2] === wanted[n]
  it.right[n] = right ? 1 : 0
  it.told = { n, right, at: w.time }
}

const kind = {
  layer: -1,
  start(it) {
    it.spots = beats.map((_, n) => it.land.def.at[0] + (placeOf(n) + 0.5) * size)
    it.top = it.land.def.at[1] + roof * size
    it.long = Math.sqrt((2 * (it.homeY - it.top)) / gravity)
    it.right = [0, 0, 0, 0, 0]
    it.fell = null
    it.clean = 0
  },
  hear(it, w, { name }) {
    if (name === 'tune:evergreen' && !w.kept(it)) it.sung = w.time
  },
  step(it, w, dt) {
    settle(it, w, dt)
    const beat = (w.time / eighth) % (w.kept(it) ? seldom : round)
    const now = beats.filter((at) => at <= beat).length - 1
    if (now !== it.fell) {
      // Coming into the land in the middle of a round is not a drop.
      if (it.fell !== null) fall(it, w, now)
      it.fell = now
      if (now === 0) it.whole = true
      it.whole &&= it.right[now] === 1
      if (now === 4) {
        it.clean = it.whole ? it.clean + 1 : 0
        if (it.clean === 2) it.finish = w.time + 0.7
      }
    }
    // Somebody else has played it, and that will do.
    if (it.sung && w.time > it.sung + 3) it.finish = w.time
    if (it.finish && w.time >= it.finish) {
      it.finish = it.sung = 0
      done(w, it, { x: it.x, y: it.homeY - 20 })
    }
  },
  paint(it, b, w) {
    const beat = (w.time / eighth) % (w.kept(it) ? seldom : round)
    const whole = (w.kept(it) ? seldom : round) * eighth
    for (const [n, x] of it.spots.entries()) {
      // A worn hollow in the sill, always wet, with a pale edge.
      b.d('#2b3654', x - 9, it.homeY, 18, 2)
      b.d('#7fb6bd', x - 7, it.homeY, 14, 1)
      b.d('#dfeee0', x - 4, it.homeY, 5, 1)
      // A good fit leaves a ring on the stone. A smaller pot leaves the
      // outer edges showing. A larger one covers both, even in silence.
      const pot=under(it,w,n)
      const edge=8-wanted[n]
      const fits=pot && it.right[n] && pots[pot.sort][2]===wanted[n]
      for(const side of [-1,1]) {
        const u=x+side*edge
        b.d(fits?'#fff3bb':'#8f8191',u,it.homeY-4,1,4)
        b.d(fits?'#ffcc87':'#6d637f',u+(side>0?0:-2),it.homeY-1,3,1)
      }
      // The end of a root, cut off, as thick as the pot that belongs there.
      const half = 3 + (3 - wanted[n])
      b.d(ink, x - half - 1, it.top - 2, 2 * half + 2, 9)
      b.d('#7b4442', x - half, it.top - 2, 2 * half, 8)
      b.d('#d08a5c', x - half, it.top - 2, 2, 8)
      b.d('#ffcc87', x - half, it.top + 5, 2 * half, 1)
      const since = (((beat - beats[n]) * eighth) % whole) + (beat < beats[n] ? whole : 0)
      const left = whole - since
      if (left < it.long && !w.reduced) {
        const t = it.long - left
        const y = R(it.top + 7 + ((it.homeY - it.top - 7) * t * t) / it.long ** 2)
        b.d('#7fb6bd', x - 1, y - 2, 2, 4)
        b.d('#dfeee0', x - 1, y, 1, 1)
      } else {
        const drop = Math.min(4, R(4.5 - left * 2))
        if (drop > 0) b.d('#7fb6bd', x - 1, it.top + 7, 2, drop)
      }
    }
    if (it.sung) {
      const u = Math.min(1, (w.time - it.sung) / 3)
      b.ctx.globalAlpha = 1 - u
      circle(b, R(it.x), R(it.homeY - 24), 20 + 30 * u, '#6affb7')
      b.ctx.globalAlpha = 1
    }
  },
}

/**
 * Five drips over a sill, that fall in the rhythm of a tune and then rest. What a pot under one of them sounds
 * like is its size. When all five have been right for two rounds the table is laid for good, and `sets` is on.
 * Its square stands on the sill, under the middle one.
 */
export const kitchen = ({ sets, ...more }) => ({
  kind,
  id: 'kitchen',
  sets,
  keen: 120,
  w: 10 * size,
  h: (sill - roof) * size,
  ...more,
})
