import { size } from '../../tiles.js'
import { floorUnder } from '../movers/machinery.js'

// What ink does with an outline. It fills what is closed, runs on where the line to another outline is
// missing, and runs out where there is a gap that nobody stops.

/** Something lying in a gap stops it, if it is as wide as the gap: a load, a square, a dog. */
function shut(it, w, gap) {
  if (gap.shut !== undefined) return w.meets(it, gap.shut)
  const x = it.home.x + gap.at[0]
  const y = it.home.y + gap.at[1]
  const wide = gap.wide * size
  let stopped = 0
  for (const other of w.awake) {
    const plugs =
      other.plugs ?? other.kind.plugs ?? (other.kind.shapes && Math.max(1, Math.round(other.w / size)))
    if (!plugs || other === w.carried || other.gone) continue
    if (Math.abs(other.x - x) > wide / 2 + 2) continue
    if (other.y < y - 6 || other.y - other.h > y + 6) continue
    stopped += plugs
  }
  return stopped >= gap.wide
}

const named = (it, name) => it.land.things.find((one) => one.name === name && one.kind.outline)

/** Every outline ink would reach from this one, and the first gap it would run out of. */
export function reaches(it, w) {
  const all = [it]
  for (const one of all)
    for (const { to, open } of one.joins) {
      const other = named(one, to)
      if (!other) throw Error(one.id + ' is joined to ' + to + ', which is no outline in this land')
      if (other.real || all.includes(other) || !(open === undefined || w.meets(one, open))) continue
      all.push(other)
    }
  let leak = null
  for (const one of all)
    for (const gap of one.gaps) if (!leak && !shut(one, w, gap)) leak = { from: one, gap }
  return { all, leak }
}

/** Where a drop from this gap comes to lie. */
export function blotUnder(w, { from, gap }) {
  const x = from.home.x + gap.at[0]
  const y = from.home.y + gap.at[1]
  return { x, y: floorUnder(w, x, y - 3, 60) ?? y, top: y }
}
