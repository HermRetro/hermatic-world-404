import { at } from '../../kit/place.js'
import { tube } from '../../kit/parts/rides/index.js'
import { bellows } from '../parts/organ.js'
import { hymnBoard } from '../parts/hymnboard.js'
import { prints } from '../texts.js'

// 10, Four Verses. No pipe can be blown differently from how the whole house stands, so each verse is a state of
// all four rooms. Three of them stand on a board that hung here in the old days, the last is how she found the house.
export const organ = [
  at(119, 35, bellows({ id: 'organ', sets: 'organ' })),
  hymnBoard(prints.hymnBoard, { dx: -2 }).map((it) => at(116, 35, it)),
  // The tallest pipe goes on through the roof. Once the organ has its tune again there is wind in it.
  at(
    123,
    35,
    tube({
      id: 'tallest-pipe',
      to: [
        [0, -4, 2],
        [2, -10, 2],
        [2, -14],
      ],
      when: 'organ',
    }),
  ),
]
