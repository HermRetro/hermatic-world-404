// When the time cannot go on it says why: three short dashes where something touches her, or a thing of hers.
const R = Math.round
const [ink, light] = ['#2a2440', '#fff3bb']

const kind = {
  always: true,
  layer: 9,
  // Only what is near the picture gets painted, so it goes to where it is needed.
  step(it) {
    const { stuck } = it.land.state
    if (stuck?.x !== undefined) [it.x, it.y] = [stuck.x, stuck.y]
  },
  near(it, b, w) {
    const { stuck } = it.land.state
    if (!stuck || stuck.x === undefined) return
    const spread = w.reduced ? 0 : Math.floor(w.time * 5) % 2
    const y = R(stuck.y) - (stuck.by === w.hero ? 38 : (stuck.by?.h ?? 16) + 4) - spread
    for (const [u, long] of [
      [-9, 5],
      [-1, 7],
      [7, 5],
    ]) {
      b.d(ink, R(stuck.x) + u - 1, y - long - 1, 4, long + 2)
      b.d(light, R(stuck.x) + u, y - long, 2, long)
    }
  },
}
export const held = () => ({ kind, id: 'held', x: 0, y: 0, free: true })
