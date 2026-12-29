// What is drawn in pencil: thin, grey, a little wobbly. The eraser takes it away where it passes, and the stub that
// hops after it puts it back. A line between two drawings is a signal while it is gone, and then the ink runs from
// the one into the other.
const lead = '#8b8fa8'
const crumb = '#555d80'
/** So long the stub needs for one drawing. */
const drawing = 0.6
const R = Math.round

const gone = (it, w) => (it.sets ? w.on(it.land, it.sets) : it.rubbed)

/** Whether real ink holds the line. Then nobody can rub it out. */
export const held = (it) =>
  !!it.sets &&
  it.land.things.some(
    (one) =>
      one.kind.outline && one.joins.some(({ open }) => open === it.sets) && (one.real || one.turn),
  )

/** A line that is still there and can go, and that something waits for. */
export const waits = (it, w) => !!it.sets && !gone(it, w) && !held(it)

function set(it, w, rubbed) {
  it.rubbed = rubbed
  it.at = w.time
  if (it.sets) w.set(it.land, it.sets, rubbed)
}

/** Rubs it out. False if it was gone already or cannot go. */
export function rub(it, w) {
  if (gone(it, w) || held(it)) return false
  if (it.spring > w.time) it.spring = w.time + 8
  set(it, w, true)
  return true
}

/** Draws it again: the same line, or the next thing that came to mind. */
export function redraw(it, w) {
  if (!gone(it, w)) return false
  if (it.arts) it.n = (it.n + 1) % it.arts.length
  set(it, w, false)
  return true
}

const pixels = new WeakMap()
function pixelsOf(art) {
  if (pixels.has(art)) return pixels.get(art)
  const all = []
  for (const line of art)
    for (let i = 1; i < line.length; i++) {
      const [[x, y], [X, Y]] = [line[i - 1], line[i]]
      const long = Math.max(Math.abs(X - x), Math.abs(Y - y), 1)
      for (let n = 0; n < long; n++) all.push([R(x + ((X - x) * n) / long), R(y + ((Y - y) * n) / long)])
    }
  pixels.set(art, all)
  return all
}

const kind = {
  pencil: true,
  // Wind a little spring on the pencil mark. When the eraser rubs
  // through it the spring keeps a narrow gap until it winds down.
  touchedBy: {
    key(it, w) {
      it.spring = w.time + (gone(it, w) ? 8 : 18)
      w.noise('key-ratchet', it.x, it.y)
    },
  },
  winds: true,
  acceptsTool: (it, w) => !!it.sets && !held(it),
  toolPoint: (it) => ({ x: it.x, y: it.y - 14 }),
  layer: 1,
  start(it) {
    it.rubbed = false
    it.spring = 0
    it.at = -9
    it.n = 0
  },
  paint(it, b, w) {
    const rubbed = gone(it, w)
    const all = pixelsOf(it.arts[it.n])
    const drawn = rubbed || w.reduced ? 1 : Math.min(1, (w.time - it.at) / drawing)
    const last = all.length * drawn
    for (let n = 0; n < last; n++) {
      const [u, v] = all[n]
      if (!rubbed) b.d(lead, it.x + u, it.y + v)
      else if (n % 9 === 0) b.d(crumb, it.x + u + (n % 3) - 1, it.y + v)
    }
    if (!rubbed) it.more?.(it, b, w, lead)
    if (it.sets && it.spring > w.time && !held(it)) {
      for (let n = 0; n < Math.min(8, Math.ceil(it.spring - w.time)); n++)
        b.d(rubbed ? '#8ff2ef' : '#ffcc87', it.x - 2 + (n % 2) * 2, it.y - 4 - 3 * n, 4, 2)
    }
  },
}

/** Something the stub has drawn on the wall. `arts` are lists of lines in pixels from its foot, one after the other. */
export const doodle = (arts) => ({ kind, arts, free: true })

/**
 * A line between two outlines.
 * @param {{ id?: string, to: number[], sets: string, [more: string]: any }} options `to` columns and rows from the
 * middle of its square's foot, `sets` the signal that is on while it is rubbed out, `more(it, b, w, color)` paints
 * what else belongs to it
 */
export const pencilled = ({ to: [across, down], ...more }) => {
  const long = 16 * Math.max(Math.abs(across), Math.abs(down))
  const line = Array.from({ length: long + 1 }, (_, n) => [
    R((16 * across * n) / long + Math.sin(n * 0.7) * 0.7),
    R((16 * down * n) / long),
  ])
  return { ...more, arts: [[line]], free: true, kind }
}
