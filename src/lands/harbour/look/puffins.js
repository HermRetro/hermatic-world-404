import { ink } from '../../../art/brush.js'
import { pose, sided } from '../../kit/parts/creatures/art.js'
import { write } from '../../kit/text/write.js'

// The puffins of the crews. Each wears an orange scarf and takes everything literally.
const colors = { S: '#e17c50', s: '#c5b6b1', F: '#ffcc87', D: '#b5533f' }
const drawing = (rows, foot = 6) => pose(rows, { foot, colors })

const looks = {
  // Looks straight ahead.
  stand: drawing([
    '...KKKKK....',
    '..KNNNNNK...',
    '.KNwwwwNK...',
    '.KNwKwwoGKK.',
    '.KNwwwwoGrrK',
    '.KNNwwwoGrK.',
    '.KSSSSSSKK..',
    '.KNDSSSSK...',
    'KNNNKwwwwK..',
    'KNNNNKwwwK..',
    'KNPNNKwwwK..',
    'KNPNKwwwwK..',
    '.KNNKwwwK...',
    '..KNNwwK....',
    '..KKKKKK....',
  ]),
  // Looks up into the rigging.
  up: drawing([
    '......KKKK..',
    '...KKKoGrrK.',
    '..KNwwwoGrK.',
    '.KNwwKwwoK..',
    '.KNwwwwwNK..',
    '.KNNwwwNK...',
    '.KSSSSSSK...',
    '.KNDSSSSK...',
    'KNNNKwwwwK..',
    'KNNNNKwwwK..',
    'KNPNNKwwwK..',
    'KNPNKwwwwK..',
    '.KNNKwwwK...',
    '..KNNwwK....',
    '..KKKKKK....',
  ]),
  // Its head on one side.
  tilt: drawing([
    '....KKKK....',
    '..KKNNNNK...',
    '.KNwwwNNNK..',
    '.KwwKwwwNK..',
    '.KoowwwwNK..',
    'KrGGowwNK...',
    '.KrrKSSSSK..',
    '..KKDSSSSK..',
    'KNNNKwwwwK..',
    'KNNNNKwwwK..',
    'KNPNNKwwwK..',
    'KNPNKwwwwK..',
    '.KNNKwwwK...',
    '..KNNwwK....',
    '..KKKKKK....',
  ]),
  // Both wings up, for applause and for hauling.
  wings: drawing(
    [
      '......KKKKK......',
      '.....KNNNNNK.....',
      '.KK.KNwwwwNK..KK.',
      'KNNKKNwKwwoGKKNNK',
      'KNNNKNwwwwoGrrKNK',
      '.KNNKNNwwwoGrKNNK',
      '.KNNKSSSSSSKKNNK.',
      '..KNNDSSSSSKNNK..',
      '...KNNwwwwwNNK...',
      '....KNwwwwwNK....',
      '.....KwwwwwK.....',
      '.....KwwwwwK.....',
      '.....KwwwwK......',
      '......KwwK.......',
      '......KKKK.......',
    ],
    8,
  ),
  // One wing says where.
  point: drawing(
    [
      '...KKKKK........',
      '..KNNNNNK.......',
      '.KNwwwwNK.......',
      '.KNwKwwoGKK.....',
      '.KNwwwwoGrrK....',
      '.KNNwwwoGrK.....',
      '.KSSSSSSKKKKKKK.',
      '.KNDSSSKNNNNNNNK',
      '.KwwwwwKKNNNNKK.',
      '.KwwwwwwKKKKK...',
      '.KwwwwwwK.......',
      '.KwwwwwwK.......',
      '..KwwwwK........',
      '..KNwwwK........',
      '..KKKKKK........',
    ],
    5,
  ),
  // On its back, feet in the air.
  laugh: drawing(
    [
      '......oK..oK....',
      '......KoK.KoK...',
      '.....KoK.KoK....',
      '...KKKKKKKKK....',
      '..KwwwwwwwwwKKK.',
      '.KwwwwwwwwSSwwNK',
      'KNwwwwwwwSSwKwNK',
      'KNNNNNNNNSDwwwoK',
      '.KKNNNNNNKKNoGGK',
      '...KKKKKKK.KKrK.',
    ],
    8,
  ),
  // Lets a noise pass over it.
  flat: drawing(
    [
      '..........KKKKK...',
      '...KKKKKSSNNNNNK..',
      '.KKNNNNNSSNwwwoGKK',
      'KNNNPPNNSSwwKwoGrK',
      'KKNNNNwwSSwwwwoGK.',
      '..KKKKKKKKKKKKKK..',
    ],
    8,
  ),
  // Asleep on its feet, which are under it: the beak in the scarf.
  sleep: drawing([
    '...KKKKK....',
    '..KNNNNNK...',
    '.KNwwwwNK...',
    '.KNwwwwwK...',
    '.KNKKKwoGK..',
    '.KNwwwoGrrK.',
    '.KSSSSSKKrK.',
    'KNDSSSSSKK..',
    'KNNNKwwwwK..',
    'KNPNNKwwwwK.',
    'KNPNNKwwwwK.',
    '.KNNKwwwwK..',
    '..KKKKKKKK..',
  ]),
}

