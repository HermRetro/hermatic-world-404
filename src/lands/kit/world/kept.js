// Plain values only: numbers, short texts, truths and lists of them.
const plain = (value) =>
  ['number', 'string', 'boolean'].includes(typeof value) || (Array.isArray(value) && value.every(plain))
const alike = (a, b) => typeof a === typeof b && Array.isArray(a) === Array.isArray(b)

/**
 * What a land remembers besides names. Its definition says with `fresh` what a new game starts from;
 * everything of the land reads and writes `land.kept`, and the save takes it along.
 */
export function kept(w) {
  // As it was saved, for the lands that have not been raised yet.
  let saved = {}

  /** Gives a land its values: saved ones where they still make sense, fresh ones everywhere else. */
  w.recall = (land) => {
    const { fresh = {} } = land.def
    const old = saved[land.id] ?? {}
    land.kept = structuredClone(fresh)
    for (const name of Object.keys(fresh))
      if (plain(old[name]) && alike(old[name], fresh[name])) land.kept[name] = structuredClone(old[name])
  }

  /** Another land's values, for reading only. */
  w.keptOf = (id) => w.lands.get(id)?.kept ?? saved[id] ?? {}

  /** Takes over what was saved. Whatever belongs to a land that is not here stays as it is. */
  w.remember = (values) => {
    saved = values && typeof values === 'object' ? values : {}
    for (const land of w.lands.values()) w.recall(land)
  }

  /** Everything worth saving, with the lands nobody has raised written back unread. */
  w.memories = () => {
    const all = { ...saved }
    for (const land of w.lands.values()) if (land.def.fresh) all[land.id] = structuredClone(land.kept)
    return all
  }
}
