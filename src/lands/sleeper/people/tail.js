import { at } from '../../kit/place.js'
import { inspector } from '../parts/inspector.js'
import { people as says } from '../texts.js'

// ---- The Guard's Van

const his = says.inspector
const owl = inspector({
  id: 'inspector',
  lines: his,
  says: [
    { line: 'first', first: true, hail: true },
    { line: 'punch', found: 'odd:sleeper', once: true },
    { line: 'returnTicket', when: 'ticket', once: true, sets: 'colleague' },
    { line: 'cursor', when: 'cursor', once: true },
    { line: 'arrival', when: 'arrival' },
    { line: 'lantern', carrying: 'lantern', when: '!nap' },
    { line: 'lamp', when: ['barrier', '!nap'], hour: [19, 6] },
    { line: 'count', when: 'barrier' },
    { line: 'again', when: '!barrier' },
    { line: 'four', when: 'barrier', again: 2 },
    { line: 'driver', when: 'barrier' },
    { line: 'night', hour: [22, 5] },
    { say: his.rain, test: (w, it) => !it.land.kept.dry },
    ...his.later,
  ],
})

export const van = [at(23, 27, owl)]
