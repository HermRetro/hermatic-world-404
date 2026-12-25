import { at } from '../kit/place.js'
import { source } from '../sound/source.js'

// A slow waltz on wet glasses. While she is turned over the tune lies where the bass was and the bass tinkles over
// it. For as long as she is held by the middle of a water, or falls far, the band has nothing under its feet either.
export const sound = {
  like: 'underside',
  air: 'below',
  steps: { 1: 'stone', 2: 'stone', 3: 'wood', 4: 'sand', 6: 'metal', boards: 'wood' },
}

const quiet = { lead: 0.35, second: 0, floor: 0, beat: 0, run: 0 }
const held = { lead: 0.3, second: 0, floor: 0, beat: 0, run: 0 }

export const music = (w, land) => {
  const h = w.hero
  const [col, row] = [(h.x - land.left) / 16, (h.y - land.top) / 16]
  const swap = h.turned ? 1 : 0
  // Two chairs, and somebody who is not there. One hears the glasses through the rock.
  if (col > 64 && col < 71 && row < 5.5) return { swap, room: 'wall', mix: quiet }
  if (land.state.falling) return { swap, mix: 0 }
  if (land.state.breath) return { swap, room: 'wall', mix: held }
  if (h.swimming) return { swap, room: 'far' }
  // Tiles from floor to floor.
  if (col >= 120 && row < 37) return { swap, room: 'hall' }
  // The highest place in the sky and the lowest: the runs are gone, and at the bottom the bass is as well.
  if (row > 52) return { swap, room: 'far', mix: { run: 0, floor: 0.4 } }
  return { swap }
}

const here = (col, row, sounds, every, more = {}) =>
  at(col, row, source({ id: 'heard-' + sounds + '-' + col, sound: sounds, every, free: true, ...more }))

/** What one hears of things that have no other business: each stands where one sees what makes it. */
export const heard = [
  // Hulls and chains.
  here(21, 23, 'chain', 13, { volume: 0.4, range: 360 }),
  here(30, 22, 'creak', 17, { volume: 0.5, range: 360 }),
  here(142, 21, 'chain', 19, { volume: 0.4, range: 320 }),
  // The pine works in a wind that comes from below.
  here(58, 16, 'bough', 9, { volume: 0.6, range: 420 }),
  here(58, 30, 'rustle', 14, { volume: 0.4, range: 420 }),
  // The sea under all of it goes against the posts.
  here(11, 52, 'lapping', 5.1, { volume: 0.7 }),
  here(52, 52, 'lapping', 6.7, { volume: 0.7 }),
  here(91, 52, 'lapping', 5.9, { volume: 0.7 }),
  here(118, 52, 'lapping', 7.3, { volume: 0.7 }),
  here(136, 52, 'lapping', 6.1, { volume: 0.7 }),
  // Wires of the far line, and the pipes behind the showers.
  here(73, 30, 'wires', 23, { volume: 0.3, range: 700 }),
  here(133, 31, 'iron', 21, { volume: 0.4 }),
  here(127, 5, 'drip', 4.3, { volume: 0.7 }),
  // A bath that was full of people, for half a second at a time.
  here(141, 10, 'behind:giggle', 27, { volume: 0.8, range: 520 }),
  here(133, 13, 'behind:splash', 41, { volume: 0.8, range: 520 }),
  here(143, 26, 'behind:whistle', 53, { volume: 0.5, range: 520 }),
]
