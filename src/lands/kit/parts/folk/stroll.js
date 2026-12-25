import { stand, stride } from '../../steer.js'
import { within } from '../../hours.js'

// Walking about near home: between two places, or to another one when something has happened.
const pace = 34

/** Lets them stand on whatever is under them, or fall. */
export function balance(it, w, dt) {
  if (!it.free) stand(w, it, dt)
}

// Opens a shut door right before them, as on a route. Says whether the way is free now.
function letIn(it, w) {
  const ahead = (b) => (it.dir > 0 ? b.left - it.x : it.x - b.right)
  const box = w.boxes.find(
    (b) => b.thing.kind.admit && b.top < it.y && b.bottom >= it.y && ahead(b) >= 0 && ahead(b) < it.w,
  )
  box?.thing.kind.admit(box.thing, w, it)
  return !!box && !w.boxesOf(box.thing).length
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
  const astray = !it.under?.land && Math.abs(goal.y - it.y) >= 40
  if (!it.awake || (unseen && (astray || (sits && Math.abs(far) >= 1)))) {
    it.x = goal.around
    it.y = goal.y
    return arrive(it, goal)
  }
  if (Math.abs(far) < 1) return arrive(it, goal)
  if (sits || it.busy || it.stuck > w.time || Math.abs(goal.y - it.y) > 150) return (it.walking = false)
  it.walking = true
  it.dir = Math.sign(far)
  if (!stride(w, it, it.dir * Math.min(pace * dt, Math.abs(far)))) return
  if (letIn(it, w)) return
  it.stuck = w.time + 4
  it.walking = false
  it.turn++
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
