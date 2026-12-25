import { size } from '../../tiles.js'

// The way from one place to another, looked up once in the ground as it is drawn: a list of points, each
// with how far it is from the first and how one gets there: 'walk', 'stair' where a foot is in the air for a
// moment, 'climb', 'lift', or 'bridge' where only something that moves can hold anybody.
const step = 17
const stride = 6

const old = (it) => it.era === 'then'
const holds = (it, w, x, y) =>
  w.plane.boards(x, y, old(it)) ||
  (w.plane.filled(x, y, y + 1, old(it)) && !w.plane.filled(x, y - 1, y, old(it)))

/** The floor nearest to a height in this column, if a step reaches it. */
export function floorNear(it, w, x, y, most = step) {
  for (let n = 0; n <= most; n++) {
    if (holds(it, w, x, y - n)) return y - n
    if (n && holds(it, w, x, y + n)) return y + n
  }
  return null
}

// What may carry somebody besides the ground: lifts that wait, and curved floors.
const decksOf = (it) => it.land.things.filter(({ kind }) => kind.summon || kind.floor)

// The height of such a deck here. Below it there may be a hollow nobody wants to stand in.
function deckNear(decks, w, x, y) {
  for (const one of decks) {
    if (Math.abs(one.homeX - x) >= one.w / 2) continue
    const top = one.kind.summon ? one.homeY - one.h : one.kind.floor(one, x, w)
    if (typeof top === 'number' && Math.abs(top - y) <= step) return Math.round(top)
  }
  return null
}

function walked(it, w, decks, x0, y0, x1) {
  const way = Math.sign(x1 - x0)
  const points = []
  let y = y0
  for (let x = x0; x !== x1;) {
    x += way
    const deck = deckNear(decks, w, x, y)
    const floor = deck ?? floorNear(it, w, x, y)
    points.push([x, floor ?? y, deck !== null || floor === null ? 'bridge' : 'walk'])
    y = floor ?? y
  }
  // Nobody is suddenly a stair higher: a foot goes up before it and comes down after it.
  for (let n = 1; n < points.length; n++) {
    const [before, after] = [points[n - 1][1], points[n][1]]
    const rise = after - before
    if (Math.abs(rise) <= 3) continue
    for (let k = 1; k <= stride; k++) {
      const point = points[rise < 0 ? n - k : n + k - 1]
      if (point?.[1] !== (rise < 0 ? before : after)) break
      point[1] = before + Math.round((rise * (rise < 0 ? stride - k : k)) / stride)
      point[2] = 'stair'
    }
  }
  return points
}

/**
 * A place in squares from the letter, on the ground there.
 * @param {any} it
 * @param {any} w
 * @param {any} place
 * @returns {[number, number]}
 */
export function placeOf(it, w, [col, row]) {
  const x = Math.round(it.homeX + col * size)
  const y = Math.round(it.homeY + row * size)
  return [x, it.free ? y : (floorNear(it, w, x, y, 12) ?? y)]
}

// The two ends of a lift, the nearer one first.
function endsOf(it, name, { x, y }) {
  const lift = it.land.things.find((one) => one.name === name && one.kind.summon)
  if (!lift) throw Error(it.id + ' knows no lift called ' + name)
  const [homeX, homeY] = [lift.homeX, lift.homeY - lift.h]
  const [u, v] = lift.points.at(-1)
  const [low, high] = [
    [homeX, homeY],
    [homeX + u, homeY + v],
  ]
  const gap = (end) => Math.hypot(end[0] - x, 3 * (end[1] - y))
  return gap(low) <= gap(high) ? { lift, near: low, far: high } : { lift, near: high, far: low }
}

/**
 * The way from `from` to `to`. `by` are the places in between, in squares from the letter: `[col, row]` to
 * walk to, `{ straight: [col, row] }` for a ladder, a rope or stairs of boards, `{ lift: 'id' }` to
 * ride to its other end.
 * @param {any} it
 * @param {any} w
 * @param {number[]} from
 * @param {number[]} to
 * @param {any[]} [by]
 */
export function trace(it, w, from, to, by = []) {
  const points = [{ x: from[0], y: from[1], along: 0, how: 'walk' }]
  const decks = decksOf(it)
  let last = points[0]
  const add = (x, y, how, long = Math.hypot(x - last.x, y - last.y), more = {}) => {
    last = { x, y, along: last.along + long, how, ...more }
    points.push(last)
  }
  /** @param {any} place */
  const walk = ([x, y]) => {
    for (const [u, v, how] of walked(it, w, decks, last.x, last.y, x)) add(u, v, how)
    if (last.y !== y && Math.abs(last.y - y) > step)
      throw Error(it.id + ' does not find the way to ' + x + ', ' + y + ' and ends at ' + last.y)
  }
  for (const one of by) {
    if (Array.isArray(one)) walk(placeOf(it, w, one))
    else if (one.straight) {
      const [x, y] = placeOf(it, w, one.straight)
      add(x, y, Math.abs(y - last.y) > 2 * Math.abs(x - last.x) ? 'climb' : 'stair')
    } else {
      const { lift, near, far } = endsOf(it, one.lift, last)
      walk(near)
      // As long as it would take to walk while it rises, and a second for it to set off.
      const { pace } = it.route
      const long = (lift.length / lift.speed + 1) * pace
      add(far[0], far[1], 'lift', long, { lift: one.lift })
    }
  }
  walk(to)
  // What lies in one line needs only its ends.
  return points.filter((one, n) => {
    const [before, after] = [points[n - 1], points[n + 1]]
    return !before || !after || before.y !== one.y || after.y !== one.y || after.how !== one.how
  })
}

/** Where one is after so many pixels, which way that part goes and what kind of way it is. */
export function pointOn(points, along) {
  let n = 1
  while (n < points.length - 1 && points[n].along < along) n++
  const b = points[n]
  if (!b) return { ...points[0], way: 0 }
  const a = points[n - 1]
  const u = Math.max(0, Math.min(1, (along - a.along) / (b.along - a.along || 1)))
  return {
    x: a.x + (b.x - a.x) * u,
    y: a.y + (b.y - a.y) * u,
    how: b.how,
    lift: b.lift,
    way: Math.sign(b.x - a.x),
    from: a.along,
    to: b.along,
  }
}
