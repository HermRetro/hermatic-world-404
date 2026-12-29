import { cream } from '../../../art/brush.js'
import { pattern } from '../../kit/parts/folk/figure.js'
import { done } from '../../kit/parts/finds/done.js'

// Hats that lie too near the edge of a rack. Whoever goes along there brings them down, on somebody who has
// been looking for one all evening; and there they stay.
const R = Math.round
const looks = {
  // Straw, with a red band.
  boater: pattern(-9, -7, [
    '...KKKKKKKKKKK...',
    '..KYYYYYYYGGGoK..',
    '..KYYYYYYYGGGoK..',
    '..KrrrrrrrrRRRK..',
    'KKKKKKKKKKKKKKKKK',
    'KYYYYYYYYYGGGGGoK',
    'KKKKKKKKKKKKKKKKK',
  ]),
  // It has a whole upstairs.
  tall: pattern(-9, -17, [
    '...KKKKKKKKKKK...',
    '..KggggVVVVVPPK..',
    '..KgVVVVVVVVPPK..',
    '..KgVVVVVVVVPPK..',
    '..KgVVVVVVVVPPK..',
    '..KgVVVVVVVVPPK..',
    '..KgVVVVVVVVPPK..',
    '..KgVVVVVVVVPPK..',
    '..KgVVVVVVVVPPK..',
    '..KgVVVVVVVVPPK..',
    '..KrrrrrrrrrRRK..',
    '..KrrrrrrrrrRRK..',
    '..KgVVVVVVVVPPK..',
    'KKKKKKKKKKKKKKKKK',
    'KgVVVVVVVVVVVPPPK',
    '.KKKKKKKKKKKKKKK.',
  ]),
  // A small one with a flower that is larger than the hat.
  flower: pattern(-8, -9, [
    '..KKKK..........',
    '.KRRYRK.........',
    '.KRYYRKKKKKK....',
    '.KRRRRKMMMTTK...',
    '..KKKKMMMMTTTK..',
    '..KTTTTTTTTTtK..',
    'KKKKKKKKKKKKKKKK',
    'KMMMMMMMTTTTTttK',
    '.KKKKKKKKKKKKKK.',
  ]),
}
const G = 620

const ownerOf = (it) => (it.owner ??= it.land.things.find((one) => one.name === it.who))

/** Where a head is that sits or stands there, turned as it is. */
function crown(it) {
  const one = ownerOf(it)
  if (!one) return [it.homeX, it.homeY]
  const lifted = one.walking || one.isOut ? 0 : (one.spot?.seat ?? one.seat ?? 0) - it.low
  const up = one.walking && Math.floor((one.trip?.along ?? 0) / 7) & 1
  return [R(one.x) + it.at[0] * one.dir, R(one.y) - it.at[1] - Math.max(0, lifted) - up]
}

function tip(it,w) {
  it.phase='tips'
  it.t = 0
  w.noise('rustle', it.x, it.y, { soft: true })
}

const kind = {
  touchedBy: { bobbin: tip, umbrella: tip },
  acceptsTool: (it) => it.phase === 'lies' && !ownerOf(it)?.away,
  always: true,
  layer: 2,
  start(it, w) {
    it.phase = w.on(it.land, it.sets) ? 'worn' : 'lies'
    it.t = it.vy = 0
  },
  step(it, w, dt) {
    const h = w.hero
    it.t += dt
    if (it.phase === 'lies') {
      // Right beside it, or coming down hard on the same rack.
      const reach = h.ground && h.landing > 0 ? 64 : 15
      const beside = Math.abs(h.x - it.x) < reach && h.y > it.homeY - 26 && h.y < it.homeY + 3
      if (!beside || ownerOf(it)?.away) return
      tip(it,w)
    } else if (it.phase === 'tips') {
      if (it.t < 0.45) return
      it.phase = 'falls'
      it.t = 0
      it.vy = -70
    } else if (it.phase === 'falls') {
      const [x, y] = crown(it)
      it.vy += G * dt
      it.y += it.vy * dt
      it.x += (x - it.x) * Math.min(1, dt * 7)
      if (it.y >= y) land(it, w)
    }
  },
  paint(it, b, w) {
    if (it.phase === 'worn') {
      const one = ownerOf(it)
      if (!one || one.away || one.sleeping || it.own) return
      const [x, y] = crown(it)
      return put(b, it, x, y, one.dir)
    }
    const tilt = it.phase === 'tips' && !w.reduced ? R(1.6 * Math.sin(it.t * 34)) : 0
    put(b, it, R(it.x) + tilt, R(it.y), 1)
  },
}

function put(b, it, x, y, dir) {
  const { ctx } = b
  ctx.save()
  ctx.translate(x, y)
  if (dir < 0) ctx.scale(-1, 1)
  looks[it.look](b)
  ctx.restore()
}

function land(it, w) {
  it.phase = 'worn'
  const [x, y] = crown(it)
  w.set(it.land, it.sets, true, true)
  w.call('knock', x, y, it, 90)
  w.puff({ x, y, vy: -20, spread: 26, count: 5, life: 0.5, colors: [cream, '#c9a0a8'] })
  const one = ownerOf(it)
  if (one) {
    one.nod = 0.4
    one.glance = 1.5
    w.say(it.thanks, one, { murmur: true })
  }
  const all = it.land.things.filter((other) => other.kind === kind)
  if (all.every((other) => w.on(it.land, other.sets))) done(w, it, { x, y, sets: 'hats' })
}

/**
 * Its square is the one over the rack. `who` it will belong to, `thanks` what they say then, `look` 'boater',
 * 'tall' or 'flower'. `at` is where their head is, `[ahead, up]`, `low` what their legs are shorter when
 * they sit. `own` hats belong to a look that draws them itself. When all of them are down, `hats` is on.
 * @param {any} options
 */
export const hat = ({ who, low = 8, at = [0, 34], own = false, ...more }) => ({
  kind,
  id: 'hat-of-' + who,
  sets: 'hat-' + who,
  who,
  low,
  at,
  own,
  free: true,
  w: 18,
  h: 10,
  ...more,
})
