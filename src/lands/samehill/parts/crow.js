import { at } from '../../kit/place.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { sight } from '../fold.js'
import { seat } from './bench-art.js'

// A crow. In the first hill it sits on the lamp, and whoever comes round for the third time without having
// done anything finds it beside the cup: it looks into it, and then at her.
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
const bent = pose(
  ['...KKK....', '.KKkKKK...', 'KKkkKKKKK.', 'KKKKKKKwK.', 'KKKKK.KKKb', 'K..f.f..bb', '...f.f...b'],
  { foot: 4, colors },
)
const wings = [
  ['KK......KK', '.KKK..KKK.', '..KKKKKKbb', '...KKKK...'],
  ['..........', '...KKKKKbb', '.KKKKKK...', 'KK....KK..'],
].map((rows) => pose(rows, { foot: 5, colors }))
const [shy, flight] = [3.5 * size, 2.4]

const places = {
  lamp: (land) => ({ x: land.left + 146.5 * size, y: land.top + 20 * size - 65 }),
  cup: (land) => ({ x: land.left + 140.7 * size, y: land.top + 20 * size - seat }),
}

const kind = {
  always: true,
  layer: 1,
  start: (it) => Object.assign(it, { perch: null, round: -1, left: null, fromX: 0, fromY: 0 }),
  step(it, w) {
    const { kept, state } = it.land
    const h = w.hero
    const round = kept.hill === 1 ? (state.rounds ?? 0) : -1
    if (it.round !== round) {
      const crest = places.cup(it.land).x
      if (Math.abs(h.x - crest) < sight && it.round >= 0) return
      it.round = round
      it.perch = round < 0 ? null : round < 2 ? 'lamp' : 'cup'
      it.left = null
      if (it.perch) Object.assign(it, places[it.perch](it.land))
      return
    }
    if (it.perch !== 'cup' || it.left !== null) return
    if (Math.abs(h.x - it.x) > shy || Math.abs(h.y - it.y) > 60) return
    it.left = w.time
    w.call('crow', it.x, it.y - 6, it, 220)
  },
  paint(it, b, w, t) {
    if (!it.perch) return
    const [x, y] = [R(it.x), R(it.y)]
    if (it.left !== null) {
      const u = w.time - it.left
      if (u > flight || w.reduced) return
      const [p, q] = [x - 70 * u - 30 * u * u, y - 8 - 46 * u + 5 * Math.sin(u * 6)]
      return wings[Math.floor(u * 7) % 2](b, R(p), R(q), -1)
    }
    const near = Math.abs(w.hero.x - x) < 7 * size
    // From time to time it looks round, and once she is near it looks only at her.
    if (it.perch === 'cup' && !near && t % 5 < 3.4) return bent(b, x, y, -1)
    upright(b, x, y, near ? Math.sign(w.hero.x - x) || 1 : t % 7 < 4 ? -1 : 1)
  },
}

export const crow = at(146, 19, { kind, id: 'crow', w: 10, h: 10 })
