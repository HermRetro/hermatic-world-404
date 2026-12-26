import { at } from '../../kit/place.js'
import { groundAt } from '../../kit/steer.js'
import { floorOf } from '../secrets/wireless.js'
import * as small from './things.js'

/** Set down on the ground as it is there, also on a slope. */
function stand(col, row, thing, dx = 0) {
  const kind = {
    ...thing.kind,
    step(it, w, dt) {
      if (!it.stood) {
        it.stood = true
        it.y = groundAt(w, it.x, it.y, 30) ?? it.y
      }
      thing.kind.step(it, w, dt)
    },
  }
  return at(col, row, { ...thing, kind, dx })
}

/** In the house on the line, so far from its middle and so high over its floor. */
function housed(dx, up, thing) {
  const kind = {
    ...thing.kind,
    step(it, w, dt) {
      const [x, y] = floorOf(it)
      ;[it.x, it.y] = [x + dx, y - up]
      thing.kind.step(it, w, dt)
    },
  }
  return at(131, 41, { ...thing, kind, free: true })
}

/** What stands about in the harbour and only wants to be touched. Bell Rock is left quiet. */
export const touch = [
  // West End
  stand(36, 36, small.windmill()),
  stand(14, 35, small.boots()),
  stand(30, 35, small.wetPail()),
  // Puffin Row
  stand(50, 32, small.boots()),
  stand(69, 36, small.windmill(['#2f7f97', '#fff3bb'])),
  // The Rope Walk
  stand(22, 55, small.coat(), 12),
  stand(28, 55, small.barrel(), 8),
  stand(24, 55, small.boots(), 4),
  // Arrivals
  stand(64, 55, small.buoy()),
  stand(74, 55, small.crabPail(), 8),
  // Ada's Tower and the loft under it
  stand(93, 17, small.boots(), 4),
  stand(112, 17, small.windmill()),
  stand(91, 36, small.boots()),
  at(85, 25, small.globe({ free: true })),
  // The Lee and the Pocket
  stand(87, 54, small.barrel(), 8),
  stand(97, 55, small.boots()),
  stand(103, 55, small.crabPail()),
  stand(103, 72, small.crabPail()),
  stand(105, 72, small.windmill(['#6fa9bd', '#ead9b4'])),
  // The house on the line
  housed(0, 28, small.globe()),
  housed(72, 0, small.barrel()),
  // The Nets
  stand(128, 71, small.buoy()),
  stand(134, 71, small.crabPail(), 11),
  stand(136, 71, small.barrel()),
  // Bram's Tower
  stand(183, 21, small.wetPail()),
  stand(176, 21, small.boots()),
  // The Scales
  stand(197, 39, small.boots(), 2),
  stand(192, 39, small.barrel(), 8),
  stand(194, 39, small.wetPail(), 2),
  // The Bilge
  stand(173, 55, small.boots()),
  stand(189, 55, small.wetPail()),
  // The Crown
  stand(208, 11, small.windmill()),
  stand(206, 17, small.barrel()),
  // Not where she takes the line of the mast.
  stand(221, 11, small.boots(), 4),
  // Kite Field
  stand(212, 35, small.boots()),
  stand(233, 32, small.windmill(['#f39b57', '#2f7f97'])),
  // The Quay
  stand(212, 52, small.buoy()),
  stand(204, 55, small.crabPail(), 4),
  stand(232, 51, small.wetPail(), 2),
  // Platform and Lamp Rock
  stand(268, 22, small.windmill()),
  stand(265, 32, small.barrel(), 8),
  stand(262, 32, small.tube('tube-rock', 'tube-keel')),
  stand(272, 32, small.boots(), 8),
  // The Dock and the Keel Room, whose speaking tube comes from the hollow under Lamp Rock
  stand(246, 58, small.crabPail()),
  stand(251, 58, small.boots()),
  stand(269, 58, small.wetPail()),
  stand(259, 66, small.tube('tube-keel', 'tube-rock')),
  at(256, 64, small.model(20, { free: true })),
]
