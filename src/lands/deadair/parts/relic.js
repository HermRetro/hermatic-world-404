import { brush, ink } from '../../../art/brush.js'
import { living } from '../../kit/screen/effects.js'
import { still } from '../../kit/paint/decor.js'
import { toy } from '../../kit/parts/toy.js'
import { calmAt } from '../places.js'

// What stands about in the noise. There it has the two tones of whatever lives in the snow, dark and light, so one
// sees it standing and walking. As long as it answers there is no snow round it and it has its own colours, and it
// always has them where it is calm.
const tones = new Map()
function toneOf(color) {
  if (!tones.has(color)) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
    tones.set(color, living[color !== ink && r * 0.3 + g * 0.6 + b * 0.1 > 130 ? 1 : 0])
  }
  return tones.get(color)
}

/** A brush that knows only the two tones of what lives in the snow. */
export function inSnow(ctx) {
  const b = brush(ctx)
  return {
    ...b,
    snowy: true,
    d: (tone, ...box) => b.d(toneOf(tone), ...box),
    line: (tone, ...more) => b.line(toneOf(tone), ...more),
    disk: (tone, ...more) => b.disk(toneOf(tone), ...more),
  }
}

/** A drawing made once in its own colours and once in those of the snow: `draw(ctx, x, y, snowy)`. */
export function twofold(w, h, paint) {
  const own = still(w, h, paint)
  const grey = still(w, h, (b) => paint(inSnow(b.ctx)))
  return (ctx, x, y, snowy) => (snowy ? grey : own)(ctx, x, y)
}

/** Whether there is no snow to hide anything at a place. */
export const plain = (it, w) => !!w.on(it.land, 'colour') || !!calmAt(it.x, it.y - 6)

/**
 * A toy of this land. `paint(b, x, y, u, it, t)` as for `toy`; `b.snowy` while it is drawn in the tones of the snow,
 * then nothing shines. `opens` is how far it is clear round it while it answers, and `bright` is for one that stands
 * where another thing keeps the snow away.
 * @param {any} its
 */
export const relic = ({ paint, lives = undefined, opens = 34, lasts = 1, bright = false, ...more }) =>
  toy({
    ...more,
    lasts,
    lives(it, w, dt) {
      const answers = w.time - it.at < lasts
      it.plain = bright || answers || plain(it, w)
      it.clears = answers ? opens : 0
      lives?.(it, w, dt)
    },
    paint: (b, x, y, u, it, t) => paint(it.plain ? b : inSnow(b.ctx), x, y, u, it, t),
  })

/** Any part of the kit in the tones of the snow, as long as nothing keeps the snow away from it. */
export const snowlike = (thing) => ({
  ...thing,
  kind: {
    ...thing.kind,
    paint: (it, b, w, t) => thing.kind.paint(it, it.clears || plain(it, w) ? b : inSnow(b.ctx), w, t),
  },
})
