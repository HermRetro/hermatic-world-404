import assert from 'node:assert/strict'

/** From where she stands to the pad or the stump of one of them, by jumps, and E as soon as he is in reach. */
export function hopTo(world, name) {
  const { h, w, run, thing, land } = world
  const colOf = (x) => (x - land.def.at[0]) / 16
  const to = thing(name)
  const near = () => w.target(h)?.it === to
  for (let n = 0; n < 8 && !near(); n++) {
    const way = to.x < h.x ? 'left' : 'right'
    const edges = way === 'left' ? [312.3, 306.3] : [301.2, 308.2]
    const past = (col) => (way === 'left' ? colOf(h.x) < col : colOf(h.x) > col)
    const edge = edges.find((col) => !past(col))
    if (edge !== undefined) run(way, 60, () => past(edge) || near())
    if (!near()) run(way + '+jump', 90, () => near() || (!!h.ground && h.vy >= 0))
  }
  assert.ok(near(), `at ${name}, she is at ${h.x}, ${h.y}`)
  run('use', 1)
}
