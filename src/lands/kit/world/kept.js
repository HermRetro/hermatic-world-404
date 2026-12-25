export { pack, unpack } from './pack.js'

// Plain values only: numbers, short texts, truths and lists of them.
const plain = (value) =>
  Number.isFinite(value) ||
  ['string', 'boolean'].includes(typeof value) ||
  (Array.isArray(value) && value.every(plain))
const table = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})

// Of the same sort as in a new game. What a list holds is known from its first value.
function alike(a, b) {
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) return false
  return !Array.isArray(a) || !b.length || a.every((one) => alike(one, b[0]))
}

// More than this no land may write. A browser has room for about 5 MB, but every save writes all of it.
const most = 2400
/** @type {(id: string, problem: string) => void} */
const complain = (id, problem) => {
  if (import.meta.env?.PROD) return
  console.warn('What ' + id + ' keeps ' + problem)
}

/** So long she must have been elsewhere before coming back counts as another visit, in seconds. */
const absence = 180
/** So long after it could not be written down it is tried again, in seconds. */
const patience = 10

/**
 * What a land remembers besides names. Its definition says with `fresh` what a new game starts from;
 * everything of the land reads and writes `land.kept`, and the save takes it along.
 */
export function kept(w) {
  // As it was saved, for the lands that have not been raised yet.
  let saved = {}
  let visits = {}
  // When she was last in each land since the game was loaded.
  const been = new Map()
  let played = 0
  // What had been found when the world was last written down, and whether anything else is new.
  let written = new Set()
  let news = false
  // When somebody last tried to write it down, with what was found by then, until it is known to have worked.
  let tried = { at: -Infinity, found: written, failed: false }
  const warned = new Set()
  // What the lands began with that were raised since. Only what has changed from there is news.
  w.begun = {}

  /** Gives a land its values: saved ones where they still make sense, fresh ones everywhere else. */
  w.recall = (land) => {
    const { fresh = {} } = land.def
    const old = table(saved[land.id])
    land.kept = structuredClone(fresh)
    for (const name of Object.keys(fresh))
      if (plain(old[name]) && alike(old[name], fresh[name])) land.kept[name] = structuredClone(old[name])
    w.begun[land.id] = structuredClone(land.kept)
  }

  /** Another land's values, for reading only. */
  w.keptOf = (id) => w.lands.get(id)?.kept ?? table(saved[id])

  /** How often she has come to a land. While she is there this visit counts, so it is 1 the first time. */
  w.visits = (id) => visits[id] ?? 0

  /** She is in a land: called every step, whatever she does there. */
  w.arrive = (id) => {
    const last = been.get(id)
    been.set(id, played)
    if (last !== undefined && played - last < absence) return
    visits[id] = w.visits(id) + 1
  }
  w.elapse = (dt) => {
    played += dt
  }

  /** Takes over what was saved. Whatever belongs to a land that is not here stays as it is. */
  w.remember = (values) => {
    saved = table(values)
    visits = {}
    been.clear()
    w.begun = {}
    news = false
    written = new Set(w.found)
    tried = { at: -Infinity, found: written, failed: false }
    for (const land of w.lands.values()) w.recall(land)
  }

  /** How often she had come to each land, as it was saved. */
  w.recount = (counted) => {
    visits = Object.fromEntries(
      Object.entries(table(counted)).filter(([, n]) => Number.isInteger(n) && n > 0),
    )
  }

  // What does not survive being written down is a mistake of the land, and not worth losing the rest for.
  function memory(land) {
    const all = { ...table(saved[land.id]) }
    for (const [name, value] of Object.entries(land.kept))
      if (plain(value)) all[name] = structuredClone(value)
      else if (!warned.has(land.id + name)) {
        warned.add(land.id + name)
        complain(land.id, 'under ' + name + ' is no plain value')
      }
    const { length } = JSON.stringify(all)
    if (length > most && !warned.has(land.id)) {
      warned.add(land.id)
      complain(land.id, 'takes ' + length + ' signs, ' + most + ' are allowed')
    }
    return all
  }

  /** Everything worth saving. What nobody here knows is written back unread: other lands, other names. */
  w.memories = () => {
    tried = { at: played, found: new Set(w.found), failed: true }
    const all = { ...saved }
    for (const land of w.lands.values()) if (land.def.fresh) all[land.id] = memory(land)
    return { kept: all, visits: { ...visits } }
  }

  /** The last `memories` have arrived where they are kept. */
  w.written = () => {
    written = tried.found
    tried.failed = news = false
    w.begun = {}
  }

  /** Has the world written down soon. What is found, kept or mended for good does that by itself. */
  w.save = () => {
    news = true
  }
  const changed = () => w.found.size !== written.size || [...w.found].some((name) => !written.has(name))
  /** Whether something new, or what is `due` from the last time, is waiting to be written down. Asked every step. */
  w.unwritten = (due = false) =>
    played - tried.at >= (tried.failed ? patience : 1) && (due || news || changed())
}
