// A thing that somebody touched rings again and again, slower and slower.
export const slowing = (turns) => (it, w) => {
  if (it.due === undefined || w.time < it.due) return
  it.turn++
  it.due = it.turn < turns ? w.time + 0.16 + 0.05 * it.turn : undefined
  w.call('tick', it.x, it.y - it.up, it, 56)
}

export const spin = (it, w) => {
  it.turn = 0
  it.due = w.time
}

// Iron carries a sound much faster than the air does: the other end of the rail says it almost at once.
export const along = (far) => ({
  does(it, w) {
    it.due = w.time + Math.abs(far) / 1400
  },
  goes(it, w) {
    if (it.due === undefined || w.time < it.due) return
    it.due = undefined
    w.call('clank', it.x + far, it.y - 4, it, 120)
  },
})

// Something that is let fall, and is heard a while afterwards where it has come to.
export const later = (wait, dx, dy, name, range) => ({
  does(it, w) {
    it.due = w.time + wait
  },
  goes(it, w) {
    if (it.due === undefined || w.time < it.due) return
    it.due = undefined
    w.call(name, it.x + dx, it.y + dy, it, range)
  },
})
