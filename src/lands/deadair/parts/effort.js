/**
 * Whoever pushes against a wall moves, even if she does not get on: the ground stays to be seen, and she sees what
 * holds her. It also knows whether Up is held, for the knobs. Nothing to be seen itself; one of it serves the whole land.
 */
const kind = {
  always: true,
  push(it, w, h, input) {
    it.land.state.up = !!input.up
    if (!h.ride && !!input.left !== !!input.right) it.land.state.moved = w.time
  },
}

export const effort = () => ({ kind, w: 0, h: 0, free: true })
