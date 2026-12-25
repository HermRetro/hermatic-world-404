// The one water of the house and the three animals in it, as plain rules without a picture.
//
// b, n, w and t are the marks in the Baths, the Nave, the Well and the Tank. The newt is one mark of the
// vessel it lies in, and no control can move it.

/** What a new game begins with: `land.kept`, saved whole and nothing beside it. */
export const fresh = {
  b: 0,
  n: 2,
  w: 1,
  t: 3,
  newt: 't',
  // Where it is, and whether somebody has sat beside it long enough.
  eel: 'w',
  asleep: false,
  otter: 'n',
  // The machines whose jar has been filled, one letter each.
  fed: '',
}

/** The row each mark stands level with. The first is the floor. */
export const rows = {
  b: [20, 17, 13],
  n: [60, 53, 45, 37],
  w: [74, 67, 60],
  t: [60, 53, 45, 37],
}

/** Every control moves one mark, from one vessel to one other. */
export const controls = {
  plug: ['b', 'n'],
  sluice: ['n', 'w'],
  pump: ['w', 'b'],
  screw: ['n', 't'],
  tap: ['t', 'w'],
}

/** The row the water of a vessel is level with. */
export const surface = (state, vessel) => rows[vessel][state[vessel]]

const most = (vessel) => rows[vessel].length - 1
const loose = (state, vessel) => state[vessel] - (state.newt === vessel ? 1 : 0)

/** Which vessel keeps a control from turning: the one with nothing to give, the one with no room, or null. */
export function blame(state, control) {
  const [from, to] = controls[control]
  if (loose(state, from) < 1) return from
  return state[to] >= most(to) ? to : null
}

// Only through these two is there a way for whoever swims. The pump has a strainer, the others are too narrow.
const wide = new Set(['plug', 'sluice'])

/**
 * What the house looks like after a control has turned, or null if it refuses. `held` is an eel on a plug:
 * it stays where it is.
 */
export function turn(state, control, held = false) {
  if (blame(state, control)) return null
  const [from, to] = controls[control]
  const next = { ...state, [from]: state[from] - 1, [to]: state[to] + 1 }
  if (!wide.has(control)) return next
  if (state.otter === from) next.otter = to
  // Awake it goes to where the water comes from, asleep it goes along with it.
  if (!held && state.asleep && state.eel === from) next.eel = to
  else if (!held && !state.asleep && state.eel === to) next.eel = from
  return next
}

/** The newt goes through the Throat once somebody calls from the other side, or null if it only looks. */
export function cross(state) {
  const from = state.newt
  const to = from === 't' ? 'n' : 't'
  if (state.n !== state.t || state.n < 1 || state.n > 2) return null
  return { ...state, newt: to, [from]: state[from] - 1, [to]: state[to] + 1 }
}
