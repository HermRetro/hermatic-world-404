// The kite that nobody holds stands a little higher every time she comes back. Then there is only its line, and then
// it lies on the Crown.
export const [lost, down] = [9, 10]

/** `up`, `slack` or `down`, by how often she has been here. */
export function hung({ land }, w) {
  const n = w.visits(land.id)
  return n < lost ? 'up' : n < down ? 'slack' : 'down'
}
