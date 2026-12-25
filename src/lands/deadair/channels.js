import { programmes } from './rooms/programmed.js'

// Which programme is on. There is one number for the whole land: `knob` is what somebody has turned, from 1 to 4
// and 5 for the last click, `slip` is 1 while the birds are up and the reception has slipped to the next channel.
// `shown` is the page that follows from both, and the only thing the ground itself reads.
export const first = { knob: 1, slip: 0, shown: 'now', turned: -9, moved: -9, foot: null }
/** How long a new picture takes to be written from top to bottom. */
export const sweep = 0.35
// A knob is not turned faster than this.
const slowest = 0.4
// Nothing solid changes by standing still, only the picture. She counts as moving for so long after a step.
const lingers = 0.35
const slow = 20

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

const inside = ({ left, top, right, bottom }, { x, y }) =>
  x > left - 32 && x < right + 32 && y > top - 64 && y < bottom + 64

export function step(land, w) {
  const { state } = land
  const h = w.hero
  show(land, w)
  if (!inside(land, h)) {
    // It is not remembered. Whoever comes in finds the Weather.
    if (state.knob !== 1 || state.slip) Object.assign(state, { knob: 1, slip: 0 })
    return
  }
  // Whatever carries her does the walking itself: then she stands.
  if (!h.ride && Math.max(Math.abs(h.vx), Math.abs(h.vy)) > slow) state.moved = w.time
}

/** Whether she stands, as the picture sees it. */
export const stands = (land, w) => w.time - land.state.moved > lingers

/** What a room shows while a programme is on; for `page` of things. */
export { pageFor }
