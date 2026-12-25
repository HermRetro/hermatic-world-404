import { at } from '../../kit/place.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'
import { armchair } from '../parts/armchair.js'
import { boots } from '../parts/boots.js'
import { bowler, inBowler } from '../parts/bowler.js'
import { hiding } from '../parts/hiding.js'
import { only } from '../parts/only.js'
import { piano } from '../parts/piano.js'
import { seat } from '../parts/seat.js'
import { springs } from '../parts/springs.js'

// The loose squares of the train and what each of them mends. The second one is in the ice of the Cold Van
// (`parts/thaw.js`).
const col = (n) => 6960 + n * 16
const row = (n) => -2236 + n * 16
const rackHat = 'hat-rack'

// Before compartment 2 nobody but her makes that little noise.
const beside = (w, it) => Math.abs(w.hero.x - it.homeX) < 76 && Math.abs(w.hero.y - it.homeY) < 30

export const squares = [
  // Under a hat that lies too high, and the back of the bench below it.
  at(60, 27, only(square({ art: 'sleeper-1', roam: 0, tame: true, when: rackHat }))),
  at(
    60,
    27,
    hiding({
      id: 'rack-hat',
      sets: rackHat,
      edge: col(55) + 8,
      to: col(52) + 6,
      floor: row(34) - 17,
    }),
  ),
  at(53, 33, springs({ id: 'spring-bench' })),
  at(53, 32, hole({ art: 'sleeper-1', view: 'room', layer: -4 })),
  // The key that is missing on the gallery of the Dining Car.
  at(222, 26, piano()),
  at(222, 26, hole({ art: 'sleeper-2', view: 'stars' })),
  // Fog, in somebody's left boot.
  at(253, 32, square({ art: 'sleeper-3', roam: 0, trust: beside })),
  at(253, 33, boots({ dx: 8 })),
  // On the rails, in a bowler, once round with the country.
  at(142, 37, square({ art: 'sleeper-4', place: inBowler, trust: 'hat-caught', tame: true })),
  at(142, 37, only(bowler())),
  // The chair Miss Marten leaves to whoever has mended it.
  at(215, 33, armchair()),
  at(215, 32, hole({ art: 'clockwork-3', view: 'page' })),
  at(215, 33, only(seat({ id: 'good-chair', high: 17, sighs: true, when: 'home:clockwork-3' }))),
]
