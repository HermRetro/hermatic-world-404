import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/people.js'
import { mailTable, pigeonholes, sortedLamp, uprightCase } from '../parts/mail.js'
import { mailMouse } from '../parts/mailmouse.js'
import { mailKettle, postcardBoard } from '../parts/pinboard.js'
import { slot } from '../parts/slot.js'
import { people, prints } from '../texts.js'

// 5. No such address. The case of the post office is a map of this world, and it fell over with the house: the
// west is up now and the sky is right. Every letter she brings to its hole is hers to carry.
const words = { ...prints, pim: people.pim }
const armed = (w) => w.gear.has('handheld')
const held = (w) => !!w.found.has('undercroft/pim/met')

const pim = person({
  id: 'pim',
  look: 'pim',
  lines: people.pim,
  face: 1,
  act: 'work',
  at: [{ when: 'pim-points', to: [0, 0], face: -1, act: 'point', up: 0 }],
  says: [
    { line: 'first', first: true, hail: true, once: true },
    { line: 'socket', test: (w) => !armed(w), sets: 'pim-points', keep: false },
    { line: 'handheld', gear: 'handheld', once: true },
    { line: 'table', test: (w) => !w.on(null, 'undercroft/sorted') },
    { line: 'rack', test: held },
    { line: 'secondBag', test: (w) => bag(w, 'osa'), once: true },
    { line: 'thirdBag', test: (w) => bag(w, 'calwyn'), once: true },
    { line: 'nell', test: (w) => bag(w, 'nell'), once: true },
    { line: 'allSent', found: 'sent:nell' },
    { line: 'lesson', when: 'lesson', once: true },
    { line: 'sundial', when: 'sundial', once: true },
    { line: 'stage', when: 'stage', once: true },
    { line: 'statue', when: 'statue', once: true },
    { line: 'foundFour', when: 'four', once: true },
    { line: 'four', when: '!four' },
    { line: 'wait', when: '!four', again: 3 },
    { line: 'doorknob', found: 'odd:undercroft', once: true },
    { line: 'rain', weather: 'rain' },
    { line: 'morning', hour: [5, 10] },
    { line: 'night', hour: [21, 5] },
    ...people.pim.later,
  ],
})

/** Whether a round that begins with this letter is in his bag now. */
function bag(w, who) {
  const left = !w.found.has('letter:' + who) && !w.found.has('sent:' + who)
  const all = [...w.found].filter((name) => name.startsWith('sent:')).length
  return left && all >= { osa: 2, calwyn: 6, nell: 15 }[who]
}

// He lets his arm sink again.
const arm = {
  kind: {
    step(it, w, dt) {
      it.up = w.on(it.land, 'pim-points') ? (it.up ?? 0) + dt : 0
      if (it.up > 3) w.set(it.land, 'pim-points', false)
    },
  },
}

export const post = [
  at(91, 35, { ...pim, dx: -4 }, arm),
  at(92, 35, mailTable({ id: 'post', clerk: 'pim', words, dx: 8 })),
  pigeonholes(at, 92, 24, 'post'),
  at(92, 35, mailMouse({ id: 'mail-mouse', at: 'post', dx: -10 })),
  at(95, 24, sortedLamp({ id: 'post-lamp', sets: 'sorted', dx: 8, dy: -22 })),
  at(96, 35, uprightCase({ dx: -4 })),
  at(104, 35, mailKettle()),
  at(104, 31, postcardBoard({ dx: 10, dy: -2 })),
  at(88, 35, slot({ dx: 6 })),
]
