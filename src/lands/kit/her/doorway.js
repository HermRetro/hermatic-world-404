import { reaching } from '../../../character/handling.js'
import { strideAt, striding } from '../../../character/gait.js'
import { sunk } from '../../../character/limbs.js'

// Into a house, a cave or a gap and out of it again: a hand on the door, then two short steps. Before a low
// mouth she bows her head.

const pace = 70
const long = strideAt(pace)
// So far her door is from her, at the height of its knob.
const knob = [1, 18]

/** @param {{ pace: string, progress: number, departing: boolean }} exit see `crossings` */
export function doorway({ pace: how, progress, departing }) {
  if (how === 'reach') return reaching(knob)
  const gone = Math.round(Math.min(1, progress) * (2 * long - 1))
  const step = striding({ foot: Number(gone >= long), gone: gone % long, half: long, vigour: 0 })
  if (how !== 'duck') return step
  // In a cave the half of the way is all there is to see of it.
  const low = departing ? Math.min(1, progress * 4) : Math.min(1, 2 * progress)
  const bowed = sunk(step, Math.round(4 * low))
  const [x, y] = bowed.crownAt
  return { ...bowed, face: 'down', crownAt: [x - Math.round(3 * low), y + Math.round(2 * low)] }
}
