import { brush } from '../../../art/brush.js'
import { paintBeyond } from '../parts/beyond.js'
import { paintLeaf, paintPicture } from '../parts/book/paint.js'
import { proof } from '../parts/line/nib.js'
import { paintLine } from '../parts/line/paint.js'
import { paintFarLine } from '../parts/behind/far-line.js'
import { paintHand, paintSmall } from '../parts/behind/hand.js'
import { paintFalling } from '../parts/behind/leaf.js'
import { paintMoth, paintWing } from '../parts/behind/moth.js'
import { paintPainter } from '../parts/behind/painter.js'
import { paintScraps } from '../parts/behind/scraps.js'
import { paintDust } from '../parts/windows/dust.js'
import { paintWindows } from '../parts/windows/index.js'
import { back, materials } from './materials.js'
import { paintNought } from './nought.js'
import { prints } from './prints.js'
import { scaffold } from './scaffold.js'
import { paintCords } from './cords.js'
import { paintSheets } from './sheets.js'
import { paintSights } from './sights.js'
import { traces } from './traces.js'

export const look = {
  materials,
  back,
  passes: [prints, traces, scaffold],
  // Beams of light and mist belong to the woods.
  air: false,
  // Beside the sheet stands the evening somebody put up here, and it has the woods of the old road in it.
  country: true,
  backdrop(ctx, scene) {
    paintNought(ctx, scene)
    paintSheets(ctx, scene)
  },
  life(ctx, scene) {
    const b = brush(ctx)
    paintCords(b, scene)
    // Whatever is in the paper or behind it, before all that lies on it.
    paintMoth(b, scene)
    paintFarLine(b, scene)
    paintSights(b, scene)
    paintWindows(b, scene)
    paintWing(b, scene)
    paintScraps(b, scene)
    // The seat hangs before the squares, or they would lie on it.
    paintPainter(b, scene)
    paintPicture(b, scene)
    paintSmall(b, scene)
    paintBeyond(b, scene)
    paintLine(ctx, scene)
    proof(b, scene)
    paintHand(b, scene)
  },
  front(ctx, scene) {
    paintFalling(ctx, scene)
    paintDust(brush(ctx), scene)
    const { desk } = scene.land.state
    if (desk?.open) paintLeaf(brush(ctx), scene, desk)
  },
}
