import { edges } from './country/ground.js'

// The hills used to meet. Where two pieces hang side by side as they were painted, there is no step between
// them, and nothing clicks when the join goes by.

/** Whether the hills go on without a step from one piece to the next. */
export const meet = (a, b) =>
  !!edges[a] && !!edges[b] && edges[a][1][0] === edges[b][0][0] && edges[a][1][1] === edges[b][0][1]

/** Whether the whole ring is right: every join, wherever it begins and wherever the gap hangs. */
export function allMeet(order) {
  const ring = [...order].filter((one) => one !== 'x')
  return ring.every((one, n) => meet(one, ring[(n + 1) % ring.length]))
}
