// Every way a thing has been seen: where it was, its boxes, its curved floor, its rope and its water. Things that
// move are known by a dozen such moments. For each there is a stand-in that stays like that, for her to walk on
// while the thing itself is somewhere else.
const most = 12
const near = 24
// Farther apart than this nothing in a land is.
const farthest = 1e4
const round = Math.round

/** Whether a thing can carry her, stop her, be climbed or swum in. */
export const bodily = ({ kind }) => !!(kind.box || kind.floor || kind.rope || kind.pool)

const aboutOf = (it, w) =>
  typeof it.kind.floorAt === 'function' ? it.kind.floorAt(it, w) : (it.kind.floorAt ?? {})

function floorOf(it, w) {
  const left = Math.floor(it.x - it.w / 2)
  const heights = []
  // What sinks under her is where she stands on it, or she would leap from higher than she ever can.
  const { floor, borne = floor } = it.kind
  for (let x = left; x <= it.x + it.w / 2 + 1; x++)
    heights.push(Math.abs(x - it.x) > it.w / 2 ? null : (borne.call(it.kind, it, x, w) ?? null))
  return { left, heights, about: { ...aboutOf(it, w) } }
}

/** What a thing is like right now. `here` is false where neither page shows it. */
export function poseOf(w, it) {
  const { x, y, kind } = it
  const here = !it.gone && !!w.sideOf(it)
  const pose = { x, y, here, boxes: [], floor: null, rope: null, pools: [] }
  if (!here) return pose
  if (kind.box) pose.boxes = w.boxesOf(it)
  if (kind.floor) pose.floor = floorOf(it, w)
  if (kind.rope) pose.rope = kind.rope(it, w) ?? null
  if (kind.pool) pose.pools = w.poolsOf(it).map((one) => ({ ...one, ball: one.ball && { ...one.ball } }))
  return pose
}

const ends = ({ heights }) =>
  [0, 0.25, 0.5, 0.75, 1].map((u) => heights[round(u * (heights.length - 1))])
const apart = (a, b, slack) => (a === null || b === null ? a !== b : Math.abs(a - b) > slack)
/** Whether two moments are too much alike to tell apart. */
export function alike(a, b, slack = near) {
  if (a.here !== b.here || a.boxes.length !== b.boxes.length || a.pools.length !== b.pools.length)
    return false
  if (Math.abs(a.x - b.x) > slack || Math.abs(a.y - b.y) > slack || !a.rope !== !b.rope) return false
  const box = (one, n) =>
    Math.abs(one.left - b.boxes[n].left) <= slack && Math.abs(one.top - b.boxes[n].top) <= slack
  const pool = (one, n) =>
    ['left', 'top', 'right', 'bottom'].every((side) => Math.abs(one[side] - b.pools[n][side]) <= slack)
  if (!a.boxes.every(box) || !a.pools.every(pool)) return false
  if (a.rope && a.rope.some((one, n) => apart(one, b.rope[n], slack))) return false
  if (!a.floor || !b.floor) return !a.floor === !b.floor
  const other = ends(b.floor)
  if ((a.floor.about.side ?? 'top') !== (b.floor.about.side ?? 'top')) return false
  return ends(a.floor).every((one, n) => !apart(one, other[n], slack / 2))
}

// It has the thing's name, page and place, but nothing that is done to it reaches the thing. It is a copy: a thing
// that others are made after is no plain table any more, see `things.js`, and all the world waits for it.
function standIn(it, pose) {
  const { floor, rope, x, y } = pose
  const { grip, floor: bends, rope: hangs } = it.kind
  const kind = { grip, box: it.kind.box, pool: it.kind.pool }
  if (bends) {
    kind.floor = (own, at) => floor?.heights[round(at) - floor.left] ?? null
    kind.floorAt = floor?.about ?? {}
  }
  if (hangs) kind.rope = () => rope
  return Object.create(Object.prototype, {
    ...Object.getOwnPropertyDescriptors(it),
    x: { value: x },
    y: { value: y },
    kind: { value: kind },
    real: { value: it },
  })
}

/** A pose with what stands in for the thing: her own ground, the boxes, floors, ropes and pools for `w`. */
function ready(it, pose) {
  // A floor that is hers alone goes by what she does. No moment of it can stand in for that.
  const thing = pose.floor?.about.hers ? it : standIn(it, pose)
  pose.thing = thing
  for (const one of [...pose.boxes, ...pose.pools]) one.thing = thing
  return pose
}

// Open for somebody else, who has just been let in: no way for her.
const lent = (it) => !!it.kind.admit && !!it.guest

/** Collects the poses of the things of a land, by their ids. */
export function album(w) {
  const all = new Map()
  const slacks = new Map()

  function note(it) {
    if (lent(it)) return
    const now = poseOf(w, it)
    const known = all.get(it.id)
    if (!known) return void all.set(it.id, [ready(it, now)])
    const slack = slacks.get(it.id) ?? near
    if (known.some((one) => alike(one, now, slack))) return
    known.push(ready(it, now))
    if (known.length > most) thin(it.id, slack * 2)
  }
  // A long way is known by fewer places along it, not by its beginning only.
  function thin(id, slack) {
    const kept = []
    for (const one of all.get(id)) if (!kept.some((other) => alike(other, one, slack))) kept.push(one)
    slacks.set(id, slack)
    if (kept.length > most && slack < farthest) return thin(id, slack * 2)
    // What has another number of boxes every time is never alike, however far one looks: every so many stays.
    all.set(
      id,
      kept.length > most ? kept.filter((one, n) => n % Math.ceil(kept.length / most) === 0) : kept,
    )
  }
  return {
    all,
    note,
    /** How it is by itself comes first. */
    rest(it) {
      if (lent(it) && all.has(it.id)) return
      const now = ready(it, poseOf(w, it))
      const others = (all.get(it.id) ?? []).filter((one) => !alike(one, now, 4))
      all.set(it.id, [now, ...others])
    },
    count: () => [...all.values()].reduce((sum, list) => sum + list.length, 0),
  }
}

/** Places on top of whatever would hold her, as `[x, y]`: the ends and the middle of boxes and floors. */
export function tops({ boxes, floor }) {
  const list = boxes
    .filter((b) => b.right - b.left >= 16)
    .flatMap((b) => [b.left + 4, (b.left + b.right) / 2, b.right - 4].map((x) => [x, b.top]))
  if (floor)
    for (const [n, y] of ends(floor).entries())
      if (y !== null) list.push([floor.left + (n / 4) * (floor.heights.length - 1), y])
  return list
}
