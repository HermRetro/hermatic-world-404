import { breath } from './being.js'
import { blinks } from './manners.js'
import { footingAt, cast, hull, limb, pose, sided } from './art.js'
import { stroller, go, plain } from './stroller.js'
import { face } from '../../steer.js'
import { ink } from '../../../../art/brush.js'

// How far behind her it stays, and how long its feet go on after hers.
const behind = 48
const late = 0.5

const coat = ['#fff5d9', '#e6d3bd', '#c5b6b1', '#857d96']
const trunk = cast(32, 18, 15, (d, dye) => {
  const fur = dye.coat ?? coat
  hull(
    d,
    [
      [-12, -12, -6],
      [-7, -13, -4],
      [0, -12, -4],
      [8, -14, -4],
      [12, -12, -7],
    ],
    fur,
  )
  // A few locks at the chest and haunch leave daylight between the paws.
  for (const u of [-9, -6, -1, 5, 8]) {
    d(fur[2], u, -6, 2, 2)
    d(fur[1], u, -7, 1, 3)
  }
  d(fur[0], -8, -12, 4)
  d(fur[0], 6, -13, 3)
})
const head = [
  [
    '...KKKKKK.....',
    '..KwwwwwwK....',
    '.KsKwwwwwwK...',
    'KssKwwKwwwwKK.',
    'KsgKwwKwwwwwKK',
    'KsgKwwwwCCCCKK',
    'KgK.KwwsCCCCK.',
    '.K..KsKKKKKK..',
    '.....KsssK....',
    '......KKK.....',
  ],
  [
    '...KKKKKK.....',
    '..KwwwwwwK....',
    '.KsKwwwwwwK...',
    'KssKwwKwwwwKK.',
    'KsgKwwKwwwwwKK',
    'KsgKwwwwCCCCKK',
    'KgK.KwwssKKKK.',
    '.K..KsKKrrK...',
    '.....KssrrK...',
    '......KKKK....',
  ],
].map((rows) => pose(rows, { foot: 6 }))
// The head on one side: there must be something about her.
const tilted = pose(
  [
    '......KKKKK...',
    '....KKwwwwwK..',
    '.KKKwwwwwwwwK.',
    'KsssKwwKwwwwK.',
    'KssgKwwKwwCCKK',
    '.KKKwwwwwCCCCK',
    '...KwwwwwwwwKK',
    '...KKwwsswwwK.',
    '....KsKKKKKK..',
    '.....KKK......',
  ],
  { foot: 6 },
)

const sitting = cast(32, 22, 15, (d, dye) => {
  const fur = dye.coat ?? coat
  hull(
    d,
    [
      [-12, -9, -3],
      [-7, -12, -3],
      [0, -14, -5],
      [8, -17, -6],
      [12, -15, -9],
    ],
    fur,
  )
  d(fur[0], 3, -14, 5)
  d(fur[2], -6, -5, 4)
  d(fur[1], -7, -7, 4, 2)
})

const kind = stroller('dog', {
  pace: 40,
  run: 110,
  acts: 1.8,
  hum: () => 'dog',
  start(it) {
    it.slow = 0
    it.sits = false
  },
  leads(it, w, dt) {
    const h = w.hero
    if (!it.follows || Math.abs(h.y - it.y) > 80 || Math.abs(h.x - it.homeX) > it.range) return false
    const gap = Math.abs(h.x - it.x)
    if (gap > it.sees) return false
    const walks = Math.abs(h.vx) > 12
    it.slow = walks ? late : Math.max(0, it.slow - dt)
    it.sits = !walks && it.slow <= 0
    if (w.quiet === 1) return false
    if (gap > behind + 60 || (gap > behind && it.slow > 0)) {
      it.sits = false
      go(it, w, h.x + Math.sign(it.x - h.x) * behind, gap > behind + 30 ? 175 : 120, dt)
    } else face(it, h.x)
    return true
  },
  paint(it, b, w, t) {
    const { x, y, dir } = it
    const d = sided(b, x, y, dir)
    const h = w.hero
    const fur = it.dye?.coat ?? coat
    const sits = !it.pace && (it.sits || it.seated || it.mood === 'act')
    const lies = it.dreams
    // Whoever turns round to it gets the tilted head and the tail.
    const met = !it.pace && it.gap < 150 && (h.x - it.x) * h.dir < 0
    const a = it.gait * 0.16
    const bob = it.pace && !w.reduced ? Math.round(Math.abs(Math.sin(a)) * 1.6) : 0
    const wag = w.reduced ? 0 : Math.round(Math.sin(t * (met ? 13 : it.pace ? 8 : 3)) * (met ? 3 : 1.4))
    const low = lies ? 5 : sits ? 3 : 0
    limb(
      d,
      fur[0],
      -13,
      -11 + low - bob,
      -17 + (wag > 0 ? 1 : 0),
      (lies ? -12 : -18) + low - bob + Math.abs(wag),
      3,
      1,
    )
    if (!lies) {
      for (const [n, u] of [-10, 10, -6, 6].entries()) {
        if (sits && u < 0) continue
        const phase = a + (n === 1 || n === 2 ? Math.PI : 0)
        const paw = u + (it.pace ? Math.round(Math.sin(phase) * 3) : 0)
        const sole = footingAt(it, paw) - (it.pace ? Math.max(0, Math.round(2 * Math.cos(phase))) : 0)
        limb(d, n < 2 ? fur[2] : fur[1], u, -8 - bob, paw, sole - 3, 2, 1)
        d(ink, paw - 1, sole - 3, 5, 3)
        d(n < 2 ? fur[2] : fur[0], paw, sole - 2, 3)
      }
    }
    if (sits && !lies) {
      sitting(b, x, y + 2, dir, it.dye)
      limb(d, fur[2], -9, -5, -5, -4, 3, 1)
      d(fur[1], -9, -5, 4)
      d(fur[0], -4, -3, 2)
    } else {
      const lift = it.pace || lies ? 0 : breath(it, w, t)
      trunk(b, x, y + (lies ? 3 : 0) - bob - lift, dir, it.dye)
      if (lies) {
        d(ink, -10, -3, 22, 3)
        d(fur[2], -9, -2, 19)
        d(fur[0], 5, -2, 5)
      }
    }
    if (it.collar) {
      const v = lies ? -9 : -12 - bob
      d(ink, 8, v, 3, 6)
      d(it.collar, 8, v, 2, 5)
      d('#ffcf70', 9, v + 4, 2, 2)
    }
    const pants = it.pace > 60 || (sits && t % 9 > 6)
    const draw = met && !lies ? tilted : head[pants ? 1 : 0]
    const [u, v] = lies ? [15, 0] : [13, -8 + (sits ? -2 : 0) - bob]
    draw(b, x + dir * u, y + v, dir, it.dye)
    const eye = u + Number(draw === tilted)
    if (blinks(it, t)) {
      d(fur[0], eye, v - 7, 1, 2)
      d(ink, eye, v - 5, 2)
    } else d(ink, eye + 1, v - 6)
  },
})
/**
 * A shaggy dog. With `follows: true` it walks 48 pixels behind her and stops half a second after she does, as
 * far as `range` from home and as long as she is within `sees`. If she turns round to it, it holds its head on
 * one side. Another dog has its own `dye`: letters for its head and `coat`, four tones, for the rest.
 */
export const dog = (options = {}) => ({
  kind,
  ...plain,
  w: 26,
  h: 18,
  range: 60,
  sees: 260,
  shy: 0,
  ...options,
})
