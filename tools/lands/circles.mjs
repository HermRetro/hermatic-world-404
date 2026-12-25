/** Which places lead to each other in both directions (Tarjan), as a number for every place. */
export function circles(ways) {
  const order = new Int32Array(ways.length).fill(-1)
  const low = new Int32Array(ways.length)
  const group = new Int32Array(ways.length).fill(-1)
  const path = []
  let clock = 0
  let groups = 0
  for (let root = 0; root < ways.length; root++) {
    if (order[root] >= 0) continue
    const calls = [[root, 0]]
    while (calls.length) {
      const call = calls.at(-1)
      const [n, next] = call
      if (!next) {
        order[n] = low[n] = clock++
        path.push(n)
      }
      if (next < ways[n].length) {
        call[1]++
        const to = ways[n][next]
        if (order[to] < 0) calls.push([to, 0])
        else if (group[to] < 0) low[n] = Math.min(low[n], order[to])
        continue
      }
      calls.pop()
      if (calls.length) low[calls.at(-1)[0]] = Math.min(low[calls.at(-1)[0]], low[n])
      if (low[n] !== order[n]) continue
      let one
      do {
        one = path.pop()
        group[one] = groups
      } while (one !== n)
      groups++
    }
  }
  return group
}
