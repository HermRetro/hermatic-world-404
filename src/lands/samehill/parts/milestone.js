import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { write } from '../../kit/text/write.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { fog, grass } from '../look/colours.js'
import { touched } from '../puzzles/answer.js'
import { become, last } from '../fold.js'
import { carve } from '../puzzles/eighth.js'
import { signs } from '../texts.js'
import { deed, thrice } from './thrice.js'

// The stone in the dip with the number of the hill on it. In the fifth hill it stands on its head.
const [wide, tall] = [36, 40]
const ink = '#11172f'
const R = Math.round
const faces = new Map()

const round = [9, 6, 4, 3, 2, 1, 1]
function slab(b, clean) {
  const mid = wide / 2
  const [half, high] = [12, 32]
  const top = tall - high
  const edges = Array.from({ length: high }, (_, v) => {
    const cut = round[v] ?? 0
    const foot = v > high - 5 ? v - high + 5 : 0
    return [mid - half + cut - (foot >> 1), mid + half - cut + (foot >> 1)]
  })
  for (const [v, [l, r]] of edges.entries()) b.d(ink, l - 1, top + v - 1, r - l + 2, 3)
  for (const [v, [l, r]] of edges.entries()) {
    b.d(fog[3], l, top + v, r - l, 1)
    b.d(fog[4], l, top + v, 3, 1)
    b.d(grass[3], r - 4, top + v, 4, 1)
  }
  b.d(grass[5], mid - 5, top, 11, 1)
  b.d(grass[4], mid - 8, top + 1, 4, 1)
  // Weather, and a corner that has come off.
  for (let n = 0; n < 16; n++)
    b.d(n % 3 ? grass[3] : grass[4], mid - 9 + b.rnd() * 18, top + 5 + b.rnd() * 24, 2, 1)
  b.d(ink, mid + half - 3, top + 17, 3, 1)
  // Moss climbs up from the west, and over the number until somebody has wiped it off.
  const moss = ['#2f5560', '#43717a', '#6c9a94']
  for (let n = 0; n < 9; n++) {
    const long = 2 + R(b.rnd() * (n < 3 ? 16 : 7))
    b.d(moss[n % 3], mid - half - 1, tall - 2 - n * 2, long, 2)
  }
  if (!clean)
    for (let n = 0; n < 15; n++)
      b.d(moss[n % 3], mid - 9 + b.rnd() * 15, top + 18 + b.rnd() * 6, 2 + b.rnd() * 3, 1 + (n % 2))
}

/** `text` where something else stands on it than the number of its hill. */
function face(hill, clean, text = hill === 8 ? '' : signs.milestone[hill]) {
  const key = hill + ' ' + clean + ' ' + text
  if (faces.has(key)) return faces.get(key)
  const plain = canvas(wide, tall)
  const b = brush(plain.getContext('2d'), 31)
  slab(b, clean)
  write(b, text, wide / 2 + 1, 19, { align: 'center', color: ink, shade: fog[5] })
  let image = plain
  if (hill === 5) {
    // Head down, with the earth still on its foot.
    image = canvas(wide, tall)
    const ctx = image.getContext('2d')
    for (let v = 0; v < tall - 8; v++) ctx.drawImage(plain, 0, tall - 1 - v, wide, 1, 0, v + 8, wide, 1)
    const { d, rnd } = brush(ctx, 5)
    for (let u = 7; u < 30; u++) d(grass[u % 3 ? 1 : 2], u, 6 + rnd() * 2, 1, 3)
    for (let u = 9; u < 28; u += 5) d(grass[2], u, 3 + rnd() * 3, 1, 5)
  }
  faces.set(key, image)
  return image
}

/** The number she has cut into it stays, also when the hill is open and she still stands before the stone. */
const carved = ({ land }) => land.state.carved || land.kept.hill !== 8

const says = (it) => {
  if (it.dial !== null) return signs.milestone[it.dial]
  if (it.hill === 8) return carved(it) ? signs.milestone[1] : ''
  return signs.milestone[it.hill]
}
/** Once the hill is as it was, any number can be turned up, as long as she has not begun with the last one. */
const turns = (it, w) =>
  w.on(it.land, 'kept') && !it.land.state.carved && (it.hill !== 8 || !it.land.kept.right)

/** That hill comes when she lets go of the stone. The number stays on it until she has lost sight of it. */
function follow(it, w) {
  if (it.dial === null) return
  if (Math.abs(w.hero.x - it.x) < 40) return
  const { land } = it
  if (it.hill !== it.dial && land.kept.hill !== it.dial && !it.asked) become(land, w, it.dial)
  it.asked = true
  if (it.hill !== it.dial) return
  it.dial = null
  it.asked = false
}

const kind = {
  layer: -3,
  reach: 12,
  touchedBy: {
    fork(it, w) {
      it.land.state.remembered = w.time
      w.call('bell', it.x, it.y - 22, it, 230)
      return 'operate'
    },
  },
  acceptsTool: (it) => it.hill !== null,
  start(it) {
    it.beside = false
    it.dial = null
    it.asked = false
  },
  step(it, w) {
    if (it.hill !== null) mention(it, w, says(it))
    follow(it, w)
  },
  prompt(it, w) {
    if (it.hill === null) return null
    if (turns(it, w)) return 'Turn'
    if (it.hill === 8) return carved(it) ? null : 'Carve'
    return it.hill && !deed(it, 'clean') ? 'Wipe' : null
  },
  use(it, w) {
    if (turns(it, w)) {
      it.dial = ((it.dial ?? it.hill) + 1) % (last + 1)
      it.asked = false
      w.noise('scrape', it.x, it.y - 16)
      w.call('knock', it.x, it.y - 16, it, 200)
      return 'operate'
    }
    if (it.hill === 8) return carve(it.land, w, it)
    deed(it, 'clean', true)
    w.noise('scrape', it.x, it.y - 16)
    w.puff({
      x: it.x,
      y: it.y - 14,
      vy: -14,
      spread: 26,
      wide: 8,
      count: 10,
      gravity: 160,
      colors: ['#43717a', '#6c9a94'],
    })
    touched(it.land, w, it)
    return 'operate'
  },
  paint(it, b) {
    if (it.hill === null) return
    const clean = !it.hill || !!deed(it, 'clean')
    b.ctx.drawImage(face(it.hill, clean, says(it)), R(it.x) - wide / 2, R(it.y) - tall + 2)
  },
}

/** `hill 0`, the open road, and the eighth hill leave it blank. */
export const milestone = thrice('milestone', 177, 27, { kind, era: 'now', w: 24, h: 32 })
