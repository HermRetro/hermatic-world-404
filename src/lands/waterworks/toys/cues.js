/**
 * What a toy sounds like, one thing after the other: `cues(['latch', 0], ['gull', 0.9])`, each with the seconds after
 * her touch. `up` is how far over its foot it sounds.
 */
export const cues = (...list) => ({
  does: (it) => void (it.cue = 0),
  lives(it, w) {
    while (it.cue < list.length && w.time - it.at >= list[it.cue][1]) {
      const [name, , up = 12] = list[it.cue++]
      w.noise(name, it.x, it.y - up)
    }
  },
})
