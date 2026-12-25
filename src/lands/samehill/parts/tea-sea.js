import { heightAt } from '../turf.js'
import { vessel } from '../../kit/parts/water/vessel.js'

// In the seventh hill the dips are full of tea, up to the terraces. It wells up out of the grass once she has
// come over the foldline, and every sip from the cup takes one square of it.
const [brim, dry] = [25, 29]
const rises = 5
const falls = 2.6

export const flooded = ({ kept }) => kept.hill === 7 && !kept.answered

const base = vessel({ parts: [[0, 0, 1, 1]] }).kind
const kind = {
  ...base,
  step(it, w, dt) {
    const { land } = it
    const { sips } = land.kept
    it.pace = sips || !flooded(land) ? falls : rises
    base.step(it, w, dt)
    // A little warm steam from all of it.
    if (!flooded(land) || w.reduced || w.ticks % 24) return
    const x = w.hero.x + (((w.ticks / 24) * 137) % 560) - 280
    if (x < it.frame.left || x > it.frame.right || heightAt(land, x) < it.level + 4) return
    w.puff({
      x,
      y: it.level - 2,
      vy: -16,
      spread: 5,
      wide: 9,
      count: 3,
      life: 2.4,
      size: 2,
      gravity: -5,
      colors: ['#d8c3b4', '#bccbd6'],
    })
  },
}

/** How far the rim stands above the fog, 0 to 1: it goes with the tea. */
export function tideOf({ kept, state }, w, dt) {
  const goal = kept.hill === 7 && !kept.answered ? 1 - kept.sips / 3 : 0
  const { tide = goal } = state
  return w.reduced ? goal : tide + Math.max(-dt / (3 * falls), Math.min(dt / rises, goal - tide))
}

// Two waters, not one: the room under the hill lies as deep between them, and stays dry.
const dip = (id, from, to) => ({
  ...vessel({
    id,
    parts: [[from, 24, to, 27]],
    level: (w, land) => (flooded(land) ? brim + land.kept.sips : dry),
    tone: { skin: '#fff3bb', glint: '#ffcc87', shallow: '#c57351', deep: '#5c2f3f' },
    wave: 0.8,
  }),
  kind,
})

export const teaSea = [dip('tea-west', 80, 118), dip('tea-east', 162, 203)]
