import { brush } from '../../../art/brush.js'
import { paintLine } from '../parts/line/paint.js'
import { back, materials } from './materials.js'
import { paintNought } from './nought.js'
import { prints } from './prints.js'
import { scaffold } from './scaffold.js'
import { paintCords } from './cords.js'
import { paintSheets } from './sheets.js'
import { paintSights } from './sights.js'

export const look = {
  materials,
  back,
  passes: [prints, scaffold],
  // Beams of light and mist belong to the woods.
  air: false,
  backdrop(ctx, scene) {
    paintNought(ctx, scene)
    paintSheets(ctx, scene)
  },
  life(ctx, scene) {
    const b = brush(ctx)
    paintCords(b, scene)
    paintSights(b, scene)
    paintLine(ctx, scene)
  },
}
