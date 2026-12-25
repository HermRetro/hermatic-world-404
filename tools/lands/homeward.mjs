// The places she cannot get back from.
import { circles } from './circles.mjs'

/**
 * @param {any} seek the search that is over, see search.mjs
 * @param {{ count: number, late: () => boolean }} on
 */
export function homeward(seek, { count, late }) {
  const { nodes, links } = seek

  /** The places from which nothing she can do leads to `seed`, a list of places. */
  function returning(seed) {
    const back = []
    const home = []
    // For either way up.
    const squares = [new Uint8Array(count), new Uint8Array(count)]
    const there = (node) => (n) => squares[+seek.turnedIn(node, n)][n % count] > 0
    const spread = (list) => {
      for (const n of list) {
        if (home[n]) continue
        home[n] = true
        squares[+nodes[n].turned][nodes[n].i] = 1
        for (const from of back[n] ?? []) list.push(from)
      }
    }
    const connect = (n) => {
      for (const to of links[n]) (back[to] ??= []).push(n)
      if ([...links[n]].some((to) => home[to])) spread([n])
    }
    for (const n of nodes.keys()) connect(n)
    spread([...seed])
    // The places without a way home that could have one, the likeliest first.
    const waiting = (tried, far) =>
      nodes
        .filter((node) => !home[node.n] && !node[tried])
        .map((node) => ({ node, near: seek.envelope(node, far).findIndex(there(node)) }))
        .filter((one) => one.near >= 0)
        .sort((a, b) => a.near - b.near)
        .map((one) => one.node)
    const attempt = (list, tried, how, far) => {
      for (const node of list) {
        if (home[node.n]) continue
        if (late()) return
        node[tried] = true
        const before = nodes.length
        seek.expand(node.n, how, far)
        for (let n = before; n < nodes.length; n++) {
          seek.expand(n, seek.legs.stroll)
          connect(n)
        }
        connect(node.n)
      }
    }
    // Every leap may lead to a new place, from which the next one gets her home.
    const all = (tried, how, far = false) => {
      for (let list; !late() && (list = waiting(tried, far)).length;) attempt(list, tried, how, far)
    }
    all('leapt', seek.leap)
    if (seek.umbrella) all('glided', seek.legs.glide, true)
    attempt(waiting('insisted', false).slice(0, seek.patience * 3), 'insisted', seek.leapHard, false)
    // Behind the place that took some insisting there may be a whole cellar that only needs a hop.
    all('leapt', seek.leap)
    return nodes.filter((node) => !home[node.n])
  }

  /** Home is where she started, or the greatest part of the land if the start is only a way in. */
  return (starts) => {
    if (!starts.length) return { lost: [], back: false }
    const lost = returning(starts)
    if (lost.length < nodes.length / 2) return { lost, back: true }
    const group = circles(links.map((list) => [...list]))
    const sizes = new Map()
    for (const one of group) sizes.set(one, (sizes.get(one) ?? 0) + 1)
    const [largest] = [...sizes].sort((a, b) => b[1] - a[1])[0]
    return { lost: returning([...group.keys()].filter((n) => group[n] === largest)), back: false }
  }
}
