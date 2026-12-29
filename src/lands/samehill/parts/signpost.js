import { still } from '../../kit/paint/decor.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { measure, write } from '../../kit/text/write.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { grass, wood } from '../look/colours.js'
import { touched } from '../puzzles/answer.js'
import { asked, isRight, righted, unrighted } from '../puzzles/as-it-was.js'
import { signs } from '../texts.js'
import { thrice } from './thrice.js'

// The signpost: one arm that says where the road goes, and over it a board with something in small print
// that is never quite the same. Whoever turns the arm sees it go back by itself.
const ink = '#11172f'
const R = Math.round
const S = Math.sin
const tall = 88
const board = { w: 98, h: 21, up: 87 }
const arm = { h: 14, up: 60 }
const turning = 1.5

const stake = still(24, tall + 4, (b, w, h) => {
  b.d(ink, 9, 0, 7, h)
  b.d(wood[2], 10, 1, 5, h)
  b.d(wood[3], 10, 1, 2, h)
  for (let n = 0; n < 12; n++) b.d(wood[1], 12 + b.rnd() * 2, 30 + b.rnd() * 54, 1, 5)
  b.rock(6, h - 1, 5, 5, [ink, grass[1], grass[2], grass[4]])
  b.rock(18, h - 1, 4, 4, [ink, grass[1], grass[2], grass[4]])
})
const print = still(board.w + 4, board.h + 4, (b, w, h) => {
  b.d(ink, 1, 0, w - 2, h - 1)
  b.d(ink, 0, 1, w, h - 3)
  b.d('#a9bacc', 2, 1, w - 4, h - 4)
  b.d('#dfe8dc', 2, 1, w - 4, 1)
  b.d('#62769a', 2, h - 4, w - 4, 1)
  for (const u of [4, w - 6]) b.d(ink, u, 3, 1, 1)
  // It has been out in the fog for long.
  for (let n = 0; n < 9; n++) b.d('#b8c7d4', 6 + b.rnd() * (w - 16), 3 + b.rnd() * (h - 8), 5, 1)
})

const words = measure(signs.west) + 12
/** The arm, turned: `u` 1 points right, -1 left, and in between it is seen from its end. */
function pointer(b, x, y, u) {
  const wide = Math.max(4, R((words + 8) * Math.abs(u)))
  const way = u < 0 ? -1 : 1
  const at = (from, w) => (way > 0 ? x + from : x - from - w)
  const tip = Math.min(8, wide >> 1)
  for (let v = -1; v <= arm.h; v++) {
    const cut = R(Math.abs(v - (arm.h - 1) / 2) * 0.95)
    b.d(ink, at(-8, wide + 9 - Math.min(cut, tip)), y + v, wide + 9 - Math.min(cut, tip), 1)
    if (v < 0 || v === arm.h) continue
    const tone = v < 1 ? wood[4] : v > arm.h - 3 ? wood[2] : wood[3]
    b.d(tone, at(-7, wide + 7 - Math.min(cut, tip)), y + v, wide + 7 - Math.min(cut, tip), 1)
  }
  b.d(ink, x - 1, y + 3, 2, 2)
  if (Math.abs(u) > 0.96)
    write(b, signs.west, x + way * (words / 2 + 1), y + 4, {
      align: 'center',
      color: '#fff3d6',
      shade: ink,
    })
}

// Somebody has painted them on, all of them looking the same way.
const crow = pose(
  ['..KKK...', '.KKKKK..', '.KwKKKbb', 'KKKKKK..', 'KKKKKKK.', '.KKKKKKK', '..KKKKK.', '...b.b..'],
  { foot: 4, colors: { b: '#62769a', w: '#bccbd6', K: '#1b2140' } },
)
const perches = [-34, 30, -12, 12]

/** West or east: `null` once the road is open, when it points both ways. */
export const pointsTo = (it) => {
  if (!it.shown) return null
  if (it.shown === 8) return isRight(it.land, 'arrow') ? 'west' : 'east'
  return it.shown === 5 ? 'east' : 'west'
}

const kind = {
  layer: -3,
  reach: 12,
  sign: { rise: 103 },
  touchedBy: {
    bobbin: true,
    umbrella: true,
    flag(it, w) {
      it.call = w.time
      w.call('crow', it.x, it.y - arm.up, it, 300)
    },
  },
  acceptsTool: (it, w, tool) => tool !== 'flag' || it.hill === 5,
  start(it) {
    it.since = 9
    it.beside = false
  },
  step(it, w, dt) {
    if (it.hill === null) return
    it.since += dt
    mention(it, w, [signs.west, small(it)].filter(Boolean).join('. '))
  },
  prompt: (it) => (it.hill ? 'Turn' : null),
  use(it, w) {
    w.call('creak', it.x, it.y - 54, it, 200)
    // Only in the eighth hill it stays where she turns it.
    if (asked(it)) (pointsTo(it) === 'east' ? righted : unrighted)(it.land, w, 'arrow', it)
    it.since = 0
    touched(it.land, w, it)
    return 'operate'
  },
  paint(it, b, w) {
    if (it.hill === null) return
    const [x, y] = [R(it.x), R(it.y) + 2]
    stake(b.ctx, x, y)
    const to = pointsTo(it)
    const top = y - arm.up
    // Mirrors change the post, not which way the birds fly home.
    if (it.hill === 5 && w.time - it.call < 3) {
      const u = w.reduced ? 0.48 : (w.time - it.call) / 3
      for (let n = 0; n < 3; n++) {
        const p = R(x + u * 152 - 18 * n)
        const q = R(top - 34 - 22 * u + n * 6)
        const v = !w.reduced && (R(u * 20) + n) % 2 ? 2 : -3
        b.line(ink, p - 4, q + v, p, q, 2)
        b.line(ink, p, q, p + 5, q + v, 2)
        b.d('#ffcc87', p + 2, q, 2, 1)
      }
    }
    if (!to) {
      pointer(b, x, top, 1)
      pointer(b, x, top, -1)
      return
    }
    pointer(b, x, top, facing(it, w, to === 'east' ? 1 : -1))
    print(b.ctx, x, y - board.up + board.h)
    const text = small(it)
    write(b, text, x, y - board.up - 1, { align: 'center', font: 'small', color: '#11172f' })
    if (it.hill !== 5) return
    const { circuits = 0, rounds = 0 } = it.land.state
    const many = Math.min(perches.length, Math.max(0, it.round - circuits + rounds))
    for (const dx of perches.slice(0, many)) crow(b, x + dx, y - board.up - 3)
  },
}

// One turn and back: it swings past its place twice before it rests. In the last hill it only goes over.
function facing(it, w, goal) {
  const u = Math.min(1, it.since / turning)
  if (u === 1 || w.reduced) return goal
  if (asked(it)) return -goal * Math.cos(Math.PI * Math.min(1, u * 1.8))
  const away = u < 0.4 ? u / 0.4 : 1 - (u - 0.4) / 0.6
  const settling = u > 0.8 ? 0.06 * S((u - 0.8) * 60) : 0
  return goal * Math.cos(Math.PI * away * away * (3 - 2 * away)) + settling
}

const small = (it) => (it.shown ? (it.round % 2 ? signs.postAgain : signs.post)[it.shown - 1] : '')

export const signpost = thrice('signpost', 112, 27, { kind, era: 'now', w: 20, h: 60 })
