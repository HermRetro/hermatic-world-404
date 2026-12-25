import { cream, ink } from '../../../../art/brush.js'
import { dyes, pattern } from '../../../kit/parts/folk/figure.js'
import { aged } from './greys.js'

// The hats of twelve people who came to look at a ship. Each is worn, thrown, and in the end left on a chair, so it
// is drawn by itself: the middle of its brim lies on 0, 0.
const straw = [
  '....KKKKKKKKK....',
  '...KYYYYYYYGGK...',
  '...KrrrrrrrrRK...',
  '.KKKKKKKKKKKKKKK.',
  'KYYYYYYYYYYGGGGGK',
  '.KKKKKKKKKKKKKKK.',
]
const topper = [
  '....KKKKKKKKK....',
  '...KVggVVPPPPK...',
  '...KVgVVVPPPPK...',
  '...KVgVVVPPPPK...',
  '...KVgVVVPPPPK...',
  '...KrrrrrrrrRK...',
  '.KKKKKKKKKKKKKKK.',
  'KVggVVVVVPPPPPPPK',
  '.KKKKKKKKKKKKKKK.',
]
const bowler = [
  '.....KKKKKKK.....',
  '...KKLLLLBBBKK...',
  '...KLoLLLBBBBK...',
  '..KLoLLLLBBBBBK..',
  '.KKKKKKKKKKKKKKK.',
  'KLLLLLLLBBBBBBBBK',
  '.KKKKKKKKKKKKKKK.',
]
const cap = [
  '.....KKKKKKKK....',
  '...KKTTTTTtttKK..',
  '..KTTTTTTTttttK..',
  '..KKKKKKKKKKKKKKK',
  '.........KttttttK',
  '..........KKKKKK.',
]
const feathered = [
  '...KKK...........',
  '..KMMTKK.........',
  '..KMTTTTKKKKK....',
  '...KKTTKrrrRRK...',
  '.KKKKKKKKKKKKKKK.',
  'KrrrrrrrrRRRRRRRK',
  '.KKKKKKKKKKKKKKK.',
]
const knitted = [
  '.......KKK.......',
  '......KwwCK......',
  '....KKKKKKKKK....',
  '...KooooooLLLK...',
  '..KowowowowLwLK..',
  '..KoooooooLLLLK..',
  '..KwwwwwwCCCCCK..',
  '..KKKKKKKKKKKKK..',
]
const shapes = [straw, topper, feathered, cap, bowler, knitted]
const old = Object.fromEntries(Object.entries(dyes).map(([key, color]) => [key, aged(color)]))
const [now, then] = [{}, old].map((colors) =>
  shapes.map((rows) => pattern(-8, -rows.length, rows, colors)),
)

/** The hat of one of the twelve; the one that stays first is the straw hat, which is seen from afar. */
export function hat(b, n, x, y, past = false) {
  const cut = (n + 4) % shapes.length
  const drawings = past ? then : now
  drawings[cut](b, x, y)
  // Of two that are cut alike, the later one has another ribbon.
  if (n < shapes.length) return
  const ribbon = n % 2 ? cream : '#4a9392'
  b.d(past ? aged(ribbon) : ribbon, x - (cut < 3 ? 4 : 5), y - (cut === 5 ? 3 : 4), 9, 1)
}

/** A folding chair that looks towards the ship. Its seat lies `seat` pixels over the ground. */
export const seat = 9
export function chair(b, x, y, past = false) {
  const [dark, wood, light] = ['#5b2f45', '#9f514b', '#ed965b'].map((one) => (past ? aged(one) : one))
  // The back leans away, its foot is the front leg.
  b.line(ink, x - 7, y - 21, x + 4, y - 2, 3)
  b.line(ink, x + 4, y - seat, x - 6, y - 2, 3)
  b.line(dark, x + 5, y - seat, x - 5, y - 1)
  b.line(wood, x - 6, y - 20, x + 5, y - 1)
  b.d(ink, x - 8, y - 23, 5, 8)
  b.d(wood, x - 7, y - 22, 3, 6)
  b.d(light, x - 7, y - 22, 1, 6)
  b.d(ink, x - 5, y - seat - 2, 13, 4)
  b.d(wood, x - 4, y - seat - 1, 11, 2)
  b.d(light, x - 4, y - seat - 1, 11, 1)
}
