// The cable itself: its measures, where its plugs sit, and what runs through it.

/** How long the cable is, and how short she can pull it up. */
export const longest = 144
export const shortest = 24
/** How high above her feet her hands are when she hangs from it. */
export const hands = 42

/** Where a plug goes into a socket. `it.mouth` is measured from the foot of the thing. */
export const mouthX = (it) => it.x + it.mouth[0]
export const mouthY = (it) => it.y + it.mouth[1]
export const span = (a, b) => Math.hypot(mouthX(a) - mouthX(b), mouthY(a) - mouthY(b))
// A cable between two places hangs a little longer than the way between them.
export const sagging = (far) => Math.min(Math.max(longest, far), far * 1.15 + 9)
/** How much cable hangs between two joined sockets. */
export const lengthOf = (a, b) => sagging(span(a, b))

// What each kind of current looks like on its way through.
export const currents = {
  power: ['#fff3bb', '#ffcc87'],
  sound: ['#e6fffb', '#7fe0d4'],
  water: ['#d8f4ff', '#5fb7e6'],
}

/** How fast a sound or a knock runs through the cable, in pixels a second. */
export const pace = 260
