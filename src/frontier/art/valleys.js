import { brush } from '../../art/brush.js'
import { downs, farms, harvest } from './valleys/amber.js'
import { grove, woodland, hearth } from './valleys/ember.js'
import { cavern, mycelium, spores } from './valleys/root.js'
import { skyline, belfry, chimes } from './valleys/silent.js'

const scenes = {
  amber: { back: downs, land: farms, live: harvest },
  ember: { back: grove, land: woodland, live: hearth },
  root: { back: cavern, land: mycelium, live: spores },
  silent: { back: skyline, land: belfry, live: chimes },
}

// The compositor scrolls the two cached panoramas. Only live painters subtract ox.
export function valleys(ctx, f) {
  const paint = scenes[f.id]?.[f.layer]
  if (paint) paint(brush(ctx, 17623), f)
}
