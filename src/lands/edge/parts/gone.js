// Takes things away for good as soon as a signal is on, also after the game was loaded.
const kind = {
  always: true,
  step(it, w) {
    if (w.ticks % 6 || !w.meets(it)) return
    for (const one of it.land.things) if (it.leaves.includes(one.name) && !one.gone) one.gone = true
  },
}

/** `what` a list of ids that are not there while `when` holds. */
export const gone = ({ what, ...more }) => ({ kind, free: true, w: 1, h: 1, leaves: what, ...more })
