// Where she can take what she carries. Every load she comes to is lifted and carried off with its own height and
// weight, by the same search as she goes by herself; what weighs things or waits for a load gets it in the end.
import { takes, weighs, loose } from './prober.mjs'
import { search } from './search.mjs'
import { stand } from './walker.mjs'

// Loads of the same size and weight go wherever one of them does.
const sortOf = (it) => [it.w, it.h, it.weight, !!it.kind.floats, !!it.turned].join(' ')
const nextTo = (node, it, x = it.x, y = it.y) =>
  node.kind === stand &&
  Math.abs(node.x - x) <= it.w / 2 + (it.reach ?? it.kind.reach ?? 14) + 10 &&
  node.y >= y - it.h - 24 &&
  node.y <= y + 24

/** What of a land waits for loads: a place that takes one, or something that weighs what lies on it. */
export const waiting = (land) =>
  land.things.filter((it) => (it.sets || it.over) && !loose(it) && (takes(it) || weighs(it)))

/**
 * @param {any} w
 * @param {any} land
 * @param {{ scene: any, probe: any, missing: any, walked: any, late: () => boolean, spent: () => number, patience: number,
 *   tally: { steps: number } }} on
 *   `walked` is the search she made with empty hands
 */
export function hauling(w, land, { scene, probe, missing, walked, late, patience, spent, tally }) {
  const searches = new Map()
  // What has been laid down where, and stays there: `[load, place]`.
  const laid = []
  const tried = new Set()
  let short = false
  let used = 0
  const given = new Set()
  const carried = new Map()

  const wants = (it, load, signals) => {
    if (!takes(it)) return true
    try {
      w.hero ??= { x: it.x, y: it.y }
      return probe.ready(it, signals) && !!it.kind.wants(it, w, load)
    } catch {
      return false
    }
  }

  function searchFor(load) {
    const sort = sortOf(load)
    if (!searches.has(sort)) {
      const targets = { list: [] }
      const far = (node) =>
        Math.min(Infinity, ...targets.list.map((it) => Math.hypot(node.x - it.x, node.y - it.y)))
      const one = search(w, land, {
        scene,
        load,
        missing: (i) => missing(i) && walked.reached[i],
        late,
        far,
        tally,
      })
      // Only where she has been herself is it worth trying with something on her head.
      searches.set(sort, { ...one, targets })
    }
    return searches.get(sort)
  }

  /**
   * Carries every load she has come to towards whatever still waits for it. Answers with the signals that came on.
   */
  function haul(loads, open, signals) {
    const news = new Set()
    for (const load of loads) {
      const list = open.filter(
        (it) =>
          !given.has(it) &&
          !tried.has(load.id + ' ' + it.id + ' ' + signals.size) &&
          wants(it, load, [...signals]),
      )
      if (!list.length || late()) continue
      for (const it of list) tried.add(load.id + ' ' + it.id + ' ' + signals.size)
      if (load.kind.lifts === false || load.kind.rolls)
        for (const name of probe.push(load, [...signals])) news.add(name)
      if (load.kind.lifts === false) continue
      for (const [it, at] of carry(load, list)) {
        const pair = [load, { ...at, it }]
        const all = [...laid.filter(([other]) => other !== load), pair]
        const on = [[pair], all].flatMap((pairs) =>
          probe.put(
            pairs.map(([one, place]) => [one, place.it, place]),
            [...signals],
          ),
        )
        laid.push(pair)
        if (on.length || !carried.has(load)) carried.set(load, it)
        for (const name of on) if (!signals.has(name)) news.add(name)
        if (on.length) given.add(it)
        if (on.length) break
      }
    }
    return news
  }

  // Which of the places in `list` she gets to with it, and from where.
  function carry(load, list) {
    const one = searchFor(load)
    one.targets.list = list
    const from = walked.nodes.filter((node) =>
      (probe.spots.get(load.id) ?? [[load.x, load.y]]).some(([x, y]) => nextTo(node, load, x, y)),
    )
    for (const node of from.slice(0, 6)) one.begin(node)
    const got = () =>
      list.map((it) => [it, one.nodes.find((node) => nextTo(node, it))]).filter(([, node]) => node)
    probe.calm()
    const begun = spent()
    // All of it together takes at most six times that long.
    const until = begun + Math.min(patience, Math.max(0.2, 6 * patience - used))
    let seen = 0
    let all = false
    one.roam(() => {
      if (one.nodes.length !== seen) all = got().length === list.length
      seen = one.nodes.length
      const over = spent() > until
      if (over) short = true
      return all || over
    })
    used += spent() - begun
    return got()
  }

  const wake = (marks, opened) => {
    for (const one of searches.values()) one.wake(marks, opened)
  }
  return { haul, wake, given, carried, cutShort: () => short }
}
