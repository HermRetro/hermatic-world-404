import { keyhole } from '../../kit/parts/instruments/keyhole.js'
import { at } from '../../kit/place.js'
import { dancers, kiosk } from '../parts/kiosk.js'
import { overheard } from '../parts/overheard.js'
import { inHisBack, laneLamp, tinMan } from '../parts/tinman.js'
import { forecasts } from '../texts.js'

// 14. The tin man. He would light the lane from his shop to the kiosk, but he goes home from anything in his way, and
// what stands in his way is what brought her down: the mail lift. She sends it up with nobody on it.

// Under a clear sky and under one with falling stars the same report is read. Every third time it snows, it snows up.
const report = (w, turn) => {
  const now = { storm: 'rain', stars: 'clear' }[w.weather()] ?? w.weather()
  return now === 'snow' && turn % 3 === 2 ? forecasts.snowUp : (forecasts[now] ?? forecasts.clear)
}

const lamp = (id, up) => laneLamp({ id, when: 'tin', dy: -up })

export const tinman = [
  at(118, 55, lamp('lane-1', 29)),
  at(108, 55, lamp('lane-2', 29)),
  at(95, 55, lamp('lane-3', 49)),
  at(90, 55, lamp('lane-4', 49)),
  at(
    124,
    55,
    tinMan({
      id: 'tin-man',
      sets: 'tin',
      spring: 'tin-spring',
      lamps: ['lane-1', 'lane-2', 'lane-3', 'lane-4'],
      era: 'now',
    }),
    keyhole({
      id: 'tin-key',
      on: 'tin-man',
      at: inHisBack,
      sets: 'tin-spring',
      seconds: 44,
      again: false,
      when: '!tin',
      era: 'now',
    }),
  ),
  // The same hole in the post of a booth nobody looks at, until there is a lamp over it.
  at(90, 55, kiosk({ id: 'kiosk', when: 'tin', plays: 'waltz', era: 'now' })),
  // Once the mast of Dead Air sends, the gramophone is a wireless between two waltzes.
  at(
    90,
    55,
    overheard({
      says: report,
      when: ['tin', 'deadair/carrier', '!waltz'],
      near: [110, 60],
      up: 34,
      era: 'now',
    }),
  ),
  at(
    92,
    55,
    keyhole({ id: 'kiosk-key', when: 'tin', sets: 'waltz', seconds: 41, up: 12, dx: -5, era: 'now' }),
  ),
  at(
    80,
    55,
    dancers({
      when: 'waltz',
      dx: -8,
      panes: [[107, 50], [137, 50], [214, 50], [36, 50], [214, 90], [36, 90]], // prettier-ignore
      era: 'now',
    }),
  ),
]
