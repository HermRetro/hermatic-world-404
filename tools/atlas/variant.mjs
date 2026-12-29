// The offline preview and the refreshed index use the same immutable change.
export function variant(def, { index, map, move }) {
  if (move) {
    let count = 0
    function replace(part) {
      if (Array.isArray(part)) return part.map(replace)
      if (part.id !== move.id || String(part.square) !== String(move.from)) return part
      count++
      return { ...part, square: move.to }
    }
    const things = replace(def.things)
    if (count !== 1) throw Error('Expected one named placement')
    return { ...def, things }
  }
  const rooms = def.rooms.slice()
  rooms[index] = { ...rooms[index], map }
  return { ...def, rooms }
}
