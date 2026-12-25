import { clamp } from '@hermretro/hermatic-engine/core/math'
import { feet } from './voices/feet.js'
import { breath, grit, hit } from './voices/shapes.js'

// All the places she can put a foot can take the weight of her hand too.
// The first tone is the weight. What comes after belongs to the surface.
const surface = (material, r) => {
  if (material === 'rope')
    return [hit(124 + r() * 32, 0.08, 0.05), breath(710, 0.16, 0.062, { to: 1250, band: 1.6 })]
  const name = 'step ' + (material === 'ladder' ? 'wood' : material)
  const key = Object.hasOwn(feet.voices, name) ? name : 'step dirt'
  return feet.voices[key]({ r }).map((tone) => ({ ...tone, gain: tone.gain * feet.loud[key] }))
}

export const acts = new Set(
  'step start turn stop jump land crawl slide wade swim grip lift drop throw'.split(' '),
)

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
    case 'grip':
      return [breath(920 + r() * 180, 0.115, 0.026, { to: 510 }), ...touch(0.65, 0.018)]
    case 'lift':
    case 'throw':
    case 'drop': {
      const lift = act === 'lift'
      const toss = act === 'throw'
      const time = 0.18 / shift
      return [
        breath(lift ? 860 : 610, time, toss ? 0.058 : 0.032, { to: toss ? 1800 : 1150, attack: 0.043 }),
        ...touch(toss ? 0.26 : 0.5, lift ? time * 0.37 : 0).map((tone) => ({
          ...tone,
          hz: tone.hz * shift,
          to: (tone.to ?? tone.hz) * shift,
          gain: tone.gain * strength,
        })),
        hit(heel.hz * shift, time, 0.055 * strength, {
          to: (lift || toss ? 185 : 68) * shift,
          delay: lift ? time * 0.46 : 0.012,
        }),
      ]
    }
    default:
      return foot
  }
}
