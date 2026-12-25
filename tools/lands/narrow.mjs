// Leaps that are a matter of luck: they lead on, but only from the last pixels of the ground.

/**
 * They are given as `{ from, to, behind }`: two places, and how many can be reached in no other way.
 * @param {any} seek what search.mjs has come to
 * @param {{ late: () => boolean, starts: number[] }} on
 */
export function narrow(seek, { late, starts }) {
  const { nodes, links, sure } = seek
  const count = seek.reached.length
  const list = []
  const there = new Set()
  const spread = (queue) => {
    for (const n of queue) {
      if (there.has(n)) continue
      there.add(n)
      queue.push(...sure[n])
    }
  }
  // Where nothing leads to, something has set her down.
  const led = new Set(links.flatMap((all) => [...all]))
  spread([...starts, ...nodes.keys().filter((n) => !led.has(n))])
  const lucky = () => {
    for (const from of there)
      for (const to of links[from]) if (!there.has(to)) return [nodes[from], nodes[to]]
    return null
  }
  // Once a place was known nobody looked whether other leaps lead there as well.
  const around = (to) => {
    const inside = (node) => (n) => n % count === to.i && seek.turnedIn(node, n) === to.turned
    return nodes
      .filter((node) => there.has(node.n))
      .map((node) => ({ node, far: seek.envelope(node).findIndex(inside(node)) }))
      .filter(({ far }) => far >= 0)
      .sort((a, b) => a.far - b.far)
      .slice(0, seek.patience)
      .map(({ node }) => node)
  }
  function surely(from, to) {
    for (const node of [from, ...around(to)])
      for (const how of [seek.legs.leapEarly, seek.leap]) {
        if (late()) return true
        seek.expand(node.n, how)
        if (sure[node.n].has(to.n)) return true
      }
    return false
  }
  seek.settle(true)
  for (let next = lucky(); next && !late(); next = lucky()) {
    const [from, to] = next
    const safe = surely(from, to)
    spread([...there].flatMap((n) => [...sure[n]]))
    const known = there.size
    spread([to.n])
    const behind = there.size - known
    // A square or two are not worth a word.
    if (!safe && behind > 2) list.push({ from, to, behind })
  }
  seek.settle(false)
  return list
}
