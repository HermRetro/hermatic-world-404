// What lies under the hill is covered until there is a way to it: the room until its round door has opened,
// the soft way until she stands in it, by whichever end.
const size = 16

/** @param {any} land @param {any} w @param {number[]} square */
function show(land, w, [col, row]) {
  const { cols } = land.sheet
  const it = land.veils.find((one) => one.cells.has(row * cols + col))
  if (!it || it.found) return
  it.found = true
  w.found.add(it.id)
}

export const room = [140, 24]
export const softWay = [60, 34]

export function covers(land, w) {
  const h = w.hero
  if (w.on(land, 'door')) show(land, w, room)
  if (!h) return
  const col = (h.x - land.left) / size
  const row = (h.y - land.top) / size
  if (row > 30 && row < 38 && col > 45 && col < 142) show(land, w, softWay)
}
