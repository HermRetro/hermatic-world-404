import { weatherTypes } from '../nature/climate.js'

// Only the player's own marks go in the save. A clipping is the name of a
// collected paper, never a copy of a page or a way to read a missing one.
export const pages = 80
export const length = 160
export const knots = 160
export const wide = 64
export const tall = 40
// One bit or two per pixel. Reject clipped or overlong strokes on loading.
const drawing = (s) => {
  if (
    typeof s !== 'string' ||
    s.length > 2 + Math.ceil((wide * tall) / 3) ||
    !/^[BC][A-F][\w-]+$/.test(s)
  )
    return ''
  const bits = wide * tall * (s[0] === 'B' ? 1 : 2)
  return (s.length - 2) * 6 - (s.charCodeAt(1) - 65) === bits ? s : ''
}

const short = (s, n) => (typeof s === 'string' ? s.slice(0, n) : '')
const list = (items, n) => (Array.isArray(items) ? items.slice(0, n) : [])
const valid = (n) => Number.isInteger(n) && Math.abs(n) < 100000
export const tie = (a, b) => (a < b ? a + '/' + b : b + '/' + a)

export function notesOf(data) {
  const entries = []
  const ids = new Set()
  for (const entry of list(data?.entries, pages)) {
    const { id, x, y, minute, sky, sketch } = entry ?? {}
    if (typeof id !== 'string' || !/^[a-z0-9-]{1,36}$/.test(id) || ids.has(id)) continue
    if (!valid(x) || !valid(y)) continue
    ids.add(id)
    entries.push({
      id,
      x,
      y,
      place: short(entry.place, 80),
      port: short(entry.port, 32),
      minute: valid(minute) && minute >= 0 && minute < 1440 ? minute : 0,
      sky: weatherTypes.includes(sky) ? sky : 'clear',
      words: short(entry.words, length),
      paper: short(entry.paper, 100),
      sketch: drawing(sketch),
    })
  }
  const threads = new Set()
  for (const thread of list(data?.threads, knots)) {
    if (typeof thread !== 'string' || thread.length > 73) continue
    const [a, b] = thread.split('/')
    if (a !== b && ids.has(a) && ids.has(b) && thread === tie(a, b)) threads.add(thread)
  }
  return { entries, threads: [...threads] }
}

// Apply local edits by page. A second tab can add a sketch, or take a pin
// out, without an older, still open notebook undoing it on the next save.
export function joinNotes(theirs, before, now) {
  const stored = notesOf(theirs)
  const book = new Map(stored.entries.map((entry) => [entry.id, entry]))
  const old = new Map((before?.entries ?? []).map((entry) => [entry.id, entry]))
  for (const entry of now.entries) {
    if (
      !old.has(entry.id) ||
      (book.has(entry.id) && JSON.stringify(entry) !== JSON.stringify(old.get(entry.id)))
    )
      book.set(entry.id, entry)
    old.delete(entry.id)
  }
  for (const id of old.keys()) book.delete(id)
  const threads = new Set(stored.threads)
  const was = new Set(before?.threads)
  for (const thread of now.threads) if (!was.delete(thread)) threads.add(thread)
  for (const thread of was) threads.delete(thread)
  return notesOf({ entries: [...book.values()], threads: [...threads] })
}
