import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { follow, inHand, owns, recall, takeOut, unsolved } from './hand.js'
import { singers } from './singers.js'
import { prompts } from '../../../words.js'

const R = Math.round
const around = 14
const pale = '#d9d2e6'
// First the dashes run out, then the thing itself hums, then it gives way.
const out = 0.5
const hums = 1.4

const ageOf = (it, w) => w.time - it.struck
const busy = (it, w) => ageOf(it, w) < hums

function giveWay(it, w) {
  it.open = true
  if (it.keep) {
    it.done = true
    w.keep(it)
  }
  if (it.sets) w.set(it.land, it.sets, true, it.keep)
  it.look.gives?.(it, w)
  it.onHum?.(it, w)
}

const ringed = {
  touchedBy: { fork: true },
  always: true,
  runsOn: true,
  reach: 22,
  layer: -1,
  mark: (it, w) => unsolved(it, w, 'item:fork'),
  start(it, w) {
    recall(it, w)
    it.open = it.done
    it.host = it.shows = null
    it.struck = it.dull = it.trembles = -9
    it.since = it.done ? 9 : 0
  },
  prompt(it, w) {
    if (it.open || busy(it, w) || !w.meets(it)) return null
    return owns(w, it, 'item:fork') ? prompts.strike : prompts.tap
  },
  use(it, w) {
    if (!owns(w, it, 'item:fork')) {
      it.dull = w.time
      w.noise(it.look.dull, it.x, it.y - it.h / 2)
      return 'locked'
    }
    takeOut(it, w, 'fork', 0.9)
    it.struck = w.time
    w.call('fork-hum', it.x, it.y - it.h / 2, it)
    return 'operate'
  },
  // Every bell reminds it, and so does the fork when it sings for another one.
  hear(it, w, { name }) {
    if (!it.open && (name === 'bell' || name === 'fork-hum')) it.trembles = w.time
  },
  step(it, w, dt) {
    follow(it, w)
    if (it.open) it.since += dt
    // Something else may have taught it to hum by itself.
    if (!it.open && it.by && w.meets(it, it.by)) {
      giveWay(it, w)
      it.since = 9
      return
    }
    if (!it.open && it.struck > 0 && ageOf(it, w) >= hums) {
      it.since = 0
      giveWay(it, w)
    }
    if (!it.open || it.done || !it.seconds || ageOf(it, w) < hums + it.seconds) return
    it.open = false
    it.struck = -9
    if (it.sets) w.set(it.land, it.sets, false)
  },
  light: (it) => (it.open && it.look.glows ? { x: it.x, y: it.y - it.h / 2, radius: 66 } : null),
  paint(it, b, w, t) {
    const age = ageOf(it, w)
    it.look.paint?.(it, b, w, { hum: age > out / 2 && age < hums ? age / hums : 0, t })
    if (!it.open) dashes(it, b, w, t)
    if (it.open && it.look.glows)
      emit(b.ctx, it.x, it.y - it.h / 2, 66, cool, 0.9 * Math.min(1, it.since))
  },
  near: inHand,
}
/** @type {any} */
const kind = { ...ringed, wants: ringed.prompt }

function dashes(it, b, w, t) {
  const x = R(it.x)
  const y = R(it.y - it.h / 2)
  const age = ageOf(it, w)
  let far = around + (w.reduced ? 0 : R(Math.sin(t * 1.7 + it.homeX)))
  if (age < out) far = around + R((w.reduced ? 0.5 : age / out) * 22)
  else if (busy(it, w)) return
  // Tapped by a knuckle they only sink in a little.
  if (w.time - it.dull < 0.3) far = around - 3
  const shiver = w.time - it.trembles < 0.9
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const aside = shiver && !w.reduced ? (Math.floor(w.time * 16 + i) % 2 ? 1 : -1) : 0
    const [u, v] = [Math.cos(a), Math.sin(a)]
    for (const [tone, half] of /** @type {[string, number][]} */ ([
      [ink, 1],
      [shiver ? cream : pale, 0],
    ]))
      for (let n = -2; n <= 2; n++)
        b.d(
          tone,
          x + far * u - n * v + aside - half,
          y + far * v + n * u - half,
          2 * half + 1,
          2 * half + 1,
        )
  }
}

/**
 * Five short pale dashes in a ring round something that can hum. With `item:fork` she strikes it: the
 * dashes run out, the thing hums and gives way. Without the fork a tap is dull, and the dashes
 * tremble whenever a bell rings near.
 *
 * - `of` what hums: 'glass' a bell jar, 'pane' a clouded window, 'crystal' lights up (the land sets the
 *   crystal behind it), 'wire' a taut one, 'wall' nothing but the dashes
 * - `ends` for a jar: 'shatters' into leaves of glass, or 'slides' off what it covers
 * - `wide`, `tall` its size in pixels, `to` for a wire: where it leads, in squares from here
 * - `sets` on once it has given way
 * - `keep` for good. With `seconds` it falls silent again after so many and can be struck anew
 * - `by` a signal after which it hums by itself and is open already
 * - `onHum(it, w)` for whatever is more than a signal
 * - `on`, `at` as for `keyhole`, `when` answers only while this holds
 *
 * @param {Record<string, any>} [options]
 */
export function rings({
  of = 'glass',
  ends = 'shatters',
  sets,
  seconds = 0,
  keep = !seconds,
  wide,
  tall,
  ...more
} = {}) {
  const look = singers[of]
  return {
    kind,
    look,
    ends,
    sets,
    seconds,
    keep,
    w: wide ?? look.w,
    h: tall ?? look.h,
    ...(look.wall && { free: true, dy: -10 }),
    ...more,
  }
}
