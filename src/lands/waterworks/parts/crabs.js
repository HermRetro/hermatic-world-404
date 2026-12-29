import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { hand, load } from '../../kit/parts/loads/load.js'
import { leftOf, topOf } from '../../kit/tiles.js'
import { levelOf, named } from './house.js'

// Seven hermit crabs live in bathing caps and have six. Somebody small has left one behind in the Changing Rooms, and
// with it on the smallest the whole line has a roof. Then nobody has to sit on the largest cap of all any longer.
const R = Math.round
const cloth = ['#a45658', '#2f7f7a', '#e8c59a', '#8b5a7d', '#5fb7a2', '#c57351', '#ffcc87']
/** Half the width of each cap, from the largest to the smallest. */
const sizes = [9, 8, 7, 6, 5, 4, 3]
const apart = [0, 20, 38, 54, 68, 80, 91]

export function cap({ d, disk }, x, y, half, tone) {
  disk(ink, x, y - half * 0.6, half + 1, R(half * 0.9) + 1)
  d(ink, x - half - 1, y - R(half * 0.6), 2 * half + 3, R(half * 0.6))
  disk(tone, x, y - half * 0.6, half, R(half * 0.9))
  d(tone, x - half, y - R(half * 0.6), 2 * half + 1, Math.max(1, R(half * 0.6) - 1))
  d('#fff3bb', x - half, y - 2, 2 * half + 1, 1)
  if (half > 4) d('#fff3bb', x - R(half * 0.5), y - R(half * 1.2), R(half * 0.5), 1)
}

/** The largest of them where it belongs. */
export const bathingCap = (b, x, y) => cap(b, x, y, 18, cloth[0])

function crab(b, x, y, half, tone, { step = 0, wave = 0, look = 1, shut = false }) {
  if (shut) return cap(b, x, y, Math.max(half, 3), tone)
  for (const side of [-1, 1])
    for (let n = 0; n < 2; n++)
      b.d('#a45658', x + side * (half + n * 2), y - 3 + ((n + step + (side > 0 ? 1 : 0)) % 2), 1, 3)
  b.d(ink, x - half, y - 5, 2 * half + 1, 4)
  b.d('#e17c50', x - half + 1, y - 4, 2 * half - 1, 2)
  const u = look * (half - 1)
  for (const n of [0, 3]) {
    b.d('#e17c50', x + u - look * n, y - 7, 1, 3)
    b.d(ink, x + u - look * n, y - 8, 1, 1)
  }
  const high = R(wave * 4)
  b.d(ink, x + look * (half + 2) - 1, y - 6 - high, 4, 4)
  b.d('#ffb0a0', x + look * (half + 2), y - 5 - high, 2, 2)
  if (tone) cap(b, x, y - 4, half, tone)
}

const small = (more = {}) =>
  load({ name: 'small-cap', w: 10, h: 8, weight: 0.2, floats: true, paint: (b, w, h) => cap(b, w / 2, h, 3, cloth[6]), ...more }) // prettier-ignore
/** The cap nobody has asked for, hanging where somebody has been changing for a very long time. */
export const smallCap = (x, y) => small({ id: 'small-cap', x, y })
const large = (x, y) =>
  load({ id: 'large-cap', name: 'large-cap', x, y, w: 30, h: 20, weight: 0.5, floats: true, paint: (b, w, h) => cap(b, w / 2 - 1, h - 1, 13, cloth[0]) }) // prettier-ignore

const inside = (it, one, square) => {
  const [c0, r0, c1, r1] = square
  const { col0, row0 } = it.land
  return (
    one.x > leftOf(col0 + c0) &&
    one.x < leftOf(col0 + c1) &&
    one.y > topOf(row0 + r0) &&
    one.y < topOf(row0 + r1)
  )
}
// Anywhere in the Nave or on its ledges, or in the Tank.
const waters = [[82, 24, 158, 62], [10, 37, 60, 62]] // prettier-ignore

