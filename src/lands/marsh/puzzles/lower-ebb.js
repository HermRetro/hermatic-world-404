import { at } from '../../kit/place.js'
import { done } from '../../kit/parts/finds/done.js'
import { prompts } from '../../words.js'
import { along, above, bootprints, houses, office, roofs, steps } from '../look/lower-ebb.js'
import { lowerEbb } from '../texts.js'

// The weather report is always right. In rain three roofs shed water above the
// pier. At low water a pair of boots goes to work. Together they give her the
// ground the boots were walking on. Nothing needs to have been heard or read.
function wet(w) {
  const weather = w.weather()
  return weather === 'rain' || weather === 'storm'
}
const dryBed = (land) => land.state.tide === 1
const open = (w, land) => dryBed(land) && wet(w)

const eaves = {
  layer: 2,
  paint(it, b, w, t) {
    if (wet(w)) roofs(b, it.x, it.y, t, w.reduced, w.found.has('marsh/lower-ebb'))
  },
}

// One way, like the boards immediately overhead. She can drop through it
// anywhere. The bell, stones, boats and wheel keep their own ground.
const street = {
  layer: 2,
  floorAt: { hers: true, kind: 'boards' },
  step(it, w) {
    it.dry = dryBed(it.land)
    it.wet = it.dry && wet(w)
  },
  floor(it, x) {
    const u = x - it.x
    if (u < -along || u > along || !it.wet) return null
    return it.y - above(u)
  },
  paint(it, b, w, t) {
    if (!it.dry) return
    bootprints(b, it.x, it.y)
    if (!it.wet) return
    houses(b, it.x, it.y, t, w.reduced, w.hero)
    steps(b, it.x, it.y, t, w.reduced)
  },
  landed(it, w, body) {
    if (body === w.hero) w.noise('plip', body.x, body.y, { soft: true })
  },
}

// The window opens for the knock. Whoever lives here recognises her by the
// soles of her boots. When she has gone the little square of light stays on.
const counter = {
  layer: 3,
  touchedBy:{ bobbin:true, key:true },
  acceptsTool:(it,w)=>w.hero.ground?.name==='rain-street',
  reach: 12,
  sign: { x: -46 },
  start(it) {
    it.knocked = -9
  },
  prompt(it, w) {
    if (!open(w, it.land) || w.time - it.knocked < 1.8 || !w.hero.ground) return null
    return prompts.knock
  },
  use(it, w) {
    it.knocked = w.time
    w.call('knock', it.x, it.y - 24, it, 145)
    if (done(w, it)) {
      w.say(lowerEbb.first, it)
      return 'mend'
    }
    w.say(w.found.has('page:lower-ebb') ? lowerEbb.back : lowerEbb.sent, it)
    return 'talk'
  },
  step(it, w, dt) {
    const age = w.time - it.knocked
    if (age >= 0.64 && age - dt < 0.64 && open(w, it.land))
      w.noise('tock', it.x, it.y - 20, { soft: true })
  },
  paint(it, b, w, t) {
    if (!open(w, it.land)) return
    office(b, it.x, it.y, t, w.reduced, w.time - it.knocked, w.kept(it))
  },
}

// Once she has knocked, the parcel lift lets down its cord. It reaches the
// bed even if the rain stops before she makes it back to the boards.
const cord = {
  layer: 3,
  rope(it, w) {
    if (it.land.state.tide <= 0 || !w.found.has('marsh/lower-ebb')) return null
    return [it.x, it.y - it.h, it.y]
  },
  paint(it, b, w) {
    const line = cord.rope(it, w)
    if (!line) return
    const [x, top, foot] = line
    b.d('#161629', x - 2, top, 5, foot - top)
    b.d('#bc4c55', x - 1, top, 3, foot - top)
    for (let v = top; v < foot; v += 6) b.d('#ffb572', x - 1, v, 2, 2)
    for (let v = top; v < foot; v += 28) b.d('#ecbd85', x - 3, v, 7, 2)
    b.d('#603447', x - 5, top - 5, 11, 6)
    b.d('#ffcc87', x - 4, top - 4, 9, 2)
  },
}

export const hiddenStreet = [
  at(156, 27, { kind: eaves, w: 368, h: 106, free: true }),
  at(156, 56, { kind: street, id: 'rain-street', w: 2 * along, h: 402, free: true }),
  at(147, 38, { kind: counter, id: 'lower-ebb', w: 34, h: 43, free: true }),
  at(145, 45, { kind: cord, id: 'mail-cord', h: 18 * 16, w: 7, free: true }),
]
