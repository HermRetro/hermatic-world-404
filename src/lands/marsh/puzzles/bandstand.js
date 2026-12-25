import { at } from '../../kit/place.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { music, musician } from '../parts/bandstand.js'
import { prints } from '../texts.js'
import { lowTide } from './frogs.js'

// Through the handheld: the band of Frog Hall, three gentlemen exactly where Small, Middle and Big sit, the
// sheet they play from, and what they can be asked for. They stand in the grass, since whoever looks through
// the handheld takes no step up.
export const bandstand = [
  at(313, 27, musician({ id: 'piccolo', size: 0, note: 4, song: lowTide })),
  at(307, 27, musician({ id: 'horn', size: 1, note: 2, song: lowTide })),
  at(301, 27, musician({ id: 'tuba', size: 2, note: 0, song: lowTide })),
  at(310, 27, music({ text: prints.lowTide, song: lowTide })),
  at(317, 27, { ...sign({ id: 'poster', text: prints.poster, width: 72 }), era: 'then' }),
]
