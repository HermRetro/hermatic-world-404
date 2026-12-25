import { isRight } from './puzzles/as-it-was.js'

// The fold. The hill is a ring of eighty squares: whoever walks out of it at one end comes in at the other,
// over ground that looks the same, so that nobody can see it happen. Which hill of the eight it is stands in
// `land.kept.hill`, 0 once the road is only a road again.
export const period = 80
/** Columns of the two foldlines, and the row above which her feet count. */
export const [west, east, under] = [100, 180, 30]
export const last = 8
/** Farther than this, in pixels, nobody sees anything: the fog is full and the picture ends. */
export const sight = 304

const size = 16
/** `sips` is how much of the tea of the seventh hill she has drunk. */
export const fresh = { hill: 1, answered: false, sips: 0 }

/** Whether the tree stands tall, small, or tall on the other side. The name is that of its page. */
export function treeOf(land, w) {
  const { hill } = land.kept
  if (hill === 5) return 'turned'
  return hill === 1 || hill === 2 ? (w.on(land, 'evergreen') ? 'tall' : 'now') : 'tall'
}

/** Whether the hill stands there the other way round. */
export const turned = (land) => land.kept.hill === 5

/** The lamp is out in the second hill and in the last one, until she has lit it. */
export function lampLit(w) {
  const land = w.lands.get('samehill')
  const { hill, answered } = land.kept
  if (hill === 8) return isRight(land, 'lamp')
  return hill !== 2 || answered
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
  if (hill !== land.kept.hill) land.kept.sips = 0
  // Turned up again, the last hill is as wrong as it was.
  if (hill === last) land.kept.right = 0
  land.kept.hill = hill
  land.kept.answered = false
  land.state.rounds = 0
  // Whatever she did there the last time has never happened.
  for (const key of Object.keys(land.state.deeds ?? {}))
    if (key.startsWith(hill + ' ')) delete land.state.deeds[key]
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

/** Where she is does not count before the first step: a save brings her in after the land. */
export function start(land) {
  land.state.inside = null
}

const lineOf = (land, col) => land.left + col * size
const inside = (land, x) => x >= lineOf(land, west) && x < lineOf(land, east)
const within = (land, h) => !!h && inside(land, h.x)

/**
 * Which hill a stretch of road belongs to: 0 the ring itself, -1 what lies before its western end, 1 what lies
 * past its eastern one. Whatever she walks towards is already the hill that comes.
 */
export function hillAt(land, stretch) {
  const { hill, answered } = land.kept
  if (!hill || !stretch) return hill
  return answered || (stretch > 0 && hill === 5) ? Math.min(last, hill + 1) : hill
}

/**
 * For the loose things of the ring, those whose kind says `ringed: true`, once a step. A thing has one place
 * and no copies. It lies on that side of a foldline on which she can see it, and is moved to the other side
 * only while neither place is in sight.
 */
export function keepNear(it, w) {
  const { land } = it
  const h = w.hero
  if (it === w.carried || h.y > land.top + (under + 1) * size) return
  const round = period * size
  const goal = within(land, h)
    ? it.x + round * Math.round((h.x - it.x) / round)
    : it.x - round * Math.floor((it.x - lineOf(land, west)) / round)
  if (goal === it.x || Math.abs(it.x - h.x) < sight || Math.abs(goal - h.x) < sight) return
  if (it.y > land.top + under * size) return
  // Only the ring repeats itself, and a little of it on both sides.
  const outside = (x) => x < lineOf(land, west - 20) || x >= lineOf(land, east + 20)
  if (outside(it.x) || outside(goal)) return
  const dx = goal - it.x
  it.x = goal
  it.kind.shifted?.(it, w, dx)
}
const around = (w) =>
  w.awake.filter((it) => it.kind.ringed && !it.gone && Math.abs(it.x - w.hero.x) < sight + 80)

/** Moves her by the whole ring, if she has just walked out of it. Belongs into the `step` of the land. */
export function step(land, w) {
  const h = w.hero
  const { state, kept } = land
  dress(land, w)
  state.folded = 0
  state.inside ??= within(land, h)
  // Below the ground, on the clothesline and in the time before the hill nothing is folded.
  if (!kept.hill || h.old || h.ride || h.y > land.top + under * size) {
    state.inside = within(land, h)
    return
  }
  // Whoever has left an answered hill by the clothesline finds the next one when she comes back.
  if (kept.answered && h.x > lineOf(land, east) + sight + 80) next(land, w)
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
  if (!w.shift(way * period * size, { also: around(w) })) return
  state.folded = way
  if (kept.answered || way < 0) next(land, w)
  // How often she has come round without having answered.
  else {
    state.rounds = (state.rounds ?? 0) + 1
    state.circuits = (state.circuits ?? 0) + 1
  }
}
