import { ink } from '../../../../art/brush.js'
import { wayOf } from '../../keys.js'
import { looks, sheet, shelf, bar, pilot } from '../movers/machinery.js'
import { eighthsOf, wheeled } from '../../her/grips.js'
import { prompts } from '../../../words.js'

const mint = '#86ffdc'
const R = Math.round

const handwheel = shelf((style) => {
  const c = looks[style]
  return Array.from({ length: 8 }, (_, pose) =>
    sheet(31, 31, (b) => {
      b.disk(ink, 15, 15, 14)
      b.disk(c.base, 15, 15, 13)
      b.disk(c.light, 14, 14, 12)
      b.disk(c.rim, 15, 14, 12)
      b.disk(c.mid, 15, 15, 12)
      b.disk(ink, 15, 15, 10)
      b.disk('#1a2140', 15, 15, 9)
      for (let n = 0; n < 4; n++) {
        const a = (pose * Math.PI) / 16 + (n * Math.PI) / 2
        const [u, v] = [Math.cos(a), Math.sin(a)]
        bar(b, ink, 14, 14, 14 + 11 * u, 14 + 11 * v, 4)
        bar(b, c.light, 14, 14, 14 + 11 * u, 14 + 11 * v, 2)
        b.disk(ink, 15 + 13 * u, 15 + 13 * v, 2)
        b.d(c.rim, 14 + 13 * u, 14 + 13 * v, 2, 2)
      }
      b.disk(ink, 15, 15, 4)
      b.disk(c.mid, 15, 15, 3)
      b.d(c.rim, 13, 13, 3, 2)
    }),
  )
})

const radius = 13
const middleOf = ({ x, y }) => [x, y - 28]

function crank(it, w, h, input, dt) {
  const side = wayOf(input)
  const way = side || (input.holdUse ? it.way : 0)
  it.idle = way ? 0 : it.idle + dt
  if (!w.footing(h) || input.jump || input.drop || it.idle > 0.25) {
    h.hold = null
    return
  }
  h.dir = it.x < h.x ? -1 : 1
  if (!way) return
  const before = it.turn
  // It is stiff at first and then runs.
  it.pace = Math.min(1, it.pace + dt * 2.5)
  it.turn = Math.max(0, Math.min(1, it.turn + (way * it.pace * dt) / (it.turns * 0.85)))
  const hand = (turn) => Math.floor(eighthsOf(h, it.x, radius, turn * it.turns))
  if (hand(before) !== hand(it.turn)) w.noise('ratchet', it.x, it.y - 20, { volume: 0.18 })
  const on = it.turn === 1
  if (on !== it.on && (on || it.turn < 0.98)) {
    it.on = on
    w.set(it.land, it.sets, on, it.keep)
    if (on) w.call('clank', it.x, it.y - 20, it, 160)
  }
  h.hold.turn = it.turn * it.turns
  if (it.turn === before || (on && it.keep)) h.hold = null
}

const valveKind = {
  start(it, w) {
    it.on = !!w.on(it.land, it.sets)
    it.turn = it.on ? 1 : 0
    it.idle = it.pace = 0
  },
  both: true,
  prompt: (it) => (it.on && it.keep ? null : prompts.turn),
  use(it, w, h) {
    it.way = it.on ? -1 : 1
    it.idle = it.pace = 0
    h.vx = 0
    h.hold = {
      kind: 'valve',
      stance: 'crank',
      turn: it.turn * it.turns,
      hands: (her) => wheeled(her, middleOf(it), radius, it.turn * it.turns),
      step: (her, input, dt) => crank(it, w, her, input, dt),
    }
    return 'operate'
  },
  paint(it, b) {
    const { x, y, style } = it
    const c = looks[style]
    b.d(ink, x - 5, y - 22, 11, 22)
    b.d(c.base, x - 4, y - 22, 9, 21)
    b.d(c.mid, x - 4, y - 22, 5, 21)
    b.d(c.light, x - 3, y - 22, 1, 21)
    for (const v of [4, 14]) {
      b.d(ink, x - 8, y - v - 1, 17, 5)
      b.d(c.mid, x - 7, y - v, 15, 3)
      b.d(c.rim, x - 7, y - v, 13, 1)
    }
    // Beads around it fill up as it opens.
    const beads = 9
    for (let n = 0; n < beads; n++) {
      const a = -2.2 + (n * 4.4) / (beads - 1)
      const lit = it.turn * beads > n + (it.turn < 1 ? 0.5 : 0)
      const [u, v] = [x + 19 * Math.sin(a), y - 28 - 19 * Math.cos(a)]
      b.d(ink, u - 2, v - 2, 5, 5)
      b.d(lit ? mint : '#555073', u - 1, v - 1, 3, 3)
      if (lit) b.d('#eafff6', u - 1, v - 1)
    }
    const pose = ((R(it.turn * it.turns * 32) % 8) + 8) % 8
    handwheel(style)[pose](b.ctx, x - 15, y - 43)
    if (it.on) pilot(b, x, y - 7, true)
  },
}

/**
 * A wheel she turns by holding E, or with left and right. Its signal comes on once
 * it is fully open and goes off when she turns it back.
 *
 * - `sets` the signal
 * - `turns` about this many seconds of turning
 * - `keep` stays open for good
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function valve({ sets, turns = 2, keep = false, style = 'brass', ...more }) {
  return { kind: valveKind, sets, turns, keep, style, w: 26, h: 44, ...more }
}
