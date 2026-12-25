import { at } from '../../kit/place.js'
import { rings } from '../../kit/parts/instruments/rings.js'
import { square } from '../../kit/parts/squares/square.js'
import { pine } from '../pieces/pine.js'

// 12, The Garden Under Glass. The fork from the mines brings the bell to hum, it lifts by a finger and slides aside,
// and over the pine the rain stops as if it had always known (`leaks` in furniture.js).
export const garden = [
  at(172, 14, pine({ when: 'garden' })),
  at(172, 14, square({ art: 'waterworks-3', roam: 0, trust: 'garden' })),
  at(
    172,
    14,
    rings({ id: 'glass-bell', of: 'glass', ends: 'slides', wide: 48, tall: 48, sets: 'garden' }),
  ),
]
