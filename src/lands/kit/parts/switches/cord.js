import { ink, peach } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { shiftY } from '../../body.js'
import { floorUnder, looks, rope, roofOver, spring } from '../movers/machinery.js'
import { prompts } from '../../../words.js'

const R = Math.round
// So far its end hangs below the handle, to her hands, where the floor leaves room for it.
const long = 20
const mint = '#86ffdc'

function pull(it, w) {
  const on = !w.on(it.land, it.sets)
  w.set(it.land, it.sets, on, it.keep)
  it.left = on ? it.seconds : 0
  it.stretchV = 150
  w.call('bell', it.x, it.y, it, 200)
}

const cordKind = {
  touchedBy: { bobbin: true, key: true },
  runsOn: true,
  layer: 1,
  reach: 16,
  start(it, w) {
    it.x = it.homeX
    it.roof = roofOver(w, it.homeX, it.homeY + 4) ?? it.homeY
    it.rest = it.homeY + it.long * size
    it.y = it.rest
    it.floor = floorUnder(w, it.x, it.rest, 4) ?? it.rest + 64
    it.stretch = it.stretchV = it.left = it.sway = 0
  },
  grip: (it) => [it.x, it.y - 7],
  prompt: (it, w) => (it.keep && w.on(it.land, it.sets) ? null : prompts.pull),
  use(it, w) {
    pull(it, w)
    return 'operate'
  },
  touch(it, w, h) {
    if (h.ground || h.hold || h.swimming || h.grip > 0 || w.carried || h.vy < -260) return
    if (!cordKind.prompt(it, w)) return
    pull(it, w)
    w.event ??= 'operate'
    let spent = 0
    h.vx = h.vy = 0
    h.x = it.x
    // Her weight draws it down and it lets her go again.
    h.hold = {
      kind: 'cord',
      stance: 'swing',
      step(her, input, dt) {
        spent += dt
        it.stretch = Math.min(14, it.stretch + 50 * dt)
        it.stretchV = 0
        const support = shiftY(w, her, it.y + 33 - her.y)
        if (spent < 0.5 && !support && !input.drop && !(input.jump && spent > 0.1)) return
        her.hold = null
        her.ground = support
        her.grip = 0.6
        her.vy = input.jump ? -300 : 0
      },
    }
  },
  step(it, w, dt) {
    const h = w.hero
    if (h.hold?.kind !== 'cord') spring(it, 'stretch', 0, dt, 180, 9)
    // Brushing past sets it swinging.
    if (Math.abs(h.x - it.x) < 12 && h.y > it.y - 10 && h.y - 40 < it.y) it.swayV = h.vx * 0.12
    spring(it, 'sway', 0, dt, 16, 1.4)
    it.y = it.rest + it.stretch
    if (it.left > 0 && !it.keep && (it.left -= dt) <= 0) {
      w.set(it.land, it.sets, false)
      w.noise('spring', it.x, it.y)
    }
  },
  paint(it, b, w) {
    const { x, roof, y } = it
    const tail = Math.max(1, Math.min(long, R(it.floor - y) - 5))
    const on = !!w.on(it.land, it.sets)
    const aside = w.reduced ? 0 : it.sway
    const c = looks[it.style]
    b.d(ink, x - 7, roof - 3, 15, 8)
    b.d(c.base, x - 6, roof - 2, 13, 6)
    b.d(c.light, x - 6, roof - 2, 11, 1)
    const parts = 6
    for (let n = 0; n < parts; n++) {
      const [a, z] = [n / parts, (n + 1) / parts]
      const from = roof + 4 + (y - roof - 14) * a
      const to = roof + 4 + (y - roof - 14) * z
      rope(b, R(x + aside * a * a), from, to, 7)
    }
    const u = R(x + aside)
    // A turned handle with a tassel, lit while its signal is on.
    b.d(ink, u - 4, y - 11, 9, 8)
    b.d(c.base, u - 3, y - 10, 7, 6)
    b.d(on ? mint : c.light, u - 3, y - 10, 5, 3)
    b.d(on ? '#eafff6' : c.rim, u - 3, y - 10, 5, 1)
    rope(b, u, y - 4, y + tail, 7)
    b.d(ink, u - 3, y + tail - 2, 7, 5)
    for (const k of [-2, 0, 2]) b.d(k ? '#d48a59' : peach, u + k, y + tail - 1, 1, 3)
  },
}

/**
 * A cord with a handle hanging from the roof. She pulls it with E or by jumping at
 * it; every pull turns its signal over. Its letter is the square under the roof.
 *
 * - `sets` the signal
 * - `long` squares from the roof to its end
 * - `seconds` turns itself off again after that long
 * - `keep` one pull is enough for good
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function cord({ sets, long = 2, seconds = 0, keep = false, style = 'wood', ...more }) {
  const kind = { ...cordKind, sign: { x: 0, y: 4 } }
  return { kind, sets, long, seconds, keep, style, w: 12, h: 12, hang: true, ...more }
}
