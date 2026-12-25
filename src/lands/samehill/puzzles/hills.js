import { bench } from '../parts/bench.js'
import { guest } from '../parts/coat-guest.js'
import { crow } from '../parts/crow.js'
import { cup } from '../parts/cup.js'
import { hillLamp } from '../parts/hill-lamp.js'
import { milestone } from '../parts/milestone.js'
import { isOpen, roadGate } from '../parts/road-gate.js'
import { pointsTo, signpost } from '../parts/signpost.js'
import * as snow from '../parts/snow.js'
import { teaSea, tideOf } from '../parts/tea-sea.js'
import { standing } from '../parts/thrice.js'
import { drift } from '../look/again.js'
import { indoors } from '../fog.js'
import { lampLit } from '../fold.js'
import { answered, sign } from './answer.js'

// The hills one to seven. What is different in each of them lies in the parts, which ask for the hill
// themselves; here is what has to be watched over: whether she has answered.
//
//   1  nothing is different: any use of anything, or sitting down     5  everything is mirrored: go back
//   2  the lamp is out: fire, or fireflies                            6  somebody sits there: sit down too
//   3  snow, and prints up to the tree: be in the crown               7  the valley is full: drink the cup
//   4  the bench comes after her: let it fetch her
const size = 16
const crown = { floor: 5, from: 129, to: 140 }

const snowfall = {
  id: 'snow',
  // It is all over the hill, and has to be thought of as being in the open air.
  x: -12240 + 140 * size,
  y: -316 + 14 * size,
  w: 240 * size,
  h: 28 * size,
  kind: { always: true, layer: 3, start: snow.start, step: snow.step, paint: snow.paint },
}

export const things = [
  milestone,
  roadGate,
  signpost,
  bench,
  cup,
  crow,
  hillLamp,
  guest,
  teaSea,
  snowfall,
]

const at = (land, h) => ({ land, x: h.x, y: h.y, h: 34 })
const named = (land, name) => land.things.find((it) => it.name === name)

export function step(land, w, dt) {
  const { state, kept } = land
  const h = w.hero
  standing(land, w)
  state.tide = tideOf(land, w, dt)
  drift(land, w, dt)
  state.gate = isOpen((state.road ??= named(land, 'gate')))
  state.arrow = pointsTo((state.post ??= named(land, 'signpost')))
  // Going back was the answer to the fifth, and one hears it when one is there.
  if (state.hill === 5 && kept.hill === 6 && state.folded) {
    state.swell = 1
    sign(w, at(land, h))
  }
  state.hill = kept.hill
  if (!state.inside || kept.answered || h.old) return
  if (kept.hill === 1 && h.sit > 0.6 && !indoors(h)) answered(land, w, at(land, h))
  if (kept.hill === 3) climb(land, w, h, dt)
}

function climb(land, w, h, dt) {
  const { state } = land
  const col = (h.x - land.left) / size
  const up = h.ground && h.y <= land.top + crown.floor * size && col > crown.from && col < crown.to
  state.aloft = up ? (state.aloft ?? 0) + dt : 0
  if (state.aloft > 2) answered(land, w, at(land, h))
}

/** How dark it is on the crest while the lamp is out. In the dips one sees nothing of that. */
export function dusk(w, h) {
  const land = w.lands.get('samehill')
  if (!land.kept.hill || lampLit(w) || h.y > land.top + 21 * size) return 0
  const away = Math.abs((h.x - land.left) / size - 140)
  return 0.72 * Math.max(0, Math.min(1, (30 - away) / 14))
}
