import { listener } from '../../kit/parts/tapes/listener.js'
import { keyhole } from '../../kit/parts/instruments/index.js'
import { label } from '../../kit/parts/notes/label.js'
import { at } from '../../kit/place.js'
import { barrel } from '../parts/barrel.js'
import { cog } from '../parts/cog.js'
import { gearbox, lid } from '../parts/barreltrain.js'
import { footprints } from '../parts/footprints.js'
import { dancers, doors, earOf, musicalBox } from '../parts/musicalbox.js'
import { train } from '../parts/train.js'
import { labels } from '../texts.js'

// Puzzle 10, Backwards. A box that has heard everything forwards. The barrel under the shop has its tune on it, and
// turns the other way as soon as the wheel in its train sits lower. She cannot be the axle and listen, and whoever
// stands in for her cannot sit down. But there is a hole in the floor, and only a crate in it.
export const backwards = [
  at(180, 75, barrel({ id: 'barrel', by: 'barrel-train', dx: 8 })),
  at(
    165,
    75,
    train({
      id: 'barrel-train',
      h: 100,
      plan: [
        [0, 43, 32, { way: 1 }],
        [71, 73, 16, { name: 'forward' }],
        [71, 13, 16, { name: 'back' }],
      ],
      open: [
        [48, 50],
        [48, 34],
      ],
      bars: [[0, 43, 0, 0]],
      adorn: gearbox,
    }),
  ),
  // Whoever was the axle here before her has also sat down.
  at(168, 75, footprints({ seat: true, bare: true })),
  at(168, 76, lid({ id: 'lid' })),
  at(161, 75, cog({ id: 'wheel-n' })),

  // On a stand over the counter, in the shop.
  at(192, 29, musicalBox({ id: 'musical-box', ear: 'ear' })),
  at(189, 29, earOf(listener({ id: 'ear', tune: 'clockwork/tune-back', form: 'horn', sets: 'played' }))),
  at(192, 29, dancers({ id: 'dancers', by: 'dance' })),
  at(192, 29, doors({ id: 'box-doors', of: 'musical-box' })),
  at(192, 29, keyhole({ id: 'dance-key', sets: 'dance', seconds: 13, up: 1, when: 'played' })),
  at(195, 29, label({ text: labels.musicalBox, look: 'card', width: 90, up: 82 })),
]
