// The pockets always keep their places, even if she finds the tools in another order.
// The bobbin comes with her coat. Everything else has a name in the original campfire save.
export const pockets = [
  'bobbin', 'cable', 'handheld',
  'umbrella', 'fork', 'key',
  'flag', 'lens', 'ink',
]

const finds = {
  cable: 'gear:cable',
  handheld: 'gear:handheld',
  umbrella: 'gear:umbrella',
  fork: 'item:fork',
  key: 'item:key',
  flag: 'item:flag',
  lens: 'item:lens',
  ink: 'item:ink',
}

export function owns(w, tool) {
  if (tool === 'bobbin') return true
  if (!w || !Object.hasOwn(finds, tool)) return false
  if (tool === 'lens' && w.agreed?.lens && w.on(null, w.agreed.lens)) return true
  return w.found.has(finds[tool])
}

export function equipped(w) {
  // A loan can end, or a newer save may name a tool this edition doesn't know.
  const tool = w?.lands?.get('road')?.kept.tool
  return owns(w, tool) ? tool : 'bobbin'
}

export function equip(w, tool) {
  const road = w?.lands?.get('road')
  if (!road || !owns(w, tool)) return false
  if (road.kept.tool !== tool) {
    road.kept.tool = tool
    w.save()
  }
  return true
}

// Keep the grid navigable with even one occupied pocket in the next row.
export function movePocket(w, index, dx, dy) {
  for (let n = 1; n <= pockets.length; n++) {
    const step = dy ? dy * (3 * (n % 3) + Math.floor(n / 3)) : dx * n
    const next = (index + step + pockets.length) % pockets.length
    if (owns(w, pockets[next])) return next
  }
  return index
}
