// The Round: one walk past all eighteen windows, without a foot off the line. Everything that helped in front,
// the Stamp, the Hat, the Chair, the roof, is a hole behind. And whoever comes to look afterwards.
import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { little } from '../parts/little.js'
import { round } from '../parts/round.js'
import { signs } from '../texts.js'

// The second tag, which only stands there once somebody else goes rounds as well.
const tag = label({ text: signs.secondHook, look: 'stake', up: 18 })
const came = (it, w) => w.on(it.land, 'came')
const supper = {
  ...tag,
  kind: {
    ...tag.kind,
    step: (it, w) => came(it, w) && tag.kind.step(it, w),
    paint: (it, b, w) => came(it, w) && tag.kind.paint(it, b, w),
  },
}

export const rounds = [
  at(98, 36, round({ id: 'round', sets: 'round' })),
  at(95, 36, little({ id: 'little', free: true })),
  at(93, 39, { ...supper, id: 'supper' }),
]
