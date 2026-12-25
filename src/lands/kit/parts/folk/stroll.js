import { within } from './hours.js'

// Walking about near home: between two places, or to another one when something has happened.
const pace = 34

const old = (it) => it.era === 'then'
const carrier = (it, w, x, y) => {
  for (const b of w.boxes)
    if (b.thing !== it && Math.round(b.top) === y && b.left <= x && b.right > x) return b.thing
  return null
}
const stands = (it, w, x, y) =>
  w.plane.filled(x, y, y + 1, old(it)) || w.plane.boards(x, y, old(it)) || !!carrier(it, w, x, y)
const open = (it, w, x, y) => !w.plane.filled(x, y - 30, y - 3, old(it))

// One pixel along the ground, up and down slopes. False where it ends.
function pad(it, w, way) {
  const x = Math.round(it.x) + way
  for (const rise of [0, -1, 1, -2, 2, -3, 3]) {
    const y = it.y + rise
    if (!stands(it, w, x, y) || (rise >= 0 && w.plane.filled(x, y - 1, y, old(it)))) continue
    if (!open(it, w, x + way * 5, y)) return false
    it.x = x
    it.y = y
    return true
  }
  return false
}

export function balance(it, w, dt) {
  if (it.free) return
  const x = Math.round(it.x)
  it.under = carrier(it, w, x, it.y)
  if (it.under || stands(it, w, x, it.y)) {
    it.vy = 0
    return
  }
  it.vy = Math.min(420, (it.vy ?? 0) + 900 * dt)
  for (let n = Math.ceil(it.vy * dt); n > 0 && !stands(it, w, x, it.y); n--) it.y++
}

// Where somebody belongs just now, as a distance from the letter in the map.
function post(it, w) {
  const spot = it.at?.find(
    ({ when, hour }) => (when === undefined || w.meets(it, when)) && (!hour || within(it.hour, hour)),
  )
  const [col, row] = spot?.to ?? [0, 0]
  const x = it.homeX + col * 16
  const stroll = it.strolls ? it.strolls[it.turn % it.strolls.length] * 16 : 0
  return { x: x + stroll, around: x, y: it.homeY + row * 16, face: spot?.face ?? it.face, spot }
}

/** Walks to where they belong now, if they are not there. */
export function goTo(it, w, dt, unseen) {
  const goal = post(it, w)
  it.spot = null
  const far = goal.x - it.x
  const { sits } = it.look
  // Nobody sees how people get from one floor to another, or how a stool is moved.
  // A lift may have taken them somewhere else.
  const astray = !it.under && Math.abs(goal.y - it.y) >= 40
  if (!it.awake || (unseen && (astray || (sits && Math.abs(far) >= 1)))) {
    it.x = goal.around
    it.y = goal.y
    return arrive(it, goal)
  }
  if (Math.abs(far) < 1) return arrive(it, goal)
  if (sits || it.busy || it.stuck > w.time || Math.abs(goal.y - it.y) > 150) return (it.walking = false)
  it.walking = true
  it.dir = Math.sign(far)
  it.stride += pace * dt
  for (; it.stride >= 1; it.stride--)
    if (Math.abs(goal.x - it.x) >= 1 && !pad(it, w, it.dir)) {
      it.stuck = w.time + 4
      it.walking = false
      it.turn++
      return
    }
}

function arrive(it, goal) {
  it.spot = goal.spot
  if (it.walking) it.since = it.clock
  it.walking = false
  if (goal.face) it.dir = goal.face
  if (it.strolls && it.clock - it.since > 7 + ((it.seed + it.turn * 5) % 6)) {
    it.turn++
    it.since = it.clock
  }
}
