import { act } from '../../kit/stance.js'
import { at } from '../../kit/place.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { sight } from '../fold.js'
import { people } from '../texts.js'
import { touched } from '../puzzles/answer.js'
import { seat } from './bench-art.js'
import { thing } from './find.js'
import { placeIn } from './thrice.js'

// A crow. It sits on the outstretched bracket of the lamp in every hill and minds its own business. Whoever comes round for the third time
// finds it beside what matters there: it looks at that, and then at her. Spoken to it says what a crow says.
// Spoken to again it looks at something behind her, where there is nothing.
const size = 16
const R = Math.round
const colors = { K: '#1b2140', k: '#34405f', w: '#fff3bb', b: '#8ea3bd', f: '#4d6078' }
const upright = pose(
  [
    '...KKK....',
    '..KKwKbbb.',
    '..KKKKK...',
    '.KKKKK....',
    'KKkKKKK...',
    'KkkkKKK...',
    'KKkKKK....',
    'KKKKK.....',
    'KK.f.f....',
  ],
  { foot: 4, colors },
)
const calling = pose(
  [
    '....KKKbb.',
    '...KKwKK..',
    '..KKKKKbb.',
    '.KKKKK....',
    'KKkKKKK...',
    'KkkkKKK...',
    'KKkKKK....',
    'KKKKK.....',
    'KK.f.f....',
  ],
  { foot: 4, colors },
)
const bent = pose(
  ['...KKK....', '.KKkKKK...', 'KKkkKKKKK.', 'KKKKKKKwK.', 'KKKKK.KKKb', 'K..f.f..bb', '...f.f...b'],
  { foot: 4, colors },
)
const wings = [
  ['KK......KK', '.KKK..KKK.', '..KKKKKKbb', '...KKKK...'],
  ['..........', '...KKKKKbb', '.KKKKKK...', 'KK....KK..'],
].map((rows) => pose(rows, { foot: 5, colors }))
const [shy, flight] = [3.5 * size, 2.4]
/** So high over the crest its feet are on the lamp. */
const lamp = 54

// Where it sits: the floor below it, how high above that, and whether it looks down at something.
const middle = (land, col) => land.left + (placeIn(land.kept.hill, col) + 0.5) * size
const crest = (land) => land.top + 20 * size
const places = {
  lamp: (land) => ({ x: middle(land, 148), y: crest(land), up: lamp }),
  cup: (land) => ({ x: land.left + 140.7 * size, y: crest(land), up: seat, looks: true }),
  // The lowest bough of the tall tree, from where one goes on up.
  bough: (land) => ({ x: land.left + 131.6 * size, y: land.top + 17 * size, up: 0, looks: false }),
  // On the back of what follows her.
  bench: (land) => {
    const it = thing(land, 'bench')
    return { x: it.x, y: it.y, up: seat + 13, looks: false }
  },
}
/** What matters in a hill, for whoever has been round it often enough. The arrow has crows of its own. */
const helps = { 1: 'cup', 2: 'lamp', 3: 'bough', 4: 'bench', 7: 'cup' }
const enough = (hill) => (hill === 1 ? 2 : 3)
const placeFor = ({ kept, state }) =>
  kept.hill === 5
    ? null
    : helps[kept.hill] && (state.rounds ?? 0) >= enough(kept.hill)
      ? helps[kept.hill]
      : 'lamp'

const says = 1.1
const kind = {
  always: true,
  layer: 1,
  // Stand under the bracket to answer. The post is for the lamp.
  reach: 6,
  touchedBy: { flag: true },
  toolPoint(it) {
    if (it.perch && it.left === null) return { x: it.x, y: it.y - it.up - 3 }
  },
  start: (it) => Object.assign(it, { perch: null, round: null, left: null, up: 0, since: -9, times: 0 }),
  step(it, w) {
    const { land } = it
    const h = w.hero
    const round = placeFor(land) + ' ' + land.kept.hill
    if (it.round !== round) {
      // It never lets itself be seen on the way.
      if (it.round !== null && Math.abs(h.x - middle(land, 140)) < sight) return
      it.round = round
      it.perch = placeFor(land)
      it.left = null
      it.times = 0
      if (it.perch) Object.assign(it, places[it.perch](land))
      return
    }
    if (!it.perch) return
    if (it.perch === 'bench') Object.assign(it, places.bench(land))
    if (it.left !== null) return
    if (it.times) mention(it, w, people.crow.first)
    // On the lamp it is out of her reach, and anywhere else it is careful.
    if (it.up === lamp || it.perch === 'bough') return
    if (Math.abs(h.x - it.x) > shy || Math.abs(h.y - it.y) > 60) return
    if (it.perch === 'bench' && Math.abs(h.x - it.x) > size * 1.5) return
    it.left = w.time
    w.call('crow', it.x, it.y - it.up - 6, it, 220)
  },
  prompt: (it, w) =>
    it.perch && it.left === null && w.time - it.since > says && !w.carried ? 'Talk' : null,
  use(it, w, h) {
    it.since = w.time
    it.times++
    if (it.times % 2) {
      w.call('crow', it.x, it.y - it.up - 6, it, 260)
      w.say(people.crow.first, it, { murmur: true })
    } else {
      // Whatever it sees there, she cannot find it either.
      h.dir = -h.dir
      act(h, 'startle')
      w.noise('rustle', h.x + h.dir * 60, h.y - 10, { volume: 0.4 })
    }
    touched(it.land, w, it)
    return 'talk'
  },
  paint(it, b, w, t) {
    if (!it.perch) return
    const [x, y] = [R(it.x), R(it.y - it.up)]
    if (it.left !== null) {
      const u = w.time - it.left
      if (u > flight || w.reduced) return
      const [p, q] = [x - 70 * u - 30 * u * u, y - 8 - 46 * u + 5 * Math.sin(u * 6)]
      return wings[Math.floor(u * 7) % 2](b, R(p), R(q), -1)
    }
    const { hero } = w
    const near = Math.abs(hero.x - x) < 7 * size
    const way = Math.sign(hero.x - x) || 1
    const age = w.time - it.since
    if (it.times % 2 && age < 0.5) return calling(b, x, y, way)
    // From time to time it looks round, and once she is near it looks only at her.
    if (it.looks && !near && t % 5 < 3.4) return bent(b, x, y, -1)
    upright(b, x, y, near ? way : t % 7 < 4 ? -1 : 1)
  },
}

export const crow = at(148, 19, { kind, id: 'crow', w: 10, h: 10 })
