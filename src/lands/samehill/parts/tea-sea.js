import { vessel } from '../../kit/parts/water/vessel.js'

// In the seventh hill the dips are full of tea, up to the terraces. It wells up out of the grass once she has
// come over the foldline, and every sip from the cup takes one square of it.
const [brim, dry] = [25, 29]
const rises = 5
const falls = 2.6

export const flooded = ({ kept }) => kept.hill === 7 && !kept.answered

const base = vessel({
  id: 'tea-sea',
  parts: [
    // Not one part from end to end: the room under the hill lies as deep, and stays dry.
    [80, 24, 118, 27],
    [162, 24, 203, 27],
  ],
  level: (w, land) => (flooded(land) ? brim + land.kept.sips : dry),
  tone: { skin: '#fff3bb', glint: '#ffcc87', shallow: '#c57351', deep: '#5c2f3f' },
  wave: 0.8,
})

const kind = {
  ...base.kind,
  step(it, w, dt) {
    const { land } = it
    const { sips } = land.kept
    // A little warm steam from all of it.
    it.pace = sips || !flooded(land) ? falls : rises
    base.kind.step(it, w, dt)
    const { tide = 0 } = land.state
    const goal = flooded(land) ? 1 - sips / 3 : 0
    land.state.tide = w.reduced
      ? goal
      : tide + Math.max(-dt / (3 * falls), Math.min(dt / rises, goal - tide))
    if (!flooded(land) || w.reduced || w.ticks % 24) return
    const h = w.hero
    const x = h.x + (((w.ticks / 24) * 137) % 560) - 280
    if (w.levelAt(Math.round(x), Math.round(it.level) + 2) === null) return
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
export const teaSea = { ...base, kind }
