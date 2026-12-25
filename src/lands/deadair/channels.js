import { programmes } from './rooms/programmed.js'

// Which programme is on. There is one number for the whole land: `knob` is what somebody has turned, from 1 to 4
// and 5 for the last click, `slip` is 1 while the birds are up and the reception has slipped to the next channel.
// `shown` is the page that follows from both, and the only thing the ground itself reads. `tuned` is how far the
// picture behind the programme has come up while she stands, 0 to 1.
export const first = {
  knob: 1,
  slip: 0,
  shown: 'now',
  turned: -9,
  moved: -9,
  tuned: 0,
  foot: null,
  met: false,
}
/** How long a new picture takes to be written from top to bottom. */
export const sweep = 0.35
// A knob is not turned faster than this.
const slowest = 0.4
// Nothing solid changes by standing still, only the picture. She counts as moving for so long after a step.
const lingers = 0.35
const slow = 20
// Once the ground has gone, the far picture comes up in its place, slowly, and is let go faster.
const settles = 0.8
const [comes, goes] = [1.6, 0.4]

const pageOf = ({ knob, slip }) => (knob === 5 ? 'fifth' : programmes[(knob - 1 + slip) % 4])
/** The number of the channel that is really seen, for sets and for things that belong to one: 1 to 5. */
export const channelOf = ({ knob, slip }) => (knob === 5 ? 5 : ((knob - 1 + slip) % 4) + 1)
const pageFor = (channel) => programmes[channel - 1] ?? 'fifth'

function show(land, w) {
  const { state } = land
  const shown = pageOf(state)
  if (shown === state.shown) return
  // Whoever is where ground comes rises onto it. Where that is too far, the snow stays open round them.
  w.change(land, { shown }, { if: 'lift', up: 256, aside: 64, room: [4, 5] })
  if (state.shown === shown) state.turned = w.time
}

/** Turns the knob to a number, or one click on. False if it was turned a moment ago. */
export function tune(land, w, knob = null) {
  const { state } = land
  if (w.time - state.turned < slowest) return false
  const last = w.on(land, 'fifth') ? 5 : 4
  state.knob = knob ?? (state.knob % last) + 1
  show(land, w)
  return true
}

/** The birds are up (`true`) or have settled: the reception slips to the next channel and back. */
export function slip(land, w, up) {
  land.state.slip = Number(up)
  show(land, w)
}

/** Whether she is on her way home on the piece of the moon. */
export function leaving(land, w) {
  const moon = land.things.find((one) => one.name === 'big')
  return !!moon?.trip && w.hero.ride === moon.trip
}

const inside = ({ left, top, right, bottom }, { x, y }) =>
  x > left - 32 && x < right + 32 && y > top - 64 && y < bottom + 64

// The channel is not in a save. Whoever wakes up where a hill stands on the first one finds the first programme
// on which there is room, and nothing has moved.
function wakes(land, w) {
  const { state } = land
  const { x, y, old } = w.hero
  state.met = true
  const buried = () => w.plane.filled(Math.round(x), Math.round(y) - 14, Math.round(y) - 2, !!old)
  if (old || !buried()) return
  for (const [n, shown] of programmes.entries()) {
    Object.assign(state, { knob: n + 1, shown })
    if (!buried()) return
  }
  Object.assign(state, { knob: 1, shown: programmes[0] })
}

export function step(land, w, dt) {
  const { state } = land
  const h = w.hero
  if (!state.met && inside(land, h)) wakes(land, w)
  show(land, w)
  if (!inside(land, h)) {
    // It is not remembered. Whoever comes in finds the Weather.
    if (state.knob !== 1 || state.slip) Object.assign(state, { knob: 1, slip: 0 })
    return
  }
  // Whatever carries her does the walking itself: then she stands. But she goes home over the whole mountain.
  const away = leaving(land, w)
  state.away = Math.max(0, Math.min(1, (state.away ?? 0) + (away ? dt : -dt)))
  if (away || (!h.ride && Math.max(Math.abs(h.vx), Math.abs(h.vy)) > slow)) state.moved = w.time
  const up = developed(land, w) ? dt / comes : -dt / goes
  state.tuned = Math.max(0, Math.min(1, state.tuned + up))
}

/** Whether she stands, as the picture sees it. */
export const stands = (land, w) => w.time - land.state.moved > lingers

/** Whether the ground has quite gone, so that something else can stand in its place. */
export const developed = (land, w) => !w.reduced && w.time - land.state.moved > settles

/** What a room shows while a programme is on; for `page` of things. */
export { pageFor }