const line = {
  // Vibration makes the bare head stand out among the closed shells.
  touchedBy: {fork:(it,w)=>{
    it.shut=3
    w.noise('scuttle',it.x,it.y)
    return 'operate'
  }},
  always: true,
  layer: 1,
  start(it, w) {
    it.shut = 0
    it.hops = -99
    it.errand = null
    it.big = null
    if (w.kept(it) && !w.on(it.land, 'cap')) lay(it, w)
  },
  hear(it, w, { name, x, y }) {
    if (name === 'handbell' && Math.abs(x - it.x) < 300 && Math.abs(y - it.y) < 90) {
      // Ring once. Allow for short legs.
      it.errand ??= { at: w.time, to: x - 14 - (it.x + apart[6]) }
    } else if (/thud|crack|knock/.test(name) && Math.abs(x - it.x) < 220) it.shut = 1.6
  },
  prompt: (it) => (it.shut > 0 ? null : 'Tap'),
  first: () => -4,
  wants: (it, w, one) => (one.name === 'small-cap' && !w.kept(it) ? 'Give' : null),
  use(it, w) {
    if (w.carried?.name === 'small-cap') {
      const gift = w.carried
      w.carried = null
      hand(w, gift, it.x + apart[6] + 4, it.y)
      return 'drop'
    }
    it.shut = 2
    w.noise('scuttle', w.hero.x, it.y - 6)
    return 'operate'
  },
  step(it, w, dt) {
    it.shut = Math.max(0, it.shut - dt)
    if (it.errand && w.time - it.errand.at > 11) it.errand = null
    const { land } = it
    if (!w.kept(it)) {
      const gift = named(land, 'small-cap')
      if (!gift || gift === w.carried) return
      if (Math.abs(gift.x - it.x - apart[6]) > 44 || Math.abs(gift.y - it.y) > 40) return
      w.remove(gift)
      it.hops = w.time
      w.noise('pop', gift.x, gift.y)
      done(w, it, { x: it.x + 50 })
      lay(it, w)
      return
    }
    const { big } = it
    if (!big || w.on(land, 'cap')) return
    if (big === w.carried || !waters.some((one) => inside(it, big, one))) return
    // Somebody has found it, as soon as nobody looks.
    const vessel = land.kept.newt
    if (big.y < levelOf(land, vessel) - 200) return
    if (Math.hypot(w.hero.x - big.x, w.hero.y - big.y) < 340) return
    w.set(land, 'cap', true, true)
    w.remove(big)
    it.big = null
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const all = w.kept(it)
    for (const [n, u] of apart.entries()) {
      const tone = n < 6 || all ? cloth[n] : null
      let [at, step, look, wave] = [x + u, 0, 1, 0]
      const age = w.time - it.hops - n * 0.3
      const hop = age > 0 && age < 0.4 && !w.reduced ? R(6 * Math.sin((age / 0.4) * Math.PI)) : 0
      if (n === 6 && it.errand) {
        const s = w.time - it.errand.at
        const part = s < 4 ? s / 4 : s < 7 ? 1 : 1 - (s - 7) / 4
        at += R(it.errand.to * part)
        step = part < 1 && !w.reduced ? Math.floor(t * 9) % 2 : 0
        look = s > 7 ? -1 : 1
        wave = s > 4 && s < 6 ? 0.5 + 0.5 * Math.sin((s - 4) * 6) : 0
      } else if (!w.reduced) wave = Math.sin(t * 0.8 + n * 1.7) > 0.93 ? 1 : 0
      crab(b, at, y - hop, sizes[n], tone, { step, look, wave, shut: it.shut > 0 && (n < 6 || all) })
    }
  },
}
/** Lays the largest cap down before the shelves, where it can be taken. */
function lay(it, w) {
  it.big = named(it.land, 'large-cap') ?? w.add(it.land, large(it.x + it.dxCap, it.y + it.dyCap))
}

/** The line of crabs, its square that of the largest. `spare` squares away the largest cap comes to lie. */
export const crabs = ({ spare: [u, v], ...more }) => ({
  kind: line,
  id: 'crabs',
  dxCap: u * 16,
  dyCap: v * 16,
  w: 118,
  h: 24,
  ...more,
})

// The largest cap as it lies on the second board of the narrow shelves until the line has moved up.
const shelved = {
  layer: -3,
  paint(it, b, w) {
    if (w.kept(named(it.land, 'crabs'))) return
    bathingCap(b, R(it.x), R(it.y))
  },
}
export const shelvedCap = (more = {}) => ({ kind: shelved, id: 'shelved-cap', w: 40, h: 26, free: true, ...more }) // prettier-ignore
