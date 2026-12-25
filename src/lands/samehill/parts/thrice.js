import { at } from '../../kit/place.js'
import { east, hillAt, period, sight, west } from '../fold.js'

// What stands beside the road stands there three times: on the ring, and once more on the stretch of road
// before each of its ends, because she sees over the foldlines. Each of the three says which hill it belongs
// to and changes only while nobody can see it. So the stone ahead is already that of the hill that comes,
// and the one behind her stays as it was until she has lost sight of it.
const size = 16
const stretches = [-1, 0, 1]
/** The fifth hill is the mirror of all others. */
export const placeIn = (hill, col) => (hill === 5 ? 280 - col : col)
// As far as the road before and behind the ring looks like the road on it.
const seen = (col) => col >= west - 20 && col < east + 20

/**
 * `spec` stands at `col` in every hill, and at the mirror of that in the fifth. Its kind finds the hill it
 * shows in `it.hill`, and is not there while `it.hill` is null.
 */
export function thrice(name, col, row, spec) {
  const kind = {
    ...spec.kind,
    // One that comes near by a fold is wanted in the same picture.
    always: true,
    start(it, w) {
      show(it, due(it.land, it))
      spec.kind.start?.(it, w)
    },
  }
  return stretches.map((stretch) => {
    const cols = [col, 280 - col].map((one) => one + stretch * period)
    const id = name + ['-west', '', '-east'][stretch + 1]
    return at(cols.find(seen), row, { ...spec, kind, id, of: name, place: col, stretch })
  })
}

const twins = (land) => (land.state.thrice ??= land.things.filter((it) => it.of))
const xOf = (it, hill) =>
  it.land.left + (placeIn(hill, it.place) + it.stretch * period) * size + size / 2

/** The round she is in, or the next one for the road ahead of a hill she has not answered. */
const roundAt = (land, stretch) =>
  (land.state.circuits ?? 0) + (stretch < 0 && land.kept.hill && !land.kept.answered ? 1 : 0)

function show(it, { hill, round }) {
  const col = placeIn(hill, it.place) + it.stretch * period
  it.hill = seen(col) ? hill : null
  it.shown = hill
  it.round = round
  if (it.hill !== null) it.x = xOf(it, hill)
}

const due = (land, it) => ({ hill: hillAt(land, it.stretch), round: roundAt(land, it.stretch) })

/** Once a step, after the fold. */
export function standing(land, w) {
  const all = twins(land)
  const { folded } = land.state
  // She has been moved by one stretch, and what she saw there she sees here.
  if (folded) {
    const before = new Map(all.map((it) => [it.of + it.stretch, { hill: it.shown, round: it.round }]))
    for (const it of all) show(it, before.get(it.of + (it.stretch - folded)) ?? due(land, it))
  }
  const h = w.hero
  const far = (it, hill) =>
    Math.abs(xOf(it, hill) - h.x) > sight || !seen(placeIn(hill, it.place) + it.stretch * period)
  for (const it of all) {
    const next = due(land, it)
    if (it.shown === next.hill && it.round === next.round) continue
    if (far(it, next.hill) && far(it, it.shown)) show(it, next)
  }
}

/**
 * What she has done to a thing in one hill, the same for all three of it: `deed(it, 'open', true)`. Asked
 * for with two arguments it answers what stands, or null while nobody has done anything.
 */
export function deed(it, name, ...value) {
  const deeds = (it.land.state.deeds ??= {})
  const key = it.shown + ' ' + it.of + ' ' + name
  if (value.length) deeds[key] = value[0]
  return deeds[key] ?? null
}
