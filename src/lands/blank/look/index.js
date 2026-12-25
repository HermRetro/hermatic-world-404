import { brush } from '../../../art/brush.js'
import { paintLeaf, paintPicture } from '../parts/book/paint.js'
import { paintLine } from '../parts/line/paint.js'
import { paintWindows } from '../parts/windows/index.js'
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
    paintWindows(b, scene)
    paintPicture(b, scene)
    paintLine(ctx, scene)
  },
  front(ctx, scene) {
    const { desk } = scene.land.state
    if (desk?.open) paintLeaf(brush(ctx), scene, desk)
  },
}
