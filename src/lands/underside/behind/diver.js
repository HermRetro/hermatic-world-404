import { smooth, stamp } from '../../kit/behind/marks.js'
import { alongOf, seen, sound } from '../../kit/behind/stage.js'

// Far out in the other water stands a diving tower with a jury beside it. After a long fall of hers somebody walks
// to the end of the board there, bounces, and dives: upwards. There is no splash. He gets 9, 9 and 6, but the third
// of the jury hangs from the bench by his knees.
const R = Math.round
const S = Math.sin
const inks = { K: '#0d1430', f: '#e8b09a', r: '#a9545a', c: '#fff3bb', b: '#4a7694' }
const wood = ['#0d1430', '#3c3a5e', '#b98a86']
const stands = ['.KKK.', '.KfK.', '.KfK.', 'KfffK', 'KfffK', 'KrrrK', 'KcccK', '.KfK.', '.KfK.', '.K.K.']
const flies = [
  '..K..',
  '.KfK.',
  '.KfK.',
  '.KfK.',
  '.KKK.',
  '.KfK.',
  '.KfK.',
  '.KrK.',
  '.KcK.',
  '.KfK.',
  '.KfK.',
  '..K..',
]
const judge = ['.KKK.', '.KfK.', 'KbbbK', 'KbbbK', 'KbbbK', 'KKKKK']
const nine = ['KKK', 'K.K', 'KKK', '..K', 'KKK']

/** The board and the bench over the water, and where everybody has a place. */
const [board, bench] = [-46, -27]
const [walks, jumps, rises, shows, lasts] = [3, 3.2, 5, 9, 15]

function judges({ ctx, d }, x, y, up) {
  for (const [n, u] of [52, 67, 82].entries()) {
    ctx.save()
    ctx.translate(x + u, y + bench)
    if (n === 2) {
      ctx.translate(0, 2)
      ctx.scale(1, -1)
    }
    stamp({ d }, judge, inks, -2, -6)
    const high = R(11 * up)
    if (high) {
      d(wood[0], 3, -3 - high, 1, high)
      d(inks.c, 0, -8 - high, 7, 9)
      stamp({ d }, nine, inks, 2, -6 - high)
    }
    ctx.restore()
  }
}

function tower({ d }, x, y, dip) {
  for (const u of [-34, -22]) d(wood[0], x + u, y + board, 3, -board)
  for (let v = -40; v < -2; v += 5) d(wood[1], x - 31, y + v, 9, 1)
  for (let u = -38; u < 10; u++) {
    const low = u > -20 ? R(dip * ((u + 20) / 30) ** 2) : 0
    d(wood[0], x + u, y + board + low, 1, 3)
    d(wood[2], x + u, y + board + low, 1, 1)
  }
  for (const u of [47, 88]) d(wood[0], x + u, y + bench, 3, -bench)
  d(wood[0], x + 44, y + bench, 50, 2)
  d(wood[2], x + 44, y + bench, 50, 1)
  // What stands in the water is in it once more.
  for (const u of [-34, -22, 47, 88])
    for (let v = 1; v < 14; v += 3) d(wood[1], x + u + (v % 2), y + v, 3, 1)
}

const diving = {
  name: 'diver',
  passes: true,
  fade: 1.4,
  lasts,
  begin(it, w) {
    it.x = alongOf(it, w) * it.layer.rate + 70
    it.gone = 0
    it.said = 0
  },
  // Three pictures for whoever wants it still: at the end of the board, on his way, and the jury.
  hold(it) {
    it.gone = [walks, walks + jumps + 1.2, lasts - 2][Math.min(2, Math.floor(it.age / 5))]
  },
  step(it, w, dt) {
    it.gone += dt
    const jump = Math.floor((it.gone - walks) / (jumps / 3))
    if (it.gone < walks || jump < it.said || jump > 3) return void (it.over = it.gone > lasts)
    it.said = jump + 1
    sound(it, w, jump < 3 ? 'behind:creak' : 'behind:hush', { volume: 0.5 })
  },
  paint(it, b, s) {
    const x = R(it.x)
    const y = R(it.y)
    const at = it.gone - walks
    const part = (at / (jumps / 3)) % 1
    const jump = Math.floor(at / (jumps / 3))
    const bounces = at > 0 && at < jumps
    const high = bounces ? S(part * Math.PI) * (7 + 7 * jump) : 0
    const dip = bounces ? Math.max(0, 1 - part * 4, part * 4 - 3) * 4 : 0
    tower(b, x, y, dip)
    judges(b, x, y, smooth((it.gone - shows) / 0.5))
    if (at < jumps) {
      const u = Math.min(1, it.gone / walks)
      const nod = u < 1 && !s.w.reduced ? R(it.gone * 5) % 2 : 0
      return stamp(b, stands, inks, x - 31 + R(33 * u), R(y + board - 10 - high - nod + dip))
    }
    // He goes up as others go down, and at last is one star more.
    const v = at - jumps
    const up = 26 * v + 11 * v * v
    if (v < rises * 0.7) stamp(b, flies, inks, x + 4 + R(v * 3), R(y + board - 14 - up))
    else if (v < rises) b.d(inks.c, x + 6 + R(v * 3), y + board - 8 - up, 2, 2)
  },
}

const recent = 40
/** After a long fall, once she is where one can see that far down. */
const after = (w, it) =>
  w.time - (it.land.state.fell ?? -recent) < recent && Math.abs(seen(it, w).y - 20) < 110
export const diver = (more) => ({ act: diving, comes: { when: after, after: 1, rest: 900 }, ...more })
