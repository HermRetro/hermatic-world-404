import { at } from '../../kit/place.js'
import { crawlSign, feathers } from '../parts/hints.js'
import { flock } from '../parts/starlings.js'

// 4, Starlings. Where a flock sits on an aerial, whoever hurries under it sends the whole land one programme on
// for as long as the birds are in the air. On the right that is the way up, on the left the way down.
export const starlings = [
  at(
    128,
    35,
    flock({
      id: 'birds-left',
      tall: 192,
      arms: [
        [154, 30, 30],
        [178, 24, 44],
      ],
      under: [125.5, 25, 134, 31],
    }),
  ),
  at(
    153,
    35,
    flock({
      id: 'birds-right',
      tall: 196,
      arms: [
        [150, 60, 26],
        [176, 22, 30],
      ],
      under: [151.7, 25.5, 156, 32.5],
    }),
  ),
  // On the first step of the way up lie feathers, by the way down stands a sign.
  at(146, 33, feathers({ id: 'feathers-right', dx: 8, w: 28, page: 'quiz' })),
  at(130, 27, feathers({ id: 'feathers-left', w: 70, many: 5, page: 'quiz' })),
  at(135, 27, crawlSign({ id: 'crawl-sign', dx: 24 })),
]
