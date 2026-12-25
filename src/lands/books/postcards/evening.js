import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { arrow, couple, ferry, jetty, mouse, paperBoat, sitter, water } from './lake.js'
import { attic, backHouse, bees, bough, leaf, towers } from './roofs.js'
import * as shore from './shore.js'
import { benches, firstBench, listeners, secondBench } from './benches.js'
import { sky } from './sky.js'
import { backWall, company, lamps, numberFive, numberFour, numberThree, paving } from './street.js'

// Market Street at supper, on the shore of the lake, with everybody in it: one picture, painted once and
// cut into sixteen.
export const large = { w: 384, h: 288 }

/** Paints all of it and returns the middles of the lit windows, which Una has counted. */
export function paint(p) {
  const lit = []
  sky(p, lit)
  towers(p, lit)
  backHouse(p)
  backWall(p, lit)
  numberThree(p, lit)
  attic(p, lit)
  numberFour(p)
  numberFive(p, lit)
  bough(p)
  bees(p)
  leaf(p, 66, 30)
  paving(p)
  lamps(p)
  shore.quay(p)
  shore.ivy(p)
  shore.steps(p)
  shore.otter(p)
  shore.mole(p)
  company(p)
  listeners(p)
  shore.beach(p)
  shore.loose(p)
  benches(p)
  firstBench(p)
  water(p)
  jetty(p)
  secondBench(p)
  shore.fallen(p)
  sitter(p)
  ferry(p)
  paperBoat(p)
  mouse(p)
  arrow(p)
  couple(p)
  return lit
}

let done = null
/** The whole evening on a canvas of its own, from the first card on that somebody looks at. */
export function evening() {
  if (done) return done
  const image = canvas(large.w, large.h)
  const lit = paint(brush(image.getContext('2d'), 404))
  return (done = { image, lit })
}
