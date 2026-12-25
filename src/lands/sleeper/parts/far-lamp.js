import { brush, cream, ink } from '../../../art/brush.js'
import { described } from '../../words.js'
import { emit } from '../../../lighting/lights.js'
import { mountains, from as skyRow } from '../country/ground.js'
import { pieceAt } from '../line.js'

// The one who is always one land farther off. Here he goes along the crest of the mountains, against the way
// they are led, so that he always keeps beside the train; and he stops when she stops. Whoever sits quietly on
// the ridge of the yellow house for three seconds sees him lift his lamp and hold it out to the tail, down to
// the counter of the Mail Van.
const size = 16
const patience = 3
const near = 44
const seen = { from: 150, to: 330, row: 21 }
const lamp = '#ffc46f'
const R = Math.round

const sits = (it, h) => h.sit >= patience && Math.abs(h.x - it.x) < near && Math.abs(h.y - it.y) < near

const kind = {
  always: true,
  start(it, w) {
    it.met = w.kept(it)
    it.goes = it.x - 110
    it.raised = it.walked = 0
    it.held = false
    it.land.state.lamp = it
  },
  step(it, w, dt) {
    const h = w.hero
    const held = sits(it, h)
    if (held && !it.held) {
      w.noise('lantern-far', it.goes, it.land.top + 200)
      w.beside = { text: described.lampFar(true), until: w.time + 6 }
      if (!it.met) {
        it.met = true
        w.keep(it)
        w.event ??= 'found'
      }
    }
    it.held = held
    it.raised = w.reduced
      ? Number(held)
      : it.raised + Math.max(-dt * 1.3, Math.min(dt * 1.3, Number(held) - it.raised))
    // On her left, about a dozen steps ahead of her.
    const goal = h.x - 110
    const gap = goal - it.goes
    if (Math.abs(gap) > 500 || w.reduced) it.goes = goal
    const v = Math.max(-70, Math.min(70, gap * 1.4)) * (Math.abs(gap) < 6 ? 0 : 1)
    it.goes += v * dt
    it.walks = Math.abs(v) > 6
    it.walked += Math.abs(v) * dt
    if (it.walks) it.dir = Math.sign(v)
    it.shows = h.y < it.land.top + seen.row * size && h.x > it.land.left + seen.from * size
    it.shows &&= h.x < it.land.left + seen.to * size
  },
}

/** Part of the country's sky, painted before all walls. */
export function farLamp(ctx, land) {
  const it = land.state.lamp
  if (!it?.shows) return
  const x = R(it.goes)
  const piece = pieceAt(land, x)
  // In the hill and before the gap nobody walks.
  if (!piece || piece.letter === 't' || piece.letter === 'x') return
  const b = brush(ctx)
  const foot = R(land.top + skyRow * size + mountains(piece.letter, Math.max(0, R(x - piece.left)))) + 1
  const { d } = b
  const step = it.walks ? Math.floor(it.walked / 3) % 2 : 0
  const dir = it.held ? -1 : (it.dir ?? 1)
  d(ink, x - 2, foot - 13, 4, 4)
  d(ink, x - 2, foot - 9, 5, 6)
  d(ink, x - 3, foot - 6, 7, 3)
  d(ink, x - 2 + step, foot - 3, 1, 3)
  d(ink, x + 2 - step, foot - 3, 1, 3)
  d('#e8a878', x + (dir > 0 ? 1 : -2), foot - 12, 1, 2)
  const lx = x + dir * (5 + R(3 * it.raised))
  const ly = foot - 5 - R(12 * it.raised)
  if (it.raised > 0.3) b.line(ink, x + dir, foot - 8, lx, ly + 1, 1)
  const before = ctx.globalAlpha
  for (const [r, power] of [
    [11 + R(5 * it.raised), 0.16],
    [6 + R(3 * it.raised), 0.3],
  ]) {
    ctx.globalAlpha = before * power
    b.disk(lamp, lx, ly, r)
  }
  ctx.globalAlpha = before
  d(lamp, lx - 1, ly - 2, 3, 4)
  d(cream, lx - 1, ly - 1, 3, 2)
  emit(ctx, lx, ly, 22 + 14 * it.raised, 0xffc46f, 0.6)
}

/** Its square is the seat from which he is seen to lift it. */
export const farLantern = (more = {}) => ({
  kind,
  id: 'lantern:sleeper',
  era: 'now',
  w: 16,
  h: 16,
  free: true,
  ...more,
})
