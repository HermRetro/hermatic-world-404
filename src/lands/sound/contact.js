import { clamp } from '@hermretro/hermatic-engine/core/math'
import { feet } from './voices/feet.js'
import { breath, bubbles, grit, hit } from './voices/shapes.js'

// All the places she can put a foot can take the weight of her hand too.
// The first tone is the weight. What comes after belongs to the surface.
const surface = (material, r) => {
  if (material === 'rope')
    return [hit(124 + r() * 32, 0.08, 0.05), breath(570 + r() * 75, 0.15, 0.046, { to: 840, band: 1.6 })]
  const name = 'step ' + (material === 'ladder' ? 'wood' : material)
  const key = Object.hasOwn(feet.voices, name) ? name : 'step dirt'
  return feet.voices[key]({ r }).map((tone) => ({
    ...tone,
    // The little ring of ice dies before the next foot comes down.
    duration: tone.wave !== 'noise' && tone.hz > 1000 ? Math.min(0.09, tone.duration) : tone.duration,
    gain: tone.gain * feet.loud[key],
  }))
}

export const acts = new Set([
  ...'step start turn stop jump land crawl slide wade swim grip lift drop throw'.split(' '),
  ...'sit slip slideDown dive drips handheld catch'.split(' '),
])

/** A contact from the drawing or from travel. Weight 1 is her own. */
export function contact(act, { material = 'dirt', weight = 1, r }) {
  const mass = clamp(weight, 0.3, 3)
  const shift = mass ** -0.28
  const strength = mass ** 0.32
  const foot = surface(material, r)
  const [heel, grain] = foot
  const brush = (duration, level, to) =>
    breath(grain.hz, duration, level, { to: grain.hz * to, attack: duration * 0.25, band: 1.2 })
  const touch = (level, delay = 0) =>
    foot.map((tone) => ({ ...tone, gain: tone.gain * level, delay: (tone.delay ?? 0) + delay }))
  switch (act) {
    case 'start':
      return [...touch(0.74), brush(0.11, 0.022, 1.5)]
    case 'turn':
      return [brush(0.16, 0.066, 0.52), ...touch(0.61, 0.045)]
    case 'stop':
      return [brush(0.13, 0.045, 0.72), ...touch(0.51, 0.027)]
    case 'crawl':
      return [brush(0.18, 0.042, 0.68), hit(108 + r() * 14, 0.1, 0.034, { delay: 0.054 })]
    case 'slide':
      return [brush(0.24, 0.058, 0.7), breath(310 + r() * 90, 0.23, 0.037, { to: 230 })]
    case 'sit':
      return [breath(560 + r() * 90, 0.18, 0.032, { to: 280 }), ...touch(0.32)]
    case 'slip':
      return [
        breath(470 + r() * 60, 0.23, 0.045, { to: 950, band: 1.8 }),
        grit(820, 0.12, 0.022, { to: 390, delay: 0.12 }),
      ]
    case 'slideDown': {
      const brass = material === 'metal'
      return [
        breath((brass ? 670 : 440) + r() * 85, 0.26, 0.036, { to: 310, band: brass ? 2 : 1 }),
        breath(brass ? 240 : 180, 0.23, 0.023, { to: 150, delay: 0.028 }),
      ]
    }
    case 'jump':
      return [
        ...touch(0.52),
        breath(460, 0.18, 0.045, { to: 1400 }),
        hit(138, 0.105, 0.042, { to: 230, delay: 0.031 }),
      ]
    case 'land':
      return [
        ...touch(0.84 * strength),
        hit(104 * shift, 0.14 * mass, 0.045 * strength, { to: 56, delay: 0.016 }),
        ...(mass > 1.25
          ? [brush(0.19, 0.04, 0.45), grit(grain.hz * 0.76, 0.063, 0.037, { delay: 0.096 })]
          : []),
      ]
    case 'wade':
      return [...touch(0.53), ...surface('water', r)]
    case 'swim':
      return [
        breath(380, 0.48, 0.056, { to: 860, attack: 0.09 }),
        ...surface('water', r).map((tone) => ({ ...tone, delay: 0.14 + (tone.delay ?? 0) })),
      ]
    case 'dive':
      return [
        breath(520, 0.28, 0.041, { to: 145, attack: 0.036 }),
        ...bubbles({ r }, 3, 0.053, 205, 0.026),
      ]
    case 'drips':
      // The two shakes of her hair throw off a few smaller drops.
      return bubbles({ r }, 4, 0.096, 270, 0.022).map((tone, i) => ({
        ...tone,
        delay: 0.084 + tone.delay,
        gain: tone.gain * (1 - i * 0.14),
      }))
    case 'handheld':
      return [
        breath(620 + r() * 110, 0.12, 0.035, { to: 360 }),
        hit(282, 0.07, 0.037, { delay: 0.048 }),
        hit(176, 0.08, 0.024, { delay: 0.074 }),
      ]
    case 'grip':
      return [breath(760 + r() * 180, 0.115, 0.026, { to: 470 }), ...touch(0.56)]
    case 'catch':
      return [
        hit((135 + r() * 12) * shift, 0.13, 0.043 * strength, { to: 82 }),
        breath(540, 0.11, 0.024, { to: 310, attack: 0.018 }),
      ]
    case 'lift':
    case 'throw':
    case 'drop': {
      const lift = act === 'lift'
      const toss = act === 'throw'
      const time = 0.18 / shift
      return [
        breath(lift ? 860 : 610, time, toss ? 0.058 : 0.032, { to: toss ? 1210 : 940, attack: 0.043 }),
        ...touch(toss ? 0.26 : 0.5).map((tone) => ({
          ...tone,
          hz: tone.hz * shift,
          to: (tone.to ?? tone.hz) * shift,
          gain: tone.gain * strength,
        })),
        // Water starts with spray. Its pitch belongs to the spray alone.
        hit((heel.wave === 'noise' ? 148 : heel.hz) * shift, time, 0.055 * strength, {
          to: (lift || toss ? 185 : 68) * shift,
          delay: lift ? time * 0.46 : 0.012,
        }),
      ]
    }
    default:
      return foot
  }
}
