import { brush } from '../../art/brush.js'
import { inlet, shipyard, beacon } from './coast/inlet.js'
import { port, village, harborLights } from './coast/village.js'
import { skyline, cathedral, bubbles } from './coast/drowned.js'
import { cirque, crater, starshine } from './coast/basin.js'

const scenes = {
  coast: { back: inlet, land: shipyard, live: beacon },
  shore: { back: port, land: village, live: harborLights },
  drowned: { back: skyline, land: cathedral, live: bubbles },
  basin: { back: cirque, land: crater, live: starshine },
}

// Cached panoramas use local coordinates. Live details follow the moving camera.
export function coast(ctx, f) {
  const paint = scenes[f.id]?.[f.layer]
  if (paint) paint(brush(ctx, 8731), f)
}