/**
 * `mood` is one of the drawings above, `step` lifts a foot, `hop` the whole bird. `dye` for other scarves, `sits` hides its
 * feet, `vest` is a waistcoat.
 * @param {string} [mood]
 * @param {{ step?: number, hop?: number, dye?: any, sits?: boolean, vest?: boolean }} [more]
 */
export function puffin(b, x, y, dir, mood = 'stand', more = {}) {
  const { step = 0, hop = 0, dye, sits = false, vest = false } = more
  const lying = sits || mood === 'laugh' || mood === 'flat' || mood === 'sleep'
  if (!lying) {
    const d = sided(b, x, y - hop, dir)
    for (const [n, u] of [-2, 1].entries()) {
      const lift = step === n + 1 ? 2 : 0
      d(ink, u - 1, -3 - lift, 5, 4)
      d('#efa855', u, -3 - lift, 1, 2)
      d('#efa855', u, -1 - lift, 3, 1)
    }
  }
  looks[mood](b, x, y - hop - (lying ? 0 : 2), dir, dye)
  if (vest && !lying && mood !== 'point') waistcoat(b, x, y - hop, dir)
}

/** The one at the Crown has dressed for it. */
function waistcoat(b, x, y, dir) {
  const d = sided(b, x, y, dir)
  d('#7a3344', 0, -9, 3, 6)
  d('#b5533f', 0, -9, 1, 6)
  for (const v of [-8, -5]) d('#ffcc87', 2, v, 1, 1)
}

/** Asleep, with letters rising from it, and at night in a cap. */
export function asleep(b, x, y, dir, t, { cap = false, dye = undefined } = {}) {
  puffin(b, x, y + (Math.sin(t * 1.4) > 0.4 ? 1 : 0), dir, 'sleep', { dye })
  const d = sided(b, x, y, dir)
  if (cap) {
    d(ink, -5, -15, 9, 4)
    d('#6fa9bd', -4, -14, 7, 2)
    d(ink, -8, -13, 4, 5)
    d('#6fa9bd', -7, -12, 2, 2)
    d('#ead9b4', -7, -10, 2, 2)
  }
  for (let n = 0; n < 2; n++) {
    const k = (t * 0.25 + n / 2) % 1
    write(b, 'z', x + dir * (6 + k * 7), y - 17 - k * 12, {
      font: k > 0.5 ? 'plain' : 'small',
      color: '#a9a3c4',
    })
  }
}

/** What a puffin holds to its eye, looking the way it looks. */
export function telescope(b, x, y, dir) {
  const d = sided(b, x, y, dir)
  d(ink, 3, -15, 14, 5)
  d('#c9744c', 4, -14, 5, 3)
  d('#ef9954', 9, -14, 4, 3)
  d('#ffcc87', 13, -14, 3, 3)
}

/** The crew's own stick with its little NOT, `rise` from 0 to 1. */
export function refusal(b, x, y, way, rise, t) {
  const top = Math.round(y - 12 - 22 * rise)
  b.d(ink, x - 1, top - 1, 3, y - top + 1)
  b.d('#c57351', x, top, 1, y - top)
  for (let u = 0; u < 22; u++) {
    const v = top + 1 + Math.round(u * 0.12 + Math.sin(u * 0.35 - t * 4) * Math.min(1, u * 0.1))
    const tall = Math.max(1, Math.round(7 - u * 0.27))
    const X = x + way * (u + 1)
    b.d(ink, X, v - 1, 1, tall + 2)
    b.d(Math.floor(u / 4) % 2 ? '#ead9b4' : '#141a36', X, v, 1, tall)
  }
}
