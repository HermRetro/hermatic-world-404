// Nearly everything in this mine answers to E, and so nothing would be left for the handheld. Whoever keeps E
// down after the answer takes it out.
const patience = 0.3

/** After E was answered: the key stays with her handheld if she holds on to it and stands still. */
export function linger(w) {
  const h = w.hero
  const { handheld } = w.gear.tools
  if (!w.gear.has('handheld') || w.carried || h.hold || h.sit || !h.ground) return
  let held = 0
  h.hold = {
    kind: 'linger',
    stance: 'stand',
    step(her, input, dt) {
      held += dt
      const still = !(input.left || input.right || input.jump || input.down)
      const stays = input.holdUse && still && w.footing(her)
      if (stays && held < patience) return
      her.hold = null
      if (stays) handheld.use(her)
    },
  }
}
