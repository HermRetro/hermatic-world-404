// The cup, the coat and the snail may be carried into the marsh, and are things of the marsh while they lie
// there. Here everything of the hill is found by its name, wherever it is.
const known = new WeakMap()

export function thing(land, name) {
  if (!known.has(land)) known.set(land, new Map())
  const names = known.get(land)
  const it = names.get(name) ?? land.things.find((one) => one.name === name)
  if (it) names.set(name, it)
  return it
}

/** The hill a thing belongs to, also while it lies somewhere else. */
export const homeland = (it) => it.native ?? it.land
