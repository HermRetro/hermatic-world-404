/** What one step costs in milliseconds, by the quickest of some rounds: others use the computer as well. */
export function cost(step, { rounds = 12, steps = 50 } = {}) {
  let quickest = Infinity
  for (let round = 0; round < rounds; round++) {
    const began = performance.now()
    for (let n = 0; n < steps; n++) step()
    quickest = Math.min(quickest, (performance.now() - began) / steps)
  }
  return quickest
}
