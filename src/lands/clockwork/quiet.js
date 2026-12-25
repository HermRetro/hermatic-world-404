import { at } from '../kit/place.js'
import { burst } from './parts/burst.js'
import { held, leak } from './parts/held.js'
import { sand } from './parts/sand.js'

// What hangs in the air behind the last wheel: first only dust, then drops, then everything that has ever been
// dropped here.
export const stillness = [
  held('air-1', [119, 139], [84, 94], [...leak(125.5, 83.4, 5), ['bit', 133, 90.4]]),
  held(
    'air-2',
    [140, 159],
    [80, 94],
    [
      ...leak(142.4, 86.2, 6),
      ...leak(148.5, 83.4, 8),
      ['feather', 144.8, 91.6],
      ['spoon', 146.6, 88],
      ['letter', 153.5, 86.5],
      ['letter', 155.8, 89.6],
      ['letter', 157.6, 85],
      ['cup', 152.4, 91.4],
      ['moth', 158.8, 91],
    ],
  ),
  at(177, 96, burst({ id: 'burst' })),
  held(
    'air-3',
    [160, 199],
    [81, 96],
    [
      ['soldier', 164.6, 91],
      ['wheel', 187.2, 85.6],
      ['cog', 189.6, 83.6],
      ['bit', 190.8, 87.2],
      ['cog', 192.6, 90.8],
      ['bit', 184.9, 82.8],
      ['wheel', 195.4, 87.4],
      ['long', 185.8, 88.6],
      ['wide', 188.6, 91.5],
      ['chip', 186.7, 93],
      ['long', 191.6, 93.4],
      ['chip', 193.8, 85.2],
      ['wide', 196.6, 92],
      ['chip', 183.6, 84.6],
      ['chip', 198.2, 89.6],
      ['bit', 168, 86.5],
      ['chip', 170.2, 84.2],
      ['spoon', 173.4, 83.6],
    ],
  ),
  at(209, 92, sand({ id: 'sand' })),
  held(
    'air-4',
    [200, 217],
    [83, 94],
    [
      ['moth', 212.2, 87.6],
      ['moth', 213.4, 89.4],
      ['moth', 215.4, 87.2],
      ['bit', 203.4, 90.4],
      ['feather', 206, 89.5],
    ],
  ),
]
