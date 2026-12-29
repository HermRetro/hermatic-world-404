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
  stand(69, 36, small.windmill(['#2f7f97', '#fff3bb'])),
  // The Rope Walk
  stand(22, 55, small.coat(), 12),
  stand(28, 55, small.barrel(), 8),
  // Arrivals
  stand(76, 55, small.crabPail(), -4),
  // Ada's Tower and the loft under it
  at(85, 25, small.globe({ free: true, dy: 1 })),
  // The Lee and the Pocket
  stand(99, 55, small.crabPail(), -4),
  stand(105, 72, small.windmill(['#6fa9bd', '#ead9b4'])),
  // The house on the line
  housed(0, 28, small.globe()),
  housed(72, 0, small.barrel()),
  // The Nets
  stand(128, 71, small.buoy()),
  stand(134, 71, small.crabPail(), 11),
  // Bram's Tower
  stand(183, 21, small.wetPail()),
  // The Scales
  stand(192, 39, small.barrel(), 8),
  // The Bilge
  stand(173, 55, small.boots()),
  stand(189, 55, small.wetPail()),
  // The Crown
  stand(208, 11, small.windmill()),
  // Not where she takes the line of the mast.
  // Kite Field
  // The Quay
  stand(212, 52, small.buoy()),
  stand(204, 55, small.crabPail(), 4),
  stand(232, 51, { ...small.wetPail(), reach: 6 }, 6),
  // Platform and Lamp Rock
  stand(268, 22, small.windmill()),
  stand(265, 32, small.barrel(), 8),
  stand(262, 32, small.tube('tube-rock', 'tube-keel')),
  // The Dock and the Keel Room, whose speaking tube comes from the hollow under Lamp Rock
  stand(246, 58, small.crabPail()),
  stand(251, 58, small.boots()),
  stand(269, 58, small.wetPail()),
  stand(259, 66, small.tube('tube-keel', 'tube-rock'), -3),
  at(256, 64, small.model(20, { free: true })),
]
