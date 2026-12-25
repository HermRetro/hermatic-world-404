// The fold. The hill is a ring of eighty squares: whoever walks out of it at one end comes in at the other,
// over ground that looks the same, so that nobody can see it happen. Which hill of the eight it is stands in
// `land.kept.hill`, 0 once the road is only a road again.
export const period = 80
/** Columns of the two foldlines, and the row above which her feet count. */
export const [west, east, under] = [100, 180, 30]
export const last = 8

const size = 16
export const fresh = { hill: 1, answered: false }

/** Whether the tree stands tall, small, or tall on the other side. The name is that of its page. */
export function treeOf(land, w) {
  const { hill } = land.kept
  if (hill === 5) return 'turned'
  return hill === 1 || hill === 2 ? (w.on(land, 'evergreen') ? 'tall' : 'now') : 'tall'
}

/** Whether the hill stands there the other way round. */
export const turned = (land) => land.kept.hill === 5

/** The lamp is out in the second hill, until it is hers, and in the last one. */
export function lampLit(w) {
  const land = w.lands.get('samehill')
  const { hill } = land.kept
  return hill !== 8 && (hill !== 2 || !!w.on(land, 'lamp'))
}

/** She has done what this hill wanted. The next one comes when she next crosses a foldline. */
export function answer(land, w) {
  if (!land.kept.hill || land.kept.answered) return
  land.kept.answered = true
  w.save()
}

/** The hill stands as it stood the first time: from now on both dips are open. */
export function unfold(land, w) {
  land.kept.hill = 0
  land.kept.answered = false
  w.set(land, 'kept', true, true)
  dress(land, w)
}

/** Puts another hill there, 0 for none: for the milestone, once she may turn it. */
export function become(land, w, hill) {
  land.kept.hill = hill
  land.kept.answered = false
  dress(land, w)
  w.save()
}

const next = (land, w) => become(land, w, Math.min(last, land.kept.hill + 1))

// Never while she stands where a bough would grow.
function dress(land, w) {
  const tree = treeOf(land, w)
  if (tree !== land.state.tree) w.change(land, { tree }, { if: 'wait' })
}

export function ground(land, w) {
  land.state.tree = treeOf(land, w)
}

export function start(land, w) {
  land.state.inside = within(land, w.hero)
}

const lineOf = (land, col) => land.left + col * size
const within = (land, h) => !!h && h.x >= lineOf(land, west) && h.x < lineOf(land, east)

/** Moves her by the whole ring, if she has just walked out of it. Belongs into the `step` of the land. */
export function step(land, w) {
  const h = w.hero
  const { state, kept } = land
  dress(land, w)
  // Below the ground, on the clothesline and in the time before the hill nothing is folded.
  if (!kept.hill || h.old || h.ride || h.y > land.top + under * size) {
    state.inside = within(land, h)
    return
  }
  if (within(land, h)) {
    if (!state.inside && kept.answered) next(land, w)
    state.inside = true
    return
  }
  if (!state.inside) return
  const way = h.x < lineOf(land, west) ? 1 : -1
  // Eastwards an unanswered hill lets her go. Only the fifth wants just that.
  if (way < 0 && !kept.answered && kept.hill !== 5) {
    state.inside = false
    return
  }
  if (w.shift(way * period * size) && (kept.answered || way < 0)) next(land, w)
}
