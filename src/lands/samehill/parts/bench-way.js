import { heightAt, turf } from '../turf.js'

// Where a bench stands that walks over the hill: level on the grass, and in one hop up or down a bank.
const grain = 4
const R = Math.round
// It takes off so far before a bank and lands so close to it.
const [from, to] = [54, 6]
const over = 13

const banks = new WeakMap()

/** The banks: `[x of the edge, height on its left, height on its right]`, in pixels of the world. */
function banksOf(land) {
  if (banks.has(land)) return banks.get(land)
  const line = turf(land)
  const list = []
  for (let i = 1; i < line.length; i++)
    if (Math.abs(line[i] - line[i - 1]) > 10) list.push([land.left + i * grain, line[i - 1], line[i]])
  banks.set(land, list)
  return list
}

/** `{ y, hops }`: how high the bench stands with its middle at `x`, and how far it is through a hop, 0 to 1. */
export function wayOf(land, x) {
  for (const [edge, left, right] of banksOf(land)) {
    // It is always on the lower side of the edge that it hops.
    const side = left > right ? -1 : 1
    const away = (x - edge) * side
    if (away >= from || away <= to) continue
    const u = (from - away) / (from - to)
    const [low, high] = [Math.max(left, right), Math.min(left, right)]
    const y = low + (high - low) * u * u * (3 - 2 * u) - over * Math.sin(Math.PI * u)
    return { y: R(y), hops: u }
  }
  // On its way past an edge it still stands on the upper ground.
  return { y: R(Math.min(...underIt(land, x))), hops: 0 }
}
const underIt = (land, x) => [-19, -9, 0, 9, 19].map((u) => heightAt(land, x + u))

const isEven = (land, x) => {
  const heights = underIt(land, x)
  return Math.max(...heights) - Math.min(...heights) < 5
}
/** On a slope or over an edge its legs would hang in the air: which way it is not far to level ground, or 0. */
export function toLevel(land, x) {
  if (isEven(land, x)) return 0
  for (let away = grain; away < 160; away += grain)
    for (const way of [-1, 1]) if (isEven(land, x + way * away)) return way
  return 0
}
